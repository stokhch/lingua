// Башня слов: каждый день новая, у всех, кто учит один язык, одинаковая. Чистые функции без DOM, их проверяют тесты и сервер.
//  • Верный ответ поднимает Кирпи на этаж, ошибка сбрасывает на два. После третьей ошибки подъём окончен.
//  • Высота — самый верхний этаж, до которого удалось дойти. В зачёт идёт первый подъём за день.
//  • Вопросы считаются из даты и встроенного словаря, поэтому серверу хватает номеров ошибок: { i: ответов, x: [номера ошибок] }.
import { lookAlike } from './look-alike.js';
import { seedOf } from './garden.js';

export const TOP = 30, LIVES = 3, FALL = 2;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/, LANG_RE = /^[a-z]{2,3}$/;

/** Где сейчас Кирпи: floor — этаж, height — лучший этаж, lives — сколько ошибок ещё можно сделать. */
export function climbOf(entry) {
  const wrong = new Set(entry?.x || []);
  let floor = 0, height = 0, misses = 0, i = 0;
  for (; i < (entry?.i || 0) && misses < LIVES && height < TOP; i++) {
    if (wrong.has(i)) { misses++; floor = Math.max(0, floor - FALL); } else height = Math.max(height, ++floor);
  }
  return { i, floor, height, misses, lives: LIVES - misses, done: misses >= LIVES || height >= TOP };
}

export const answerClimb = (entry, ok) => ({ i: entry.i + 1, x: ok ? entry.x : [...entry.x, entry.i] });

function cleanEntry(e) {
  const i = Number.isInteger(e?.i) && e.i > 0 ? Math.min(e.i, TOP + LIVES * FALL) : 0;
  const x = Array.isArray(e?.x) ? [...new Set(e.x)].filter(n => Number.isInteger(n) && n >= 0 && n < i).sort((a, b) => a - b).slice(0, LIVES) : [];
  const end = climbOf({ i, x }).i; // ответы после конца подъёма не считаются
  return { i: end, x: x.filter(n => n < end) };
}

export const climbToday = (state, day, lang) => (state?.tower?.day === day && state.tower.n?.[lang]) || { i: 0, x: [] };

/** Храним только один день, чтобы прогресс не рос. */
export function saveClimb(state, day, lang, entry) {
  if (state.tower?.day > day) return; // подъём закончили после полуночи, а новая башня уже начата
  if (state.tower?.day !== day) state.tower = { day, n: {} };
  state.tower.n[lang] = entry;
}

/** Снимки с разных устройств: берём более поздний день, а в нём — законченный подъём или тот, где ответов больше. */
export function mergeTower(previous, incoming, latest = '9999-12-31') {
  const valid = [previous, incoming].filter(s => typeof s?.day === 'string' && DAY_RE.test(s.day) && s.day <= latest && s.n && typeof s.n === 'object');
  if (!valid.length) return undefined;
  const day = valid.map(s => s.day).sort().at(-1), n = {};
  for (const source of valid) if (source.day === day) for (const [lang, raw] of Object.entries(source.n)) {
    if (!LANG_RE.test(lang)) continue;
    const e = cleanEntry(raw), was = n[lang];
    if (e.i && (!was || (!climbOf(was).done && e.i > was.i))) n[lang] = e;
  }
  return { day, n };
}

// ---------- вопросы ----------
function random(seed) { // mulberry32
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (list, rnd) => {
  const r = [...list];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

// Слова тематических наборов: в них сначала простые темы. Наборы песен и сказок не берём, артикли, имена, формы и слова, которые пишутся как по-русски, — тоже
const NOT_THEME = /^(song|tales|text|book|hits?)[_-]|_(song|tales)$|^tales/;
const LATE = { B1: 1, B2: 2, C1: 3, C2: 4 };
const pools = new Map();
function towerWords({ id, DICT, SETS, SET_INFO }) {
  if (pools.has(id)) return pools.get(id);
  const late = set => LATE[SET_INFO?.[set]?.level] || 0;
  const sets = Object.keys(SETS).filter(set => !NOT_THEME.test(set)).sort((a, b) => late(a) - late(b));
  const words = [...new Set(sets.flatMap(set => SETS[set]))].map(w => ({ w, t: DICT.get(w) }))
    .filter(({ w, t }) => t && t.length <= 40 && [...w].length > 1 && w.toLowerCase() !== t.toLowerCase() && !/^[А-ЯЁ]|артикль|частица|суффикс|\((от|прош\.) /.test(t));
  pools.set(id, words);
  return words;
}

// Чем выше, тем труднее: доли словаря и сколько вопросов из каждой
const STEPS = [[0, .12, 7], [.12, .4, 9], [.4, .7, 9], [.7, 1, 11]];

/** Слова башни по порядку: по одному на каждый возможный ответ. */
export function towerPlan(lang, day) {
  const words = towerWords(lang);
  return STEPS.flatMap(([from, to, n], k) =>
    mix(words.slice(Math.floor(words.length * from), Math.floor(words.length * to)), random(seedOf(`tower:${day}:${lang.id}:${k}`))).slice(0, n));
}

/** Вопрос номер i. field — что в вариантах: перевод ('t') или, в каждом третьем вопросе, слово ('w'). */
export function towerQuestion(lang, plan, day, i, sets) {
  const word = plan[i], field = i % 3 === 2 ? 'w' : 't', rnd = random(seedOf(`tower:${day}:${lang.id}:q${i}`));
  const wrong = lookAlike(word, towerWords(lang), { n: 3, field, hard: i >= 16, sets, rnd }).map(p => p[field]);
  return { ...word, field, right: word[field], opts: mix([word[field], ...wrong], rnd) };
}

/** Где стоят платформы (в процентах ширины): соседние — с разных сторон. */
export function towerShape(day, lang) {
  const rnd = random(seedOf(`tower:${day}:${lang}:shape`));
  const flip = rnd() < .5 ? 0 : 1;
  return { theme: Math.floor(rnd() * 5), xs: Array.from({ length: TOP + 1 }, (_, f) => f === 0 || f === TOP ? 50 : Math.round((f + flip) % 2 ? 20 + rnd() * 20 : 60 + rnd() * 20)) };
}
