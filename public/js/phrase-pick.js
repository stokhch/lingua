// «Конструктор фраз»: подбор фраз по уровню ученика и плитки со словами-обманками.
// Без DOM — функции чистые, их проверяют тесты.

const ORDER = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const levelRank = lv => Math.max(0, ORDER.indexOf(String(lv || '').slice(0, 2)));

const END = /[.!?؟…]+$/u;
// Слова фразы без знаков препинания: запятая на плитке подсказывала бы порядок
export const phraseTokens = text => String(text).replace(END, '').split(/\s+/)
  .map(t => t.replace(/^[^\p{L}\p{M}\p{N}'’¿¡-]+|[^\p{L}\p{M}\p{N}'’-]+$/gu, '').replace(/^[¿¡]/u, '')).filter(Boolean);
export const phraseKey = text => phraseTokens(text).join(' ').toLowerCase().replace(/’/g, "'").normalize('NFC');

const low = s => s.toLocaleLowerCase();
// ключ для сравнения обманок с ответом: без регистра и огласовок/диакритики (арабские مِنْ и مَنْ — одна плитка)
const bare = s => low(s).normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'");

// Окно длины фразы (в словах) для уровня. Без теста на уровень — как A2.
const WINDOW = { 0: [3, 5], 1: [3, 6], 2: [4, 8], 3: [5, 10], 4: [6, 14], 5: [7, 16], 6: [7, 16] };
export function lengthWindow(level) { return WINDOW[level ? levelRank(level) : 2]; }

// Сколько слов-обманок добавить к плиткам: растёт с уровнем и с длиной фразы
export function decoyCount(level, len) {
  const r = level ? levelRank(level) : 2;
  const base = r <= 0 ? 1 : r <= 2 ? 2 : 3;
  return Math.min(base + (len >= 8 && r >= 2 ? 1 : 0), 4);
}

export const PHRASE_ROUND_SIZE = 15;

// Подбор фраз из окна уровня, от простых к сложным. Одно- и двухсловные фразы
// используем, только если более длинных не хватает на весь раунд.
export function pickPhrases(list, level, n = PHRASE_ROUND_SIZE, rnd = Math.random, lastSeen = () => 0) {
  const [lo, hi] = lengthWindow(level);
  const len = p => phraseTokens(p.en).length;
  const unique = new Map();
  for (const p of list) {
    const key = phraseKey(p.en);
    if (key && !unique.has(key)) unique.set(key, p);
  }
  const distinct = [...unique.values()];
  const usable = distinct.filter(p => len(p) >= 3);
  const pool = usable.length >= n ? usable : distinct;
  // чем дальше длина от окна, тем меньше шанс; верх окна чуть приоритетнее — фразы должны тянуть вверх
  const score = p => {
    const l = len(p), d = l < lo ? lo - l : l > hi ? (l - hi) * 1.5 : 0;
    return rnd() + d * 0.6 - (l >= (lo + hi) / 2 && d === 0 ? 0.25 : 0);
  };
  return pool.map(p => ({ p, s: score(p), seen: lastSeen(p.en) }))
    .sort((a, b) => a.seen - b.seen || a.s - b.s).slice(0, n)
    .map(x => x.p).sort((a, b) => len(a) - len(b));
}

// Похожесть слов для обманок: общий корень/начало или формы одного слова (work — works — worked)
function likeness(a, b) {
  a = low(a); b = low(b);
  let pre = 0; while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  if (pre >= 3) return 3 + pre / 10;
  if (Math.abs(a.length - b.length) <= 1 && pre >= 1) return 1.5;
  return Math.abs(a.length - b.length) <= 2 ? 1 : 0;
}

// Слова-обманки: из других фраз того же языка, по возможности похожие на слова этой фразы
// (другая форма, похожее начало, та же длина). Не совпадают ни с одним словом ответа.
export function pickDecoys(phrase, list, count, rnd = Math.random, langId = '', skip = () => false) {
  if (count <= 0) return [];
  const target = phraseTokens(phrase);
  const own = new Set(target.map(bare));
  const seen = new Set(), words = [];
  for (const p of list) phraseTokens(p.en).forEach((t, i) => {
    if (i === 0) t = tileCase(t, list, langId); // первое слово чужой фразы — тоже без заглавной
    const k = bare(t);
    if (own.has(k) || seen.has(k) || t.length < 2 || skip(t)) return;
    seen.add(k); words.push(t);
  });
  const scored = words.map(w => ({ w, s: Math.max(...target.map(t => likeness(t, w))) + rnd() * 1.2 }));
  scored.sort((a, b) => b.s - a.s);
  // не больше одной обманки на каждое слово фразы с тем же корнем, чтобы не было «стаи» похожих плиток
  const out = [], roots = new Set();
  for (const { w } of scored) {
    const root = low(w).slice(0, 3);
    if (roots.has(root)) continue;
    roots.add(root); out.push(w);
    if (out.length >= count) break;
  }
  return out;
}

// Заглавная первая буква на плитке выдаёт начало фразы. Строчной делаем первое слово,
// если оно в этом языке пишется со строчной (встречается так внутри фраз или это не немецкий).
export function tileCase(word, list, langId) {
  if (word === 'I' || word.length < 1) return word;
  const lowered = low(word.slice(0, 1)) + word.slice(1);
  if (lowered === word) return word;
  let lowerSeen = false, upperInside = false;
  for (const p of list) {
    const toks = phraseTokens(p.en);
    for (let i = 1; i < toks.length; i++) {
      if (toks[i] === lowered) lowerSeen = true;
      else if (toks[i] === word) upperInside = true;
    }
  }
  if (upperInside && !lowerSeen) return word; // имя собственное, немецкое существительное
  if (langId === 'de' && !lowerSeen) return word;
  return lowered;
}
