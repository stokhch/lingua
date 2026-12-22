// «Послушай и выбери»: варианты, которые легко спутать на слух, и рост сложности — без DOM, чтобы покрыть тестами.
// Слово переводится в грубую запись звучания (soundKey), и обманки ищутся по близости этих записей:
// ship — sheep, sevmek — sevinmek. Слова, которые звучат одинаково (sea — see), в варианты не попадают:
// на слух их не различить.
import { distance } from './drill-check.js';
import { lookAlike, sameMeaning } from './look-alike.js';

// Английские омофоны: по написанию их не угадать, поэтому списком
const EN_SAME = `ad add|aisle isle|allowed aloud|ate eight|ball bawl|bare bear|be bee|berry bury|blew blue|board bored|brake break|buy by bye|ceiling sealing|cell sell|cent scent sent|cereal serial|chews choose|coarse course|complement compliment|council counsel|dear deer|die dye|fair fare|feat feet|find fined|flour flower|for four|fourth forth|genes jeans|grate great|groan grown|guessed guest|hair hare|hall haul|heal heel|hear here|heard herd|hi high|higher hire|him hymn|hole whole|hour our|idle idol|in inn|key quay|knew new|knight night|knot not|know no|knows nose|lead led|lessen lesson|loan lone|made maid|mail male|main mane|meat meet|medal meddle|mind mined|missed mist|morning mourning|muscle mussel|one won|or ore|pail pale|pain pane|pair pear|passed past|patience patients|pause paws|peace piece|peak peek|plain plane|pole poll|poor pour|pray prey|principal principle|profit prophet|rain reign rein|raise rays|read red|read reed|right write rite|ring wring|road rode rowed|role roll|root route|sail sale|sauce source|scene seen|sea see|seam seem|sew so sow|side sighed|sight site cite|some sum|son sun|stair stare|stake steak|stationary stationery|steal steel|storey story|straight strait|suite sweet|tail tale|their there they're|threw through|throne thrown|tide tied|to too two|toe tow|vain vein|waist waste|wait weight|war wore|warn worn|way weigh|we wee|weak week|wear where|weather whether|which witch|wood would|your you're`
  .split('|').map(g => g.split(' '));
const enSame = new Map();
for (const g of EN_SAME) for (const w of g) enSame.set(w, new Set([...(enSame.get(w) || []), ...g]));

const swap = (s, rules) => rules.reduce((x, [re, to]) => x.replace(re, to), s);
const bare = s => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');

// Заглавная буква в записи — отдельный звук, а не заглавная буква слова
const RULES = {
  en: s => swap(s, [
    [/\bkn|\bgn/g, 'n'], [/\bwr/g, 'r'], [/\bwh(?=o)/g, 'h'], [/wh/g, 'w'], [/mb\b/g, 'm'], [/eigh/g, 'A'], [/igh/g, 'I'], [/ough|augh/g, 'o'],
    [/tion|sion/g, 'Sn'], [/tch|ch/g, 'C'], [/sh/g, 'S'], [/th/g, 'T'], [/ph/g, 'f'], [/ck/g, 'k'], [/qu/g, 'kw'],
    [/c(?=[eiy])/g, 's'], [/c/g, 'k'], [/x/g, 'ks'], [/([aiou])([bdfgklmnprstvzCST])e\b/g, (_, v, c) => v.toUpperCase() + c],
    [/ee|ea|ie(?=.)/g, 'E'], [/oo|ew\b|ue\b/g, 'U'], [/ai|ay/g, 'A'], [/oa/g, 'O'], [/ou|ow/g, 'W'],
    [/\b([^aeiouyAEIOUW ]+)y\b/g, '$1I'], [/\b([^aeiouyAEIOUW ]+)e\b/g, '$1E'], [/\Bey\b|\By\b/g, 'i'], [/\Be\b/g, '']
  ]),
  de: s => swap(s, [
    [/sch/g, 'S'], [/\bs(?=[pt])/g, 'S'], [/ch/g, 'H'], [/ß/g, 's'], [/tz|z/g, 'C'], [/ck/g, 'k'], [/ph|v/g, 'f'], [/qu/g, 'kw'], [/x/g, 'ks'],
    [/dt\b|d\b/g, 't'], [/b\b/g, 'p'], [/g\b/g, 'k'], [/ei|ai|ey|ay/g, 'I'], [/eu|äu/g, 'Y'], [/ie/g, 'i'], [/ä/g, 'e'], [/y/g, 'ü'],
    [/([aeiouöü])h(?![aeiouöü])/g, '$1'], [/([aeiouöü])h(?=e)/g, '$1']
  ]),
  el: s => swap(bare(s.replace(/[ϊΐ]/g, 'I').replace(/[ϋΰ]/g, 'I').replace(/άι/g, 'αI').replace(/όι/g, 'οI')), [
    [/ου/g, 'U'], [/αι/g, 'ε'], [/ει|οι|υι/g, 'ι'], [/([αε])υ(?=[θκξπσςτφχψ]|$)/g, '$1φ'], [/([αε])υ/g, '$1β'],
    [/[ηυI]/g, 'ι'], [/ω/g, 'ο'], [/ς/g, 'σ'], [/γγ|γκ/g, 'G'], [/μπ/g, 'B'], [/ντ/g, 'D']
  ]),
  tr: s => swap(s.normalize('NFC'), [[/â/g, 'a'], [/î/g, 'i'], [/û/g, 'u'], [/ğ/g, '']]),
  ar: s => swap(bare(s), [[/[أإآٱ]/g, 'ا'], [/ى/g, 'ا'], [/ة/g, 'ه'], [/ؤ|ئ/g, 'ء'], [/ـ/g, '']]) // NFD отделяет хамзу и мадду вместе с огласовками
};

const keys = new Map();
/** Грубая запись звучания слова: одинаковая запись — на слух слова не различить. */
export function soundKey(word, lang) {
  const id = `${lang}:${word}`;
  let key = keys.get(id);
  if (key === undefined) {
    const s = String(word ?? '').toLowerCase().replace(/[’`]/g, "'");
    key = (RULES[lang] || (x => x))(s).replace(/[^\p{L}\p{M} ]/gu, '').replace(/(\p{L})\1+/gu, '$1').replace(/\s+/g, ' ').trim();
    if (keys.size > 20000) keys.clear();
    keys.set(id, key);
  }
  return key;
}

// Насколько два слова похожи на слух, от 0 до 1. Другое начало или конец слышно сразу, поэтому они важнее середины.
const edge = (a, b, i) => a.at(i) === b.at(i) ? 0.1 : 0;
export function soundLikeness(a, b) {
  const len = Math.max(a.length, b.length);
  if (!len) return 0;
  return 0.8 * (1 - distance(a, b) / len) + edge(a, b, 0) + edge(a, b, -1);
}

// say — что на самом деле читает голос (у карачаево-балкарского это турецкая запись слова)
const keyOf = (w, { lang = 'en', say = x => x }) => soundKey(say(w), lang);
/** Звучат ли слова одинаково: sea — see. */
export const soundsSame = (a, b, voice = {}) => keyOf(a, voice) === keyOf(b, voice)
  || (voice.lang || 'en') === 'en' && !!enSame.get(a.toLowerCase())?.has(b.toLowerCase());

/** n слов из pool ({ w, t }), которые легче всего спутать с word на слух. */
export function soundAlike(word, pool, { n = 3, rnd = Math.random, ...voice } = {}) {
  const isName = t => /^[А-ЯЁ]/.test(t), nameToo = isName(word.t); // имена и города — только к именам и городам
  const own = keyOf(word.w, voice), seen = new Set([own]), found = [];
  for (const p of pool) {
    if (!p.w || !p.t || p.w === word.w || p.t.startsWith('-') || isName(p.t) && !nameToo) continue; // «-dir: аффикс…» — не слово
    const key = keyOf(p.w, voice);
    // слово вдвое длиннее или короче на слух не спутать — не тратим время на сравнение
    if (!key || seen.has(key) || Math.abs(key.length - own.length) > Math.max(2, own.length / 2)) continue;
    if (sameMeaning(word.t, p.t) || soundsSame(word.w, p.w, voice)) continue;
    seen.add(key);
    found.push({ p, score: soundLikeness(own, key) + rnd() * 0.08 }); // чуть случайности, чтобы варианты менялись
  }
  found.sort((a, b) => b.score - a.score);
  const out = [];
  for (const { p } of found) {
    if (out.length === n) break;
    // варианты не должны повторять друг друга ни переводом, ни звучанием
    if (!out.some(o => sameMeaning(o.t, p.t) || soundsSame(o.w, p.w, voice))) out.push(p);
  }
  return out;
}

// Ступени: чем больше зачётов у слова, тем труднее. Незнакомое слово — четыре варианта, один из них похож
// только по смыслу; знакомое — пять похожих на слух; почти выученное — выбрать значение услышанного слова.
/** credits — зачёты слова в разных тренировках; hard — задание «посложнее»: на ступень выше. */
export function listenLevel(credits = 0, hard = false) {
  const level = Math.min(3, (credits >= 3 ? 3 : credits >= 1 ? 2 : 1) + (hard ? 1 : 0));
  return { level, field: level === 3 ? 't' : 'w', sound: level === 1 ? 2 : hard && credits >= 3 ? 5 : 4, meaning: level === 1 ? 1 : 0 };
}

/** Варианты-обманки { w, t } для ступени level (см. listenLevel). */
export function listenDecoys(word, pool, level, { sets, rnd = Math.random, ...voice } = {}) {
  const near = soundAlike(word, pool, { ...voice, rnd, n: level.sound });
  const missing = level.sound + level.meaning - near.length;
  if (missing <= 0) return near;
  const skip = new Set(pool.filter(p => p.w && [word, ...near].some(x => soundsSame(x.w, p.w, voice))).map(p => p.w));
  return [...near, ...lookAlike(word, pool, { n: missing, field: level.field, sets, skip, rnd })];
}
