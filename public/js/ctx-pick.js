// «Слово в контексте»: подбор предложения для слова, пропуск в нём и варианты ответа.
// Чистые функции без DOM — их проверяют тесты (tests/ctx.test.js).
import { ruKind, lookAlike } from './look-alike.js';
import { ANSWER_EXAMPLES } from './data/answer-examples.js';
import { SHORT_ANSWER_EXAMPLES } from './data/short-answer-examples.js';
import { fill, parseGap } from './grammar-drill.js';
import { setLevel, trackOf } from './trail.js';
import { knownWordMatcher } from './word-practice.js';

const cleanSentence = s => String(s).replace(/\s+/g, ' ').trim();
const exampleKey = sentence => cleanSentence(sentence).normalize('NFC').toLowerCase()
  .replace(/[’‘]/g, "'").replace(/[.!?؟…;]+$/, '');
const tokenMatcher = lang => new RegExp(lang.tokenRe.source, lang.tokenRe.flags.replace('g', '') + 'g');
const splitSentences = s => s.trim().split(/(?<=[.!?;؟])\s+/);

// Корпус языка: фразы и предложения из текстов (с названием текста).
export function buildCorpus(lang) {
  const out = [], seen = new Set();
  const add = (s, extra) => { s = cleanSentence(s); if (s && !seen.has(s)) { seen.add(s); out.push({ s, ...extra }); } };
  for (const p of lang.PHRASES || []) add(p.en);
  for (const item of SHORT_ANSWER_EXAMPLES.get(lang.id)?.values() || []) add(item.sentence);
  for (const t of lang.TEXTS || []) for (const s of splitSentences(t.body)) add(s, { src: t.title });
  return out;
}

export function bilingualExamples(lang) {
  const pairs = new Map();
  const add = (sentence, translation) => {
    if (!sentence || !translation) return;
    const key = cleanSentence(sentence);
    if (!pairs.has(key)) pairs.set(key, cleanSentence(translation));
  };
  for (const phrase of lang.PHRASES || []) add(phrase.en, phrase.ru);
  for (const item of SHORT_ANSWER_EXAMPLES.get(lang.id)?.values() || []) add(item.sentence, item.translation);
  for (const item of ANSWER_EXAMPLES.get(lang.id)?.values() || []) add(item.sentence, item.translation);
  for (const book of lang.BOOKS || []) {
    add(book.quote, book.quoteRu);
    for (const quote of book.more || []) add(quote.q, quote.ru);
  }
  for (const text of [...(lang.TEXTS || []), ...(lang.SIGHTS || [])]) {
    if (!text.translation) continue;
    const source = text.body.trim().split(/\n\s*\n/), translated = text.translation.trim().split(/\n\s*\n/);
    if (source.length !== translated.length) continue;
    for (const [i, paragraph] of source.entries()) {
      const sentences = splitSentences(paragraph), translations = splitSentences(translated[i]);
      // Если в русском тексте предложения объединены или разделены, не угадываем их соответствие.
      if (sentences.length === translations.length) sentences.forEach((s, j) => add(s, translations[j]));
    }
  }
  return pairs;
}

// Для обратной связи используем и готовые предложения из других разделов курса.
export function buildAnswerCorpus(lang) {
  const re = tokenMatcher(lang);
  const phrases = (lang.BOOKS || []).flatMap(book => [book.quote, ...(book.more || []).map(q => q.q)]).filter(Boolean).map(en => ({ en }));
  if (lang.id !== 'krc') {
    for (const lesson of lang.ALL_LESSONS || []) for (const ex of lesson.exercises || []) {
      if (ex.audio || !ex.a) continue;
      const gap = parseGap(ex.q);
      if (!gap || gap.arrow) continue;
      const en = fill(gap.sent, String(ex.a).split('/')[0].trim());
      if (/[.!?;؟]$/.test(en) && !/_{2,}|\p{L}/u.test(en.replace(re, ''))) phrases.push({ en });
    }
  }
  return buildCorpus({ PHRASES: phrases, TEXTS: lang.SIGHTS });
}

// Указатель «лемма → предложения» строится один раз на язык: перебирать весь корпус на каждое слово дорого.
export function indexCorpus(corpus, lang) {
  const re = tokenMatcher(lang), byLemma = new Map(), memo = new Map();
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
    if (!lang.plain) {
      const part = w.split(' ').map(x => escRe(x).replace(/['’]/g, "['’]")).join('\\s+');
      const re = new RegExp(`(?<![\\p{L}'’-])${part}(?![\\p{L}'’-])`, 'giu');
      return [...s.matchAll(re)].map(m => ({ at: m.index, form: m[0] }));
    }
    const expected = [...w.matchAll(idx.re)].map(m => lang.plain(m[0]));
    const tokens = [...s.matchAll(idx.re)];
    const spans = [];
    if (expected.length < 2) return spans;
    for (let i = 0; i <= tokens.length - expected.length; i++) {
      const run = tokens.slice(i, i + expected.length);
      const matches = run.every((m, j) => {
        const previous = run[j - 1];
        if (lang.plain(m[0]) !== expected[j]) return false;
        return !previous || /^\s+$/.test(s.slice(previous.index + previous[0].length, m.index));
      });
      if (!matches) continue;
      const at = run[0].index, last = run.at(-1);
      spans.push({ at, form: s.slice(at, last.index + last[0].length) });
      i += expected.length - 1;
    }
    return spans;
  }
  // Само слово — тоже его форма, даже если лемма другая: турецкое resmi («официальный») читается и как resim + -i
  const low = lang?.lower || (x => x.toLowerCase());
  return [...s.matchAll(idx.re)].filter(m => idx.lemma(m[0]) === w || low(m[0]) === w).map(m => ({ at: m.index, form: m[0] }));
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

// Предложения корпуса, где есть слово (для выражения — его первое слово), и своё предложение ученика первым.
function candidates(word, idx, exclude = '', lang) {
  const key = word.w.includes(' ') ? idx.lemma(word.w.split(' ')[0]) : word.w;
  const cands = [...(idx.byLemma.get(key) || [])].map(k => idx.corpus[k]);
  if (word.ctx && word.ctx !== exclude) cands.unshift({ s: word.ctx.trim(), n: [...word.ctx.matchAll(idx.re)].length, src: word.src, own: true });
  for (const examples of [SHORT_ANSWER_EXAMPLES, ANSWER_EXAMPLES]) {
    const starter = examples.get(lang?.id)?.get(word.w)?.sentence;
    if (starter && starter !== exclude) {
      cands.push({ s: starter, n: [...starter.matchAll(idx.re)].length, curated: true, short: examples === SHORT_ANSWER_EXAMPLES });
    }
  }
  return cands;
}

// Лучшее предложение для слова (или null). exclude — предложение, которое уже было у этого слова.
export function findContext(word, idx, lang, { used = new Set(), exclude = '', rnd = Math.random, level, basic } = {}) {
  const effective = exampleLevelFor(word, lang, level);
  if (effective && exampleWindow(effective).r <= 3) return pickExample(word, idx, lang, effective, { used, exclude, rnd, basic });
  const cands = candidates(word, idx, exclude, lang);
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

// Пример употребления под уровень ученика и изучаемого слова.
// Окно длины (в словах) — как у «Конструктора фраз»; без теста на уровень — как A2.
// На уровнях A0–B1 ограничиваем длину и предпочитаем простую лексику и одну часть предложения.
const EX_WINDOW = { 0: [2, 6], 1: [2, 6], 2: [3, 7], 3: [3, 8], 4: [5, 16], 5: [5, 20], 6: [5, 20] };
const EX_RANK = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export function exampleWindow(level) {
  const r = level ? Math.max(0, EX_RANK.indexOf(String(level).slice(0, 2))) : 2;
  return { r, lo: EX_WINDOW[r][0], hi: EX_WINDOW[r][1] };
}

const beginnerByLanguage = new WeakMap();
function beginnerVocabulary(lang) {
  if (!beginnerByLanguage.has(lang)) {
    const low = lang.lower || (x => x.toLowerCase());
    const words = new Set(Object.entries(lang.SETS || {})
      .filter(([id]) => trackOf(setLevel(lang, id)) === 'A1')
      .flatMap(([, entries]) => entries.map(low)));
    const has = knownWordMatcher(lang, [...words].map(w => ({ w, known: true })));
    beginnerByLanguage.set(lang, { words, has });
  }
  return beginnerByLanguage.get(lang);
}

export function exampleLevelFor(word, lang, level) {
  return exampleWindow(level).r > 1 && beginnerVocabulary(lang).has(word.w) ? 'A1' : level;
}

export function pickExample(word, idx, lang, level, { basic = new Set(), used = new Set(), rnd = Math.random, exclude = '', omit, minWords = Math.max(2, [...word.w.matchAll(idx.re)].length + 1) } = {}) {
  const { r, lo, hi } = exampleWindow(exampleLevelFor(word, lang, level));
  const low = lang.lower || (x => x.toLowerCase());
  const easy = r <= 3;
  const beginner = easy ? beginnerVocabulary(lang).words : null;
  let best = null, bestSc = -Infinity;
  for (const c of candidates(word, idx, exclude, lang)) {
    if (c.s === exclude || omit?.has(exampleKey(c.s))) continue;
    const spans = spansIn(c.s, word.w, idx, lang);
    if (!spans.length || c.n < minWords) continue;
    if (c.n > hi + (easy ? 0 : 4)) continue; // слишком длинное для уровня
    let sc = c.n >= lo ? 6 : easy ? 5 : 2;
    if (!easy && c.own && c.n <= hi) sc += 8;
    if (spans.length > 1) sc -= 3;
    if (used.has(c.s)) sc -= 20;
    if (easy) {
      if (/^[—–-]|^[^\s:]+:\s/u.test(c.s)) sc -= 4;
      if (/[,;:،؛]|\s[—–]\s/.test(c.s)) sc -= 3;
      // доля «трудных» слов: не элементарных и не само изучаемое слово
      const toks = [...c.s.matchAll(idx.re)].map(m => m[0]);
      const hard = toks.filter(t => {
        const lt = low(t), lem = idx.lemma(t);
        return [...t].length > 3 && !basic.has(lt) && !basic.has(lem) && !beginner.has(lt) && !beginner.has(lem)
          && lem !== word.w && lt !== low(word.w);
      }).length;
      sc -= hard * (r === 0 ? 5 : r === 1 ? 4 : 3);
      if (low(spans[0].form) === low(word.w)) sc += 1.5;
      if (c.curated) sc += c.short && r <= 1 ? 4 : 1;
      sc -= c.n * (r === 0 ? 1.8 : 1.4);
    } else if (c.n > hi) sc -= (c.n - hi) * 1.5;
    sc += rnd() * (easy ? 0.4 : 2);
    if (sc > bestSc) { bestSc = sc; best = { c, spans }; }
  }
  if (!best) return null;
  return { sent: best.c.s, spans: best.spans, form: best.spans[0].form, src: best.c.src || '' };
}

// В пределах A0–B1 и для слов начальной тропы подсказка остаётся короткой во всех источниках.
export function answerExample(word, idx, lang, level, basic, used = []) {
  const starter = ANSWER_EXAMPLES.get(lang.id)?.get(word.w);
  const omit = new Set(Array.from(used, exampleKey));
  const effective = exampleLevelFor(word, lang, level);
  const { r, hi } = exampleWindow(effective);
  if (r > 3 && starter && !omit.has(exampleKey(starter.sentence))) return starter.sentence;
  const options = { basic, omit };
  const picked = pickExample(word, idx, lang, effective, options);
  if (picked) return picked.sent;
  if (r > 3) return pickExample(word, idx, lang, 'C1', options)?.sent || '';
  const fallback = [SHORT_ANSWER_EXAMPLES.get(lang.id)?.get(word.w), starter].find(item =>
    item && !omit.has(exampleKey(item.sentence)) && [...item.sentence.matchAll(idx.re)].length <= hi);
  return fallback?.sentence || '';
}

export function answerExampleTranslation(word, sentence, lang, translations = bilingualExamples(lang)) {
  const short = SHORT_ANSWER_EXAMPLES.get(lang.id)?.get(word.w);
  if (short?.sentence === sentence) return short.translation;
  const saved = ANSWER_EXAMPLES.get(lang.id)?.get(word.w);
  if (saved?.sentence === sentence) return saved.translation;
  return translations.get(sentence) || '';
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

// Часть речи по переводу — в look-alike.js (общая для всех тренировок с выбором)
export { ruKind };

// Варианты ответа: похожие на слово по смыслу и форме (см. look-alike.js), без слов, которые уже стоят
// в предложении, и без синонимов. hard — ещё больше похожих вариантов.
export function pickDistractors(word, pool, sent, idx, n = 3, rnd = Math.random, { sets, hard } = {}) {
  const inSent = new Set([...sent.matchAll(idx.re)].map(m => idx.lemma(m[0])));
  return lookAlike(word, pool, { n, field: 'w', sets, hard, rnd, skip: inSent }).map(p => p.w);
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
