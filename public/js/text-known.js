// Слова текста для проверки «знает ли их ученик»: берём только слова со встроенным переводом
// (без перевода слово в словарь не добавить), пропускаем однобуквенные и имена (с большой буквы не в начале
// предложения, если строчной формы в тексте нет; в немецком так пишутся все существительные — там это правило
// не работает; а также слова с большой буквы, чей перевод тоже с большой: «Anna — Анна»).
import { isMastered } from './stats.js';
import { termLookup } from './text-terms.js';

// terms — значения слов в контексте текста (в IT-тексте stream — «поток», см. text-terms.js)
function textWords(body, lang, terms = []) {
  const lower = lang.lower || (s => String(s).toLowerCase());
  const tokRe = new RegExp(`[${lang.letters}’'-]+`, 'g');
  const text = String(body || '');
  const toks = [...text.matchAll(tokRe)].map(m => ({ s: m[0].replace(/^['’-]+|['’-]+$/g, ''), i: m.index }));
  const lowSeen = new Set(toks.filter(x => lower(x.s) === x.s).map(x => x.s));
  const sentStart = i => /(^|[.!?؟:;"«»„“—–]\s*|\n\s*)$/.test(text.slice(Math.max(0, i - 4), i)) || i === 0;
  const out = [];
  for (const { s, i } of toks) {
    if ([...s].length < 2) continue;
    const ls = lower(s);
    if (!lang.nounCaps && ls !== s && !lowSeen.has(ls) && !sentStart(i)) continue;
    const r = termLookup(s, terms, lang) || lang.lookup(s) || {};
    const key = lower(r.word || '');
    if (!r.translation || !key) { out.push({ s, ls, key: '', t: '' }); continue; }
    if (ls !== s && /^\p{Lu}/u.test(r.translation)) continue; // «Anna — Анна»: имя или название
    out.push({ s, ls, key, t: r.translation });
  }
  return out;
}

// Слова прочитанного текста, которых ещё нет в словаре: после чтения предлагаем отметить их «знаю».
// Слова, которые ученик открывал при чтении (skip), не предлагаем.
export function unmarkedWords(body, lang, words = {}, skip = new Set(), terms = []) {
  const out = [], seen = new Set();
  for (const { ls, key, t } of textWords(body, lang, terms)) {
    if (!key || skip.has(ls) || seen.has(key) || words[key] || skip.has(key)) continue;
    seen.add(key);
    out.push({ w: key, t });
  }
  return out;
}

// Ученик заведомо знает все слова текста: каждое слово (кроме имён и однобуквенных) есть в словаре
// и выучено или отмечено «знаю». Слово без перевода, которого нет в словаре, считаем незнакомым.
export function textMastered(body, lang, words = {}, now = Date.now()) {
  const list = textWords(body, lang);
  if (!list.length) return false;
  const lemma = lang.lemma || (s => s);
  return list.every(({ s, ls, key }) => isMastered(words[key] || words[ls] || words[lemma(s)], now));
}
