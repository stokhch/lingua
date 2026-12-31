// «Кирпичики»: деление слова на кубики-слоги и модели, которые из них строят. Без DOM, проверяют тесты.
// Картинки моделей рисуются в браузере (brickSvg), файлов с изображениями нет.

// ---------- слово → кубики ----------
// Сочетания, которые читаются как один звук, между кубиками не делим
const PAIRS = {
  en: ['tch', 'sh', 'ch', 'th', 'ph', 'wh', 'ck', 'qu'], de: ['sch', 'ch', 'ck', 'ph', 'qu', 'ss'], tr: [],
  el: ['ου', 'ού', 'αι', 'αί', 'ει', 'εί', 'οι', 'οί', 'μπ', 'ντ', 'γκ', 'τσ', 'τζ'], ar: [], krc: ['къ', 'гъ', 'нг', 'дж']
};
const VOWEL = /^[aeiouyäöüıâîûéαεηιουωάέήίόύώϊϋΐΰаеёиоуыэюя]/;
const MAX_LEN = 5, MAX_BRICKS = 5;
export const MIN_LETTERS = 3, MAX_LETTERS = 14;

function sounds(text, lang) {
  const out = [];
  for (let i = 0; i < text.length;) {
    const pair = (PAIRS[lang] || []).find(p => text.startsWith(p, i));
    const s = pair || String.fromCodePoint(text.codePointAt(i));
    if (/^[ьъ\p{M}'’]$/u.test(s) && out.length) out[out.length - 1] += s; else out.push(s);
    i += s.length;
  }
  return out;
}

// Слог начинается с согласной перед гласной: ap-ple, ki-tap, къар-наш
function syllables(text, lang) {
  const list = sounds(text, lang), out = [];
  let cur = '', hasVowel = false;
  list.forEach((s, i) => {
    const v = VOWEL.test(s), nextV = i + 1 < list.length && VOWEL.test(list[i + 1]);
    if (cur && hasVowel && !v && nextV) { out.push(cur); cur = ''; hasVowel = false; }
    cur += s; hasVowel ||= v;
  });
  if (cur) out.push(cur);
  return out.flatMap(x => x.length > MAX_LEN ? halves(x, lang) : [x]);
}
function halves(text, lang) {
  const list = sounds(text, lang), mid = Math.ceil(list.length / 2);
  return list.length < 2 ? [text] : [list.slice(0, mid).join(''), list.slice(mid).join('')];
}

/** Кубики слова: [{ text, gap }], gap — пробел или дефис после кубика. */
export function wordBricks(word, lang) {
  const bricks = [];
  for (const [, part, gap] of String(word).matchAll(/([^\s-]+)([\s-]*)/g)) {
    // в арабском письме без огласовок слогов не видно — делим по две буквы
    let list = lang === 'ar' ? part.match(/.{1,2}/gu).map(text => text) : syllables(part, lang);
    if (list.length > 1 && lang === 'ar' && list.at(-1).length === 1) list = [...list.slice(0, -2), list.at(-2) + list.at(-1)];
    list.forEach((text, i) => bricks.push({ text, gap: i === list.length - 1 ? gap : '' }));
  }
  if (bricks.length === 1) {
    const [a, b] = halves(bricks[0].text, lang);
    return b ? [{ text: a, gap: '' }, { text: b, gap: '' }] : bricks;
  }
  // длинные слова и кубики из одной буквы: соединяем самых коротких соседей
  while (bricks.length > MAX_BRICKS || (bricks.length > 2 && bricks.some(b => b.text.length === 1))) {
    let best = -1;
    for (let i = 0; i + 1 < bricks.length; i++) {
      if (bricks[i].gap) continue;
      if (best < 0 || bricks[i].text.length + bricks[i + 1].text.length < bricks[best].text.length + bricks[best + 1].text.length) best = i;
    }
    if (best < 0) break;
    bricks.splice(best, 2, { text: bricks[best].text + bricks[best + 1].text, gap: bricks[best + 1].gap });
  }
  return bricks;
}

/** Лишние кубики из других слов: того же размера и похожие, но не входящие в слово. */
export function decoyBricks(target, words, lang, n = 2, random = Math.random) {
  const own = wordBricks(target, lang).map(b => b.text), found = new Map();
  for (const word of words) for (const { text } of wordBricks(word, lang)) {
    if (target.includes(text) || found.has(text)) continue;
    const alike = Math.max(...own.map(o => (o.length === text.length ? 3 : -Math.abs(o.length - text.length))
      + [...text].filter(ch => o.includes(ch)).length));
    found.set(text, alike + random() * 1.5);
  }
  return [...found].sort((a, b) => b[1] - a[1]).slice(0, n).map(([text]) => text);
}

// ---------- модели ----------
// Слои снизу вверх, в слое ряды сзади вперёд через «/», буква — цвет (COLORS), точка — пусто
const COLORS = {
  r: '#e23b2e', w: '#f4f1e6', b: '#2f8fe0', y: '#ffc928', g: '#2f9a4c', n: '#9a5b33', m: '#6b3c20', k: '#3b4048',
  s: '#a9b0b8', o: '#f28a2e', f: '#f3cf9f', p: '#8d63c9', d: '#1d7a3b'
};
const rows = (n, row) => Array(n).fill(row).join('/');
const TOWER = 's.....s/......./..ppp../..ppp../..ppp../......./s.....s';
const wall = front => `sssssss/s.....s/s.ppp.s/s.ppp.s/s.ppp.s/s.....s/${front}`;
const shaft = c => `......./......./..${c}${c}${c}../..${c}${c}${c}../..${c}${c}${c}../......./.......`;

export const MODELS = [
  { id: 'tree', name: 'Ёлочка', layers: [
    rows(7, 'wwwwwww'), shaft('n'),
    '......./.ddddd./.ddddd./.ddddd./.ddddd./.ddddd./.......', '......./.ddddd./.ddddd./.ddddy./.ddddd./.rddbd./.......',
    '......./..ddd../.ddddd./.ddddd./.ddddr./..ydd../.......', shaft('g'),
    '......./......./..ddd../..ddb../..rdd../......./.......', '......./......./......./...d.../......./......./.......',
    '......./......./......./...y.../......./......./.......'] },
  { id: 'house', name: 'Домик', layers: [
    'wwwwww/w....w/w....w/w....w/wwnnww', 'wwwwww/w....w/w....b/w....w/wbnnbw', 'wwwwww/w....w/w....w/w....w/wwwwww',
    rows(5, 'rrrrrr'), '....k./.rrrr./.rrrr./.rrrr./......', '....k./....../..rr../....../......'] },
  { id: 'kirpi', name: 'Кирпи', layers: [
    '......../.oo.oo../......../.oo.oo../........',
    '.nnnn.../nnnnnff./nnnnnnff/nnnnnff./.nnnn...', '.mnmn.../nnnnnk../nnnnnffk/nnnnnk../.mnmn...',
    '......../.nmnmn../.mnnnn../.nmnmn../........', '......../.m.m..../..rr.m../.m.m..../........', '......../......../..g...../......../........'] },
  { id: 'rocket', name: 'Ракета', layers: [
    '..r../.kkk./rkkkr/.kkk./..r..', '..r../.www./rwwwr/.www./..r..', '...../.www./.www./.www./.....',
    '...../.www./.wwb./.wbw./.....', '...../.www./.www./.www./.....', '...../.rrr./.rrr./.rrr./.....',
    '...../..r../.rrr./..r../.....', '...../...../..r../...../.....', '...../...../..y../...../.....'] },
  { id: 'castle', name: 'Замок', layers: [
    wall('ssnnnss'), wall('ssnnnss'), wall('sssssss'), 's.s.s.s/......./s.ppp.s/..ppp../s.ppp.s/......./s.s.s.s',
    TOWER, 'r.....r/......./..ppp../..ppb../..pbp../......./r.....r', shaft('r'), '......./......./......./...r.../......./......./.......',
    '......./......./......./...y.../......./......./.......'] },
  { id: 'boat', name: 'Кораблик', layers: [
    rows(5, 'bbbbbbbbb'), '........./..nnnnn../.nnnnnnnn/..nnnnn../.........', '........./.nnnnnnn./.nnnnnnnn/.nnnnnnn./.........',
    '........./........./..wwwwww./........./.........', '........./........./..rrrrr../........./.........',
    '........./........./...wwww../........./.........', '........./........./...rrr.../........./.........',
    '........./........./....w..../........./.........', '........./........./....y..../........./.........'] },
  { id: 'train', name: 'Паровозик', layers: [
    'kk.kk..kk/........./........./kk.kk..kk', rows(4, 'sssssssss'),
    'rrr....../rrrgggggg/rrrgggggg/rrr......', 'rrr....../rrbgggggg/rrbggggyy/rbb......', 'rrr....../rrr.y..k./rrr.y..k./rrr......',
    'ooo....../ooo....k./ooo....k./ooo......', '........./.......r./.......r./.........'] },
  { id: 'lighthouse', name: 'Маяк', layers: [
    'bbbbbbb/bgggggb/bgggggb/bgggggb/bgggggb/bgggggb/bbbbbbb', '......./......./..rrr../..rrr../..rnr../......./.......',
    shaft('w'), shaft('r'), shaft('w'), shaft('r'), shaft('w'),
    '......./......./.sskss./.sskss./.sskss./......./.......', shaft('y'), shaft('r'), '......./......./......./...r.../......./......./.......'] }
];

/** Модель из кубиков: клетки одного цвета в слое соединяются в детали до 4×2, порядок — снизу вверх. */
export function modelBricks(model) {
  const bricks = [];
  model.layers.forEach((layer, z) => {
    const grid = layer.split('/').map(r => [...r]), along = z % 2 === 0; // слои перевязаны, как в кладке
    const at = (x, y) => grid[y]?.[x] ?? '.';
    for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[0].length; x++) {
      const c = at(x, y);
      if (c === '.') continue;
      const fits = (w, d) => { for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) if (at(x + i, y + j) !== c) return false; return true; };
      let w = 1, d = 1;
      const [maxW, maxD] = along ? [4, 2] : [2, 4];
      const growW = () => { while (w < maxW && fits(w + 1, d)) w++; }, growD = () => { while (d < maxD && fits(w, d + 1)) d++; };
      if (along) { growW(); growD(); } else { growD(); growW(); }
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) grid[y + j][x + i] = '.';
      bricks.push({ x, y, z, w, d, c });
    }
  });
  return bricks;
}

/** Какие детали ставить на шаге step из steps: [от, до). Последний шаг всегда заканчивает модель. */
export const stepRange = (total, steps, step) => [Math.round(total * step / steps), Math.round(total * (step + 1) / steps)];

/** Счётчик сборок модели лежит рядом со счётчиками тренировок (stats.byType) и так же сливается на сервере. */
export const modelKey = id => `bricks:${id}`;

/** Какие модели собраны. Пока выбора не было, модели шли по очереди: такие сборки — остаток общего счётчика. */
export function builtModels(byType = {}) {
  const count = key => Number(byType?.[key]) || 0;
  const inTurn = count('bricks') - MODELS.reduce((n, m) => n + count(modelKey(m.id)), 0);
  return new Set(MODELS.filter((m, i) => i < inTurn || count(modelKey(m.id))).map(m => m.id));
}

// ---------- рисунок ----------
const U = 16, H = 16;
const shade = (hex, k) => '#' + [1, 3, 5].map(i => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0');
}).join('');
const px = (x, y, z) => [(x - y) * U, (x + y) * U / 2 - z * H];
const poly = (pts, fill) => `<path d="M${pts.map(p => px(...p).join(' ')).join('L')}Z" fill="${fill}"/>`;

function brickBody({ x, y, z, w, d }, color, height = 1) {
  const X = x + w, Y = y + d, t = z + height, dark = shade(color, -0.18), darker = shade(color, -0.36), light = shade(color, 0.16);
  let studs = '';
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
    const [cx, cy] = px(x + i + 0.5, y + j + 0.5, t);
    studs += `<path d="M${cx - 5} ${cy - 3}v3a5 2.6 0 0 0 10 0v-3Z" fill="${dark}"/><ellipse cx="${cx}" cy="${cy - 3}" rx="5" ry="2.6" fill="${light}"/>`;
  }
  return poly([[x, Y, z], [X, Y, z], [X, Y, t], [x, Y, t]], dark) + poly([[X, y, z], [X, Y, z], [X, Y, t], [X, y, t]], darker)
    + poly([[x, y, t], [X, y, t], [X, Y, t], [x, Y, t]], color) + studs;
}

// Рисуем от дальних деталей к ближним: сначала нижние слои, в слое — те, что сзади
const behind = (a, b) => a.x + a.w <= b.x || a.y + a.d <= b.y;
function paintOrder(bricks) {
  const left = bricks.map((b, n) => ({ ...b, n })), out = [];
  while (left.length) {
    const z = Math.min(...left.map(b => b.z));
    const i = left.findIndex(b => b.z === z && !left.some(o => o !== b && o.z === z && behind(o, b) && !behind(b, o)));
    out.push(...left.splice(Math.max(0, i), 1));
  }
  return out;
}

/** Рисунок модели. built — сколько деталей уже стоит, next — до какой показывать контур следующего шага. */
export function brickSvg(model, { built = Infinity, next = 0, plate = true } = {}) {
  const bricks = modelBricks(model), size = model.layers[0].split('/'), W = size[0].length, D = size.length;
  const base = plate ? { x: -1, y: -1, z: -0.35, w: W + 2, d: D + 2 } : null;
  const pad = plate ? 1 : 0, top = -model.layers.length * H - 8;
  const x0 = -(D + 2 * pad) * U - 3, width = (W + D + 4 * pad) * U + 6, height = (W + D + 2 * pad) * U / 2 + 10 - top;
  return `<svg class="bm" viewBox="${x0} ${top - pad * U} ${width} ${height + pad * U}" role="img" aria-label="${model.name}">${base ? brickBody(base, '#7fb651', 0.35) : ''}${
    paintOrder(bricks).map(b => `<g class="bk ${b.n < built ? 'on' : b.n < next ? 'next' : 'off'}" data-n="${b.n}">${brickBody(b, COLORS[b.c])}</g>`).join('')}</svg>`;
}
