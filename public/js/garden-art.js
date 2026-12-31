// Растения сада слов: оригинальные SVG. Каждый рисунок — один <symbol>, на грядках он повторяется через <use>.
// Цвет лепестков приходит из --p, середины — из --c, поэтому золотые и радужные цветы не требуют своих рисунков.
export const FLOWERS = {
  daisy: { name: 'Ромашка', p: '#ffffff', c: '#f5b921' },
  bluebell: { name: 'Колокольчик', p: '#7c8cf0', c: '#4b58bd' },
  sunflower: { name: 'Подсолнух', p: '#ffc72e', c: '#6b3f1c' },
  poppy: { name: 'Мак', p: '#f0503c', c: '#38202a' },
  rose: { name: 'Роза', p: '#ec5c8a', c: '#b32c5c' },
  tulip: { name: 'Тюльпан', p: '#e8476a', c: '#b32448' },
  anemone: { name: 'Анемон', p: '#a56be0', c: '#2f2145' },
  edelweiss: { name: 'Эдельвейс', p: '#f4f3e6', c: '#d9b84a' },
  jasmine: { name: 'Жасмин', p: '#fffbe9', c: '#f0cf5c' },
  rhododendron: { name: 'Рододендрон', p: '#f07fb6', c: '#c23f82' }
};

const EDGE = 'stroke="#23351f" stroke-opacity=".35" stroke-width=".8"';
const petals = (n, rx, ry, dist, x = 30, y = 24, turn = 0) => Array.from({ length: n }, (_, i) =>
  `<ellipse cx="${x}" cy="${y - dist}" rx="${rx}" ry="${ry}" transform="rotate(${turn + (i * 360) / n} ${x} ${y})"/>`).join('');
const head = (body, centre = '') => `<g fill="var(--p)" ${EDGE}>${body}</g><g fill="var(--c)">${centre}</g>`;
const dot = (r, x = 30, y = 24) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const bell = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0c6 1 6 8 9 13l-4-1-5 3-5-3-4 1c3-5 3-12 9-13z"/>`;
const floret = (x, y) => petals(5, 3, 3.8, 3.6, x, y);

const HEADS = {
  daisy: head(petals(11, 3, 7.5, 9), dot(5)),
  sunflower: head(petals(14, 3.2, 7, 11) + petals(14, 2.8, 6, 9, 30, 24, 13), dot(7.5)),
  poppy: head(petals(4, 9.5, 9, 7), dot(4)),
  anemone: head(petals(7, 5.2, 7.5, 8), dot(4.5)),
  edelweiss: head(petals(8, 2.8, 8.5, 9) + petals(6, 2.4, 5.5, 5, 30, 24, 20), [[30, 21], [27, 25], [33, 25]].map(([x, y]) => dot(2.4, x, y)).join('')),
  bluebell: head(bell(20, 22, 14) + bell(40, 20, -14) + bell(30, 10, 0), [[18, 35], [42, 33], [30, 24]].map(([x, y]) => dot(1.8, x, y)).join('')),
  tulip: head('<path d="M18 13c4 1 6 4 7 7 1-5 3-8 5-10 2 2 4 5 5 10 1-3 3-6 7-7 2 13-2 23-12 23S16 26 18 13z"/>', '<path d="M30 14c-4 6-4 14 0 20 4-6 4-14 0-20z" opacity=".45"/>'),
  rose: head(petals(5, 8, 8, 6.5) + dot(8), '<path d="M30 18c5 0 7 7 1 9-6 1-8-6-4-9 4-4 12-1 11 6" fill="none" stroke="var(--c)" stroke-width="1.8" stroke-linecap="round"/>'),
  jasmine: head(floret(20, 22) + floret(39, 17) + floret(33, 31), [[20, 22], [39, 17], [33, 31]].map(([x, y]) => dot(1.7, x, y)).join('')),
  rhododendron: head([[30, 11], [19, 19], [41, 19], [24, 31], [37, 31], [30, 21]].map(([x, y]) => floret(x, y)).join(''), [[30, 11], [19, 19], [41, 19], [24, 31], [37, 31], [30, 21]].map(([x, y]) => dot(1.5, x, y)).join(''))
};

const leaf = (x, y, a, s = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C4-7 13-8 18-3 13 4 5 5 0 0z" fill="#4fa64a" stroke="#2c7137" stroke-width=".9"/>`;
const stem = top => `<path d="M30 74Q28 ${(74 + top) / 2} 30 ${top}" fill="none" stroke="#3b8a41" stroke-width="2.6" stroke-linecap="round"/>`;
const SOIL = '<ellipse cx="30" cy="75" rx="21" ry="5" fill="#6d4526"/><ellipse cx="30" cy="73.6" rx="16" ry="3" fill="#8a5a33"/>';

export const gardenDefs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gd-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff3a6"/><stop offset=".5" stop-color="#ffc62e"/><stop offset="1" stop-color="#cf8a00"/></linearGradient>
  <linearGradient id="gd-rainbow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff6b7d"/><stop offset=".3" stop-color="#ffd35c"/><stop offset=".6" stop-color="#5fd38a"/><stop offset="1" stop-color="#7a7cff"/></linearGradient>
  <symbol id="gd-soil" viewBox="0 0 60 82">${SOIL}</symbol>
  <symbol id="gd-sprout" viewBox="0 0 60 82">${stem(60)}${leaf(30, 61, -20, .7)}<g transform="matrix(-1 0 0 1 60 0)">${leaf(30, 61, -20, .7)}</g></symbol>
  <symbol id="gd-bush" viewBox="0 0 60 82">${stem(42)}${leaf(29, 64, -12)}${leaf(30, 52, -28, .85)}${leaf(30, 43, -60, .7)}<g transform="matrix(-1 0 0 1 59 0)">${leaf(29, 60, -14)}${leaf(29, 48, -34, .8)}</g></symbol>
  <symbol id="gd-stem" viewBox="0 0 60 82">${stem(28)}${leaf(29, 62, -14)}<g transform="matrix(-1 0 0 1 59 0)">${leaf(30, 54, -18, .9)}</g></symbol>
  <symbol id="gd-bud" viewBox="0 0 60 82"><path d="M30 15c7 5 8 14 0 20-8-6-7-15 0-20z" fill="var(--p)" ${EDGE}/><path d="M22 26c1 8 5 10 8 10s7-2 8-10c-3 1-5 3-8 6-3-3-5-5-8-6z" fill="#4fa64a" stroke="#2c7137" stroke-width=".9"/></symbol>
  ${Object.entries(HEADS).map(([id, body]) => `<symbol id="gd-${id}" viewBox="0 0 60 82">${body}</symbol>`).join('')}
</defs></svg>`;

const use = (id, cls = '') => `<use href="#gd-${id}"${cls ? ` class="${cls}"` : ''}/>`;
const SPARK = '<path d="M50 6l1.6 4.4L56 12l-4.4 1.6L50 18l-1.6-4.4L44 12l4.4-1.6zM9 32l1.1 2.9L13 36l-2.9 1.1L9 40l-1.1-2.9L5 36l2.9-1.1z" fill="#ffd34d" stroke="#b67a00" stroke-width=".6"/>';
const DROP = '<path d="M50 40c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#45aef0" stroke="#17699f" stroke-width="1"/>';

/** Рисунок растения из garden.js. Перед ним на странице должны быть gardenDefs(). */
export function plantSvg(plant) {
  const f = FLOWERS[plant.kind], fill = plant.rare ? `url(#gd-${plant.rare})` : f.p;
  const body = plant.stage === 0 ? use('sprout') : plant.stage === 1 ? use('bush') : use('stem') + use(plant.stage === 2 ? 'bud' : plant.kind);
  return `<svg class="gd-plant" viewBox="0 0 60 82" aria-hidden="true" style="--p:${fill};--c:${f.c}">${use('soil')}<g class="gd-body">${body}</g>${plant.rare ? SPARK : ''}${plant.thirsty ? DROP : ''}</svg>`;
}
