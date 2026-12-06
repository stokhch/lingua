// Похожие варианты-обманки и «задания посложнее» — без DOM, чтобы покрыть тестами.
// Обманка похожа на правильный ответ по смыслу (та же тема набора, та же часть речи, близкий перевод)
// и по форме (похожее написание и длина), но не может оказаться вторым верным ответом (синонимом).
import { similarity, speechNorm } from './drill-check.js';

// Грубая часть речи по русскому переводу: глагол, прилагательное или прочее.
export function ruKind(t) {
  const first = String(t || '').toLowerCase().split(/[;,(/]/)[0].trim().split(/\s+/)[0] || '';
  if (/(ть|ться|ти|тись|чь|чься)$/.test(first)) return 'verb';
  if (/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(first) && first.length > 3) return 'adj';
  return 'other';
}

// Значения перевода: «идти; ходить (пешком)» → ['идти', 'ходить']
export const meanings = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/\([^)]*\)/g, '')
  .split(/[;,/]/).map(x => x.trim()).filter(Boolean);
// Два перевода делят значение — такую обманку тоже можно счесть верной
export const sameMeaning = (a, b) => { const A = new Set(meanings(a)); return meanings(b).some(m => A.has(m)); };

const forms = new Map();
const form = s => { let v = forms.get(s); if (v === undefined) { if (forms.size > 20000) forms.clear(); forms.set(s, v = speechNorm(s)); } return v; };

// Темы слова: в каких наборах оно стоит (набор «core»/«start» слишком общий, его не считаем)
const BROAD = new Set(['core', 'start']);
export function setIndex(SETS = {}) {
  const m = new Map();
  for (const [id, words] of Object.entries(SETS)) {
    if (BROAD.has(id)) continue;
    for (const w of words) (m.get(w) || m.set(w, new Set()).get(w)).add(id);
  }
  return m;
}

// Насколько кандидат p похож на слово word: чем больше, тем лучше обманка
export function likeness(word, p, sets) {
  const a = form(word.w), b = form(p.w);
  let sc = 4 * similarity(a, b); // написание
  const ta = meanings(word.t)[0] || '', tb = meanings(p.t)[0] || '';
  sc += 2 * similarity(ta, tb); // перевод: «бежать» — «лежать», «красный» — «красивый»
  const k = ruKind(word.t);
  if (ruKind(p.t) === k) sc += k === 'other' ? 1.5 : 2.5; // та же часть речи
  const sa = sets?.get(word.w), sb = sets?.get(p.w);
  if (sa && sb && [...sb].some(x => sa.has(x))) sc += 3; // та же тема: еда, животные, погода…
  if (word.w.includes(' ') === p.w.includes(' ')) sc += 1;
  sc -= Math.min(2, Math.abs([...a].length - [...b].length) / 4);
  if (p.own) sc += 0.5; // свои слова — заодно повторение
  return sc;
}

// n похожих обманок из pool ({ w, t, own }). field — что показываем в вариантах: 'w' или 't'.
// hard — самые похожие (почти без случайности); иначе берём из похожих со случайным разбросом.
export function lookAlike(word, pool, { n = 3, field = 't', hard = false, sets, rnd = Math.random, skip } = {}) {
  const seen = new Set([form(word[field])]), cands = [];
  for (const p of pool) {
    if (!p.w || !p.t || p.w === word.w || skip?.has(p.w)) continue;
    if (sameMeaning(word.t, p.t)) continue; // синоним — второй верный ответ
    const v = form(p[field]);
    if (!v || seen.has(v)) continue;
    seen.add(v);
    cands.push({ p, sc: likeness(word, p, sets) + rnd() * (hard ? 0.3 : 1.5) });
  }
  return cands.sort((a, b) => b.sc - a.sc).slice(0, n).map(c => c.p);
}

// ---------- задания посложнее ----------
export const HARD_SHARE = 0.2;
// Не усложняем: знакомство со словом, конструктор фраз, повтор после ошибки, «Скажи вслух» для фраз
export const canBeHard = s => !['intro', 'phrase'].includes(s.q) && !s.again && !(s.q === 'speak' && s.word?.phrase);
// Сколько заданий из total сделать сложнее: около 20%, хотя бы одно в тренировке от трёх заданий
export const hardCount = (total, eligible, share = HARD_SHARE) => Math.min(eligible, total >= 3 ? Math.max(1, Math.round(total * share)) : 0);

// Отмечает около 20% шагов { word, q } как сложные: step.hard и step.word.hard
export function markHard(steps, { share = HARD_SHARE, can = canBeHard, rnd = Math.random } = {}) {
  const idx = steps.map((s, k) => (can(s) ? k : -1)).filter(k => k >= 0);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  for (const k of idx.slice(0, hardCount(steps.length, idx.length, share))) {
    steps[k] = { ...steps[k], hard: true, ...(steps[k].word ? { word: { ...steps[k].word, hard: true } } : {}) };
  }
  return steps;
}

// Лишние буквы для конструктора слов: из похожих слов, которых нет в самом слове
export function decoyLetters(target, words, n = 3, rnd = Math.random) {
  const have = new Set([...target.toLowerCase()]);
  const pool = [...new Set(words.flatMap(w => [...w.toLowerCase()]).filter(ch => /\p{L}/u.test(ch) && !have.has(ch)))];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}
