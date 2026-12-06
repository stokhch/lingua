// «Слово в контексте»: подбор предложения для слова, пропуск в нём и варианты ответа.
// Чистые функции без DOM — их проверяют тесты (tests/ctx.test.js).

// Корпус языка: фразы и предложения из текстов (с названием текста).
export function buildCorpus(lang) {
  const out = [], seen = new Set();
  const add = (s, extra) => { s = String(s).replace(/\s+/g, ' ').trim(); if (s && !seen.has(s)) { seen.add(s); out.push({ s, ...extra }); } };
  for (const p of lang.PHRASES || []) add(p.en);
  for (const t of lang.TEXTS || []) for (const s of t.body.split(/(?<=[.!?;؟])\s+/)) add(s, { src: t.title });
  return out;
}

// Указатель «лемма → предложения» строится один раз на язык: перебирать весь корпус на каждое слово дорого.
export function indexCorpus(corpus, lang) {
  const re = new RegExp(lang.tokenRe.source, 'g'), byLemma = new Map(), memo = new Map();
  const lemma = t => { if (!memo.has(t)) memo.set(t, lang.lemma(t)); return memo.get(t); };
  corpus.forEach((c, k) => {
    const toks = [...c.s.matchAll(re)];
    c.n = toks.length;
    for (const m of toks) { const l = lemma(m[0]); if (!byLemma.has(l)) byLemma.set(l, new Set()); byLemma.get(l).add(k); }
  });
  return { corpus, byLemma, lemma, re };
}

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Все места слова в предложении: для слова — токены с той же леммой, для выражения — само выражение.
export function spansIn(s, w, idx, lang) {
  if (w.includes(' ')) {
    const re = new RegExp(`(?<![\\p{L}'’-])${w.split(' ').map(escRe).join('\\s+')}(?![\\p{L}'’-])`, 'giu');
    return [...s.matchAll(re)].map(m => ({ at: m.index, form: m[0] }));
  }
  return [...s.matchAll(idx.re)].filter(m => idx.lemma(m[0]) === w).map(m => ({ at: m.index, form: m[0] }));
}

// Оценка предложения: средняя длина, одно вхождение слова, ещё не встречалось в этой тренировке.
export function scoreSentence(c, spans, { used, own }) {
  let sc = 0;
  if (own) sc += 100; // предложение, в котором ученик сам нашёл слово
  if (c.n >= 5 && c.n <= 16) sc += 6; else if (c.n >= 4 && c.n <= 24) sc += 2; else sc -= 6;
  if (spans.length > 1) sc -= 4;
  if (used?.has(c.s)) sc -= 20;
  return sc;
}

// Лучшее предложение для слова (или null). exclude — предложение, которое уже было у этого слова.
export function findContext(word, idx, lang, { used = new Set(), exclude = '', rnd = Math.random } = {}) {
  const multi = word.w.includes(' ');
  let cands;
  if (multi) {
    const first = idx.lemma(word.w.split(' ')[0]);
    cands = [...(idx.byLemma.get(first) || [])].map(k => idx.corpus[k]);
  } else cands = [...(idx.byLemma.get(word.w) || [])].map(k => idx.corpus[k]);
  if (word.ctx && word.ctx !== exclude) cands.unshift({ s: word.ctx.trim(), n: [...word.ctx.matchAll(idx.re)].length, src: word.src, own: true });
  let best = null, bestSc = -Infinity;
  for (const c of cands) {
    if (c.s === exclude) continue;
    const spans = spansIn(c.s, word.w, idx, lang);
    if (!spans.length || c.n < 3) continue;
    const sc = scoreSentence(c, spans, { used, own: c.own }) + rnd() * 3;
    if (sc > bestSc) { bestSc = sc; best = { c, spans }; }
  }
  if (!best) return null;
  const { c, spans } = best;
  return { sent: c.s, spans, form: spans[0].form, src: c.src || '' };
}

// Предложение, разрезанное на куски: текст и пропуски (все вхождения слова скрыты, чтобы не подсказывали).
export function gapParts(sent, spans) {
  const parts = []; let pos = 0;
  for (const sp of spans) {
    if (sp.at > pos) parts.push({ text: sent.slice(pos, sp.at) });
    parts.push({ gap: sp.form });
    pos = sp.at + sp.form.length;
  }
  if (pos < sent.length) parts.push({ text: sent.slice(pos) });
  return parts;
}

// Грубая часть речи по русскому переводу: глагол, прилагательное или прочее.
export function ruKind(t) {
  const first = String(t || '').toLowerCase().split(/[;,(/]/)[0].trim().split(/\s+/)[0] || '';
  if (/(ть|ться|ти|тись|чь|чься)$/.test(first)) return 'verb';
  if (/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(first) && first.length > 3) return 'adj';
  return 'other';
}

// Варианты ответа: сначала слова той же части речи и похожей длины, без слов, которые уже стоят в предложении.
export function pickDistractors(word, pool, sent, idx, n = 3, rnd = Math.random) {
  const inSent = new Set([...sent.matchAll(idx.re)].map(m => idx.lemma(m[0])));
  const kind = ruKind(word.t), multi = word.w.includes(' ');
  const seen = new Set([word.w]), cands = [];
  for (const p of pool) {
    if (!p.w || seen.has(p.w) || inSent.has(p.w) || (p.t && p.t === word.t)) continue;
    seen.add(p.w);
    let sc = rnd() * 2;
    if (ruKind(p.t) === kind) sc += 4;
    if (p.w.includes(' ') === multi) sc += 3;
    sc -= Math.min(3, Math.abs(p.w.length - word.w.length) / 3);
    if (p.own) sc += 2; // свои слова — заодно повторение
    cands.push({ w: p.w, sc });
  }
  return cands.sort((a, b) => b.sc - a.sc).slice(0, n).map(c => c.w);
}

// Подсказка «по буквам»: первая буква формы и число букв — «w _ _ _».
export function letterHint(form) {
  const ch = [...form];
  return ch.map((c, k) => (k === 0 || !/\p{L}/u.test(c) ? c : '_')).join(' ');
}

// Элементарные слова языка — наборы «Первые слова», «Числа» и «Базовые слова»: их перевод по клику не нужен.
export function basicWords(lang) {
  const low = lang.lower || (x => x.toLowerCase());
  return new Set(['start', 'numbers', 'core'].flatMap(k => lang.SETS?.[k] || []).map(low));
}

// Текст, разбитый на куски: обычный текст и неэлементарные слова с переводом из встроенного словаря.
// Пропускаем короткие слова, базовые, «знакомые» (skip — леммы и слова, которые переводить не нужно) и имена.
export function wordParts(text, lang, idx, { basic = new Set(), skip = new Set() } = {}) {
  const low = lang.lower || (x => x.toLowerCase());
  const out = []; let pos = 0;
  for (const m of text.matchAll(idx.re)) {
    const tok = m[0].replace(/^['’-]+|['’-]+$/g, '');
    if ([...tok].length < 3) continue;
    const lt = low(tok), lem = idx.lemma(tok);
    if ([lt, lem].some(x => basic.has(x) || skip.has(x))) continue;
    const r = lang.lookup(tok) || {};
    const key = low(r.word || '');
    if (!r.translation || basic.has(key) || skip.has(key)) continue;
    if (lt !== tok && /^\p{Lu}/u.test(r.translation)) continue; // имя или название: «Anna — Анна»
    if (m.index > pos) out.push({ text: text.slice(pos, m.index) });
    out.push({ word: m[0], base: r.word, t: r.translation });
    pos = m.index + m[0].length;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}
