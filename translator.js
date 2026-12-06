// Онлайн-перевод слов и предложений на русский для того, чего нет во встроенных словарях.
// Источники по очереди: MyMemory (бесплатный публичный API), затем Google Translate (тот же бесплатный
// адрес, что у translate.google.com). Служебные ответы вроде «MYMEMORY WARNING: YOU USED ALL AVAILABLE
// FREE TRANSLATIONS FOR TODAY» переводом не считаются и в кэш не попадают.
import { isMtNotice } from './public/js/mt-notice.js';

export class TranslateUnavailable extends Error {}

export function createTranslator({ fetch = globalThis.fetch, email = '', now = () => Date.now(), timeout = 6000 } = {}) {
  const cache = new Map();
  let myMemoryPausedUntil = 0; // после исчерпания лимита не дёргаем MyMemory, пока он не обновится

  async function myMemory(q, lang) {
    if (now() < myMemoryPausedUntil) throw new Error('mymemory quota');
    const de = email ? `&de=${encodeURIComponent(email)}` : '';
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${lang}|ru${de}`, { signal: AbortSignal.timeout(timeout) });
    const j = await r.json().catch(() => null);
    const t = String(j?.responseData?.translatedText ?? '').trim();
    const status = Number(j?.responseStatus);
    if (j?.quotaFinished || status === 429 || /FREE TRANSLATIONS/i.test(t)) {
      const h = Number(/NEXT AVAILABLE IN (\d+) HOURS/i.exec(t)?.[1]);
      myMemoryPausedUntil = now() + (Number.isFinite(h) && h > 0 && h <= 24 ? h : 24) * 3600_000;
      throw new Error('mymemory quota');
    }
    if (!r.ok || (status && status !== 200) || isMtNotice(t)) throw new Error('mymemory ' + (status || r.status));
    return t;
  }

  async function google(q, lang) {
    const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${lang}&tl=ru&dt=t&q=${encodeURIComponent(q)}`,
      { signal: AbortSignal.timeout(timeout), headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) throw new Error('google ' + r.status);
    const j = await r.json();
    const t = (Array.isArray(j?.[0]) ? j[0] : []).map(p => (Array.isArray(p) ? p[0] : '') || '').join('').trim();
    if (isMtNotice(t)) throw new Error('google notice');
    return t;
  }

  // Пустая строка — сервис ответил, но перевода нет (вернул то же слово). TranslateUnavailable — не ответил ни один.
  return async function translate(q, lang = 'en', sentence = false) {
    const key = lang + ':' + (sentence ? 's:' : '') + q;
    if (cache.has(key)) return cache.get(key);
    let t = null;
    for (const source of [myMemory, google]) {
      try { t = await source(q, lang); if (t) break; } catch {}
    }
    if (t === null) throw new TranslateUnavailable('translation unavailable');
    const same = !t || t.toLocaleLowerCase(lang) === q.toLocaleLowerCase(lang);
    const out = same ? '' : sentence ? t : t.toLowerCase();
    if (cache.size > 5000) cache.clear();
    cache.set(key, out);
    return out;
  };
}
