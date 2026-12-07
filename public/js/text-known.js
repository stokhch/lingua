// Слова прочитанного текста, которых ещё нет в словаре: после чтения предлагаем отметить их «знаю».
// Берём только слова со встроенным переводом (без перевода слово в словарь не добавить),
// пропускаем однобуквенные, имена (с большой буквы не в начале предложения, если строчной формы в тексте нет;
// в немецком так пишутся все существительные — там это правило не работает; а также слова с большой буквы,
// чей перевод тоже с большой: «Anna — Анна») и слова, которые ученик открывал при чтении.
import { termLookup } from './text-terms.js';

export function unmarkedWords(body, lang, words = {}, skip = new Set(), terms = []) {
  const lower = lang.lower || (s => String(s).toLowerCase());
  const tokRe = new RegExp(`[${lang.letters}’'-]+`, 'g');
  const text = String(body || '');
  const toks = [...text.matchAll(tokRe)].map(m => ({ s: m[0].replace(/^['’-]+|['’-]+$/g, ''), i: m.index }));
  const lowSeen = new Set(toks.filter(x => lower(x.s) === x.s).map(x => x.s));
  const sentStart = i => /(^|[.!?؟:;"«»„“—–]\s*|\n\s*)$/.test(text.slice(Math.max(0, i - 4), i)) || i === 0;
  const out = [], seen = new Set();
  for (const { s, i } of toks) {
    if ([...s].length < 2) continue;
    const ls = lower(s);
    if (!lang.nounCaps && ls !== s && !lowSeen.has(ls) && !sentStart(i)) continue;
    if (skip.has(ls)) continue;
    const r = termLookup(s, terms, lang) || lang.lookup(s) || {}; // в IT-тексте stream — «поток»
    const key = lower(r.word || '');
    if (!r.translation || !key || seen.has(key) || words[key] || skip.has(key)) continue;
    if (ls !== s && /^\p{Lu}/u.test(r.translation)) continue; // «Anna — Анна»: имя или название
    seen.add(key);
    out.push({ w: key, t: r.translation });
  }
  return out;
}
