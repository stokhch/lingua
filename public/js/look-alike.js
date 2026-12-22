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

// Темы слова: в каких наборах оно стоит. Общие наборы («core», «start», связки) и наборы песен,
// сказок и текстов — не темы, их не считаем. Небольшой набор (до 60 слов) — тема точнее.
const BROAD = new Set(['core', 'start', 'connectors', 'abstract']);
const notTheme = id => BROAD.has(id) || /^(song|tales|text|book|hits?)[_-]|_(song|tales)$|^tales/.test(id);
export function setIndex(SETS = {}) {
  const m = new Map();
  for (const [id, words] of Object.entries(SETS)) {
    if (notTheme(id)) continue;
    const tag = { id, small: words.length <= 60 };
    for (const w of words) (m.get(w) || m.set(w, new Map()).get(w)).set(id, tag);
  }
  return m;
}

// Смысловые группы по русскому переводу — для всех языков: цвета, дни, месяцы, числа, родня, времена года…
const RU_GROUPS = [
  /^(красн|бел|ч[её]рн|син|голуб|зел[её]н|ж[её]лт|сер|коричнев|розов|оранжев|фиолетов|рыж|бордов)[а-я]*$/,
  /^(понедельник|вторник|среда|четверг|пятница|суббота|воскресенье)$/,
  /^(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)[ья]?$/,
  /^(зима|весна|лето|осень)$/,
  /^(утро|день|вечер|ночь|полдень|полночь|сегодня|завтра|вчера|послезавтра|позавчера)$/,
  /^(ноль|один|два|три|четыре|пять|шесть|семь|восемь|девять|десять|[а-я]+надцать|двадцать|тридцать|сорок|пятьдесят|шестьдесят|семьдесят|восемьдесят|девяносто|сто|двести|триста|пятьсот|тысяча|миллион|первый|второй|третий|четв[её]ртый|пятый)$/,
  /^(мама|мать|папа|отец|брат|сестра|сын|дочь|бабушка|дедушка|дядя|т[её]тя|муж|жена|ребенок|реб[её]нок|дети|внук|внучка|родители|родитель|семья|двоюродн[а-я]+|племянни[кц][а-я]*)$/,
  /^(голова|рука|нога|глаз|ухо|нос|рот|зуб|волосы|лицо|шея|спина|живот|сердце|палец|плечо|колено|губа|язык)$/
];
const ruGroup = t => { const m = meanings(t)[0] || ''; return RU_GROUPS.findIndex(re => re.test(m)); };

// Насколько кандидат p похож на слово word: чем больше, тем лучше обманка
export function likeness(word, p, sets) {
  const a = form(word.w), b = form(p.w);
  const short = Math.min([...a].length, [...b].length) <= 3;
  let sc = (short ? 2.5 : 4) * similarity(a, b); // написание (у коротких слов похожесть случайна)
  const ta = meanings(word.t)[0] || '', tb = meanings(p.t)[0] || '';
  sc += 2 * similarity(ta, tb); // перевод: «бежать» — «лежать», «красный» — «красивый»
  const k = ruKind(word.t), pk = ruKind(p.t);
  if (pk === k) sc += k === 'other' ? 1.5 : 2.5; // та же часть речи
  else sc -= 1.5; // глагол среди существительных сразу выдаёт себя
  const g = ruGroup(word.t);
  if (g >= 0 && ruGroup(p.t) === g) sc += 5; // цвет к цвету, день недели к дню недели
  const sa = sets?.get(word.w), sb = sets?.get(p.w);
  if (sa && sb) { // та же тема: еда, животные, погода…; в небольшом наборе — ещё ближе по смыслу
    let best = 0;
    for (const [id, tag] of sb) if (sa.has(id)) best = Math.max(best, tag.small ? 4.5 : 3);
    sc += best;
  }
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
    cands.push({ p, sc: likeness(word, p, sets) + rnd() * (hard ? 0.3 : 1) });
  }
  return cands.sort((a, b) => b.sc - a.sc).slice(0, n).map(c => c.p);
}

// ---------- задания посложнее ----------
export const HARD_SHARE = 0.2;
// Не усложняем повторение по расписанию, знакомство со словом, конструктор фраз, повтор после ошибки и произношение фраз.
export const canBeHard = s => !['review', 'intro', 'phrase'].includes(s.q) && !s.again && !(s.q === 'speak' && s.word?.phrase);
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
