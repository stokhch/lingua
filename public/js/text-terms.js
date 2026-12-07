// Перевод слова с учётом контекста текста. Общий словарь знает одно значение слова — обычно бытовое
// (stream — «ручей»), а в тексте о программировании нужно другое (stream — «поток»). Поэтому:
// 1) у текста может быть свой список значений (t.terms: слово → перевод);
// 2) у языка — словари по темам (lang.TOPIC_TERMS: тема → {слово → перевод}), например IT;
//    такой словарь действует в текстах этой темы и в любом тексте (в том числе своём), где хватает слов-примет.
// Эти значения важнее общего словаря и онлайн-перевода.

// Какие контекстные словари действуют в тексте t (от самого точного к общему)
export function textTerms(t, lang) {
  const out = [];
  if (t?.terms) out.push(t.terms);
  for (const ctx of lang?.TOPIC_TERMS || []) if (ctx.topics?.includes(t?.topic) || looksLike(t?.body, ctx, lang)) out.push(ctx.terms);
  return out;
}

const seenCache = new WeakMap();
function looksLike(body, ctx, lang) {
  if (!body || !ctx.markers) return false;
  const lower = lang.lower || (s => String(s).toLowerCase());
  const key = String(body);
  let byCtx = seenCache.get(ctx);
  if (!byCtx) seenCache.set(ctx, byCtx = new Map());
  if (byCtx.has(key)) return byCtx.get(key);
  const found = new Set();
  // app и apps, server и servers — одна примета
  for (const m of key.matchAll(lang.tokenRe || /[A-Za-z’'-]+/g)) { const w = lower(m[0]); if (ctx.markers.has(w)) found.add(w.replace(/s$/, '')); }
  const yes = found.size >= (ctx.min || 3);
  if (byCtx.size > 200) byCtx.clear();
  byCtx.set(key, yes);
  return yes;
}

// Контекстный перевод слова raw: { word, translation } или null
export function termLookup(raw, dicts, lang) {
  if (!dicts?.length) return null;
  const lower = lang.lower || (s => String(s).toLowerCase());
  const low = lower(String(raw)).replace(/[’]/g, "'").replace(/^['-]+|['-]+$/g, '');
  const r = lang.lookup?.(raw) || {};
  const lem = lower(r.word || '');
  const tries = [lem, low];
  // простые окончания — только для слов, которых нет в общем словаре (deploys, deployed, deploying);
  // building есть в словаре — это «здание», а не build
  if (!r.translation) {
    for (const suf of ['s', 'es', 'ed', 'd', 'ing']) if (low.endsWith(suf) && low.length > suf.length + 2) tries.push(low.slice(0, -suf.length));
    if (low.endsWith('ing')) tries.push(low.slice(0, -3) + 'e');
    if (/(.)\1(ed|ing)$/.test(low)) tries.push(low.replace(/(.)\1(ed|ing)$/, '$1'));
  }
  for (const d of dicts) for (const w of tries) if (w && d[w]) return { word: w, translation: d[w] };
  return null;
}
