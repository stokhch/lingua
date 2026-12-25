// Подарки для Кирпи из сундуков на тропе. Чистые функции без DOM — их проверяют тесты.
// Каждый подарок — оригинальный рисунок в координатах маскота (viewBox 0 0 180 180),
// поэтому его можно «надеть» на ёжика: край шапки прикрывает верх лба, очки ложатся на глаза.
// Обычный сундук даёт обычный подарок, золотой — редкий. Когда подарки кончились, сундук даёт горсть яблок сверху.
import { BOOKWORM_OUTFIT, NEW_YEAR_GIFTS } from './gift-costumes.js';
import { PREMIUM_GIFTS } from './gift-premium.js';
import { TRAIL_TREASURES } from './gift-treasures.js';

export const BONUS_XP = 10;
// Монетки: за пройденный шаг тропы, за сундук (золотой — больше). Обычный подарок можно купить в лавке:
// подарочки попроще (cheap) стоят CHEAP_PRICE, остальные — GIFT_PRICE. Редкие не продаются.
export const STEP_COINS = 2, CHEST_COINS = 10, GOLD_COINS = 25, GIFT_PRICE = 30, CHEAP_PRICE = 10;

const NEW_YEAR_START = Date.parse('2026-12-01T00:00:00+03:00');
export const NEW_YEAR_END = Date.parse('2027-01-02T00:00:00+03:00');
const newYearOpen = now => now >= NEW_YEAR_START && now < NEW_YEAR_END;

const daisy = (x, y, r = 6, c = '#fff', mid = '#ffc928') =>
  `<g>${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="${c}" stroke="#d9c7a6" stroke-width="1"/>`; }).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="${mid}"/></g>`;
const heart = (x, y, c) => `<path d="M${x} ${y + 9}C${x - 15} ${y - 1} ${x - 9} ${y - 13} ${x} ${y - 5}C${x + 9} ${y - 13} ${x + 15} ${y - 1} ${x} ${y + 9}Z" fill="${c}" stroke="#7a0d33" stroke-width="2.5" stroke-linejoin="round"/>`;
const wreath = () => {
  const cols = ['#fff', '#ff8fb1', '#ffd54f', '#b39ddb', '#fff', '#ff8fb1', '#ffd54f'];
  return `<path d="M56 64Q90 34 124 64" fill="none" stroke="#4caf50" stroke-width="4" stroke-linecap="round"/>` +
    cols.map((c, i) => { const t = i / (cols.length - 1), x = 56 + t * 68, y = 64 - Math.sin(t * Math.PI) * 22; return daisy(+x.toFixed(1), +y.toFixed(1), 5.5, c); }).join('');
};
const beads = () => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8, x = 64 + t * 52, y = 128 + Math.sin(t * Math.PI) * 12;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${i % 2 ? '#3f51b5' : '#e53935'}" stroke="#2b1a10" stroke-width="1.2"/><circle cx="${(x - 1.6).toFixed(1)}" cy="${(y - 1.6).toFixed(1)}" r="1.4" fill="#fff" opacity=".8"/>`;
}).join('');

// slot: head | face | neck | body — на каждом месте одна вещь; covers — места, которые наряд занимает сам
// (у Снегурочки свой кокошник, у книголюба свои очки); rare — бывает только в золотых сундуках; cheap — подарочек за CHEAP_PRICE монеток
export const GIFTS = [
  { id: 'clover', box: '92 10 52 52', name: 'Листик клевера', slot: 'head', cheap: true, svg: `<path d="M104 62q4-14 12-20" stroke="#2e7d32" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#7cc576" stroke="#2e7d32" stroke-width="2"><path d="M116 42q-14-6-8-16q8-4 10 8q-6-12 4-14q10 2 4 14q12-2 10 8q-6 8-20 0z"/></g><path d="M116 42l-2-10M116 42l8-4M116 42l-8-6" stroke="#2e7d32" stroke-width="1.4"/>` },
  { id: 'berry', box: '64 20 40 40', name: 'Земляничка на иголках', slot: 'head', cheap: true, svg: `<path d="M74 48Q70 30 84 28Q98 30 94 48Q84 62 74 48Z" fill="#e53935" stroke="#8e1b1b" stroke-width="2.5" stroke-linejoin="round"/><g fill="#ffe082"><circle cx="80" cy="38" r="1.4"/><circle cx="88" cy="36" r="1.4"/><circle cx="84" cy="44" r="1.4"/><circle cx="78" cy="46" r="1.2"/><circle cx="90" cy="45" r="1.2"/></g><path d="M74 30l10 4 10-4-6-4-4 3-4-3z" fill="#43a047" stroke="#2e7d32" stroke-width="1.6" stroke-linejoin="round"/>` },
  { id: 'ribbon', box: '58 108 64 64', name: 'Ленточка-бантик', slot: 'neck', cheap: true, svg: `<path d="M62 126Q90 140 118 126" stroke="#ec407a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 134q-14-12-16 0q2 12 16 0zM90 134q14-12 16 0q-2 12-16 0z" fill="#f48fb1" stroke="#ad1457" stroke-width="2.2" stroke-linejoin="round"/><path d="M88 136l-6 14M92 136l6 14" stroke="#ad1457" stroke-width="3.5" stroke-linecap="round"/><circle cx="90" cy="134" r="4" fill="#ec407a" stroke="#ad1457" stroke-width="1.8"/>` },
  { id: 'feather', box: '96 12 52 52', name: 'Пёрышко сойки', slot: 'head', cheap: true, svg: `<path d="M112 62Q108 34 128 16Q136 40 112 62Z" fill="#64b5f6" stroke="#1565c0" stroke-width="2.5" stroke-linejoin="round"/><path d="M112 62Q118 40 128 18" stroke="#1565c0" stroke-width="1.8" fill="none"/><path d="M116 46l8-2M118 38l8-3M114 54l7-1" stroke="#0d47a1" stroke-width="1.6"/>` },
  { id: 'leaf', wearOffsetY: 10, name: 'Листик-панамка', slot: 'head', svg: `<path d="M56 62Q84 18 130 38Q104 74 56 62Z" fill="#66bb6a" stroke="#2e7d32" stroke-width="3" stroke-linejoin="round"/><path d="M60 61Q96 46 127 39" stroke="#2e7d32" stroke-width="2.5" fill="none"/><path d="M84 54l-4-10M98 49l-2-11M110 45l1-9" stroke="#2e7d32" stroke-width="1.8" fill="none"/>` },
  { id: 'acorn', wearOffsetY: 6, name: 'Желудёвая шапочка', slot: 'head', svg: `<path d="M90 34v-10" stroke="#5d3a17" stroke-width="4.5" stroke-linecap="round"/><path d="M60 64Q60 32 90 32Q120 32 120 64Z" fill="#a8702f" stroke="#5d3a17" stroke-width="3" stroke-linejoin="round"/><path d="M68 50l10 10M78 40l18 18M92 35l20 20M66 58l8-8M76 58l18-18M92 58l18-18M108 56l8-8" stroke="#7a4b1e" stroke-width="1.6"/><rect x="56" y="58" width="68" height="9" rx="4.5" fill="#8a5a24" stroke="#5d3a17" stroke-width="2.5"/>` },
  { id: 'mushroom', wearOffsetY: 13, name: 'Грибная шляпка', slot: 'head', svg: `<path d="M48 64Q50 22 90 20Q130 22 132 64Q90 54 48 64Z" fill="#e53935" stroke="#8e1b1b" stroke-width="3" stroke-linejoin="round"/><g fill="#fff"><circle cx="70" cy="42" r="6"/><circle cx="92" cy="32" r="5"/><circle cx="112" cy="44" r="6.5"/><circle cx="88" cy="50" r="4"/><circle cx="60" cy="56" r="3.5"/><circle cx="122" cy="57" r="3"/></g>` },
  { id: 'beanie', wearOffsetY: 5, name: 'Шапка с помпоном', slot: 'head', svg: `<path d="M60 64Q60 28 90 28Q120 28 120 64Z" fill="#42a5f5" stroke="#1565c0" stroke-width="3" stroke-linejoin="round"/><path d="M64 46h52M62 54h56" stroke="#90caf9" stroke-width="4"/><rect x="55" y="56" width="70" height="12" rx="6" fill="#fff" stroke="#1565c0" stroke-width="2.5"/><circle cx="90" cy="24" r="9" fill="#fff" stroke="#1565c0" stroke-width="2.5"/>` },
  { id: 'wreath', wearOffsetY: 20, name: 'Венок из ромашек', slot: 'head', svg: wreath() },
  { id: 'daisy', name: 'Ромашка за ушком', slot: 'head', svg: `<path d="M118 74q8-6 10-16" stroke="#4caf50" stroke-width="3" fill="none" stroke-linecap="round"/>${daisy(128, 54, 9)}` },
  { id: 'glasses', name: 'Круглые очки', slot: 'face', svg: `<g fill="rgba(200,230,255,.3)" stroke="#3b2a1f" stroke-width="3"><circle cx="76" cy="90" r="11"/><circle cx="104" cy="90" r="11"/></g><path d="M87 89q3-3 6 0M65 87l-9-3M115 87l9-3" stroke="#3b2a1f" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  { id: 'bowtie', name: 'Галстук-бабочка', slot: 'neck', svg: `<path d="M90 134L71 123V145ZM90 134L109 123V145Z" fill="#e53935" stroke="#8e1b1b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="90" cy="134" r="5.5" fill="#c62828" stroke="#8e1b1b" stroke-width="2"/>` },
  { id: 'scarf', name: 'Тёплый шарфик', slot: 'neck', svg: `<path d="M102 136l4 28 13-3-5-27z" fill="#ff7043" stroke="#bf360c" stroke-width="2.5" stroke-linejoin="round"/><path d="M106 152l11-2M107 158l11-2" stroke="#fff" stroke-width="2.5"/><path d="M56 124Q90 142 124 124L126 135Q90 154 54 135Z" fill="#ff7043" stroke="#bf360c" stroke-width="2.5" stroke-linejoin="round"/><path d="M68 131l3 8M82 134l1 9M98 134l-1 9M112 131l-3 8" stroke="#fff" stroke-width="2.5"/>` },
  { id: 'bell', name: 'Колокольчик на ленте', slot: 'neck', svg: `<path d="M64 126Q90 142 116 126" stroke="#43a047" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M81 149Q81 133 90 133Q99 133 99 149Z" fill="#ffc928" stroke="#b07d00" stroke-width="2.2" stroke-linejoin="round"/><rect x="79" y="147" width="22" height="4" rx="2" fill="#e0a800"/><circle cx="90" cy="153" r="3" fill="#b07d00"/><path d="M85 139q2-3 4-3" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>` },
  { id: 'beads', name: 'Бусы из ягод', slot: 'neck', svg: beads() },
  { id: 'crown', wearOffsetY: 7, name: 'Золотая корона', slot: 'head', rare: true, svg: `<path d="M60 64L55 28L75 46L90 20L105 46L125 28L120 64Z" fill="#ffc928" stroke="#b07d00" stroke-width="3" stroke-linejoin="round"/><rect x="58" y="56" width="64" height="10" rx="3" fill="#ffb300" stroke="#b07d00" stroke-width="2.5"/><circle cx="90" cy="20" r="4" fill="#e53935"/><circle cx="55" cy="28" r="3.5" fill="#1e88e5"/><circle cx="125" cy="28" r="3.5" fill="#1e88e5"/><path d="M90 52l4-5-4-5-4 5z" fill="#43a047"/><path d="M68 40l4 14" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>` },
  { id: 'party', wearOffsetY: 8, name: 'Праздничный колпачок', slot: 'head', rare: true, svg: `<path d="M70 64L94 10L114 64Z" fill="#ab47bc" stroke="#6a1b9a" stroke-width="3" stroke-linejoin="round"/><path d="M78 46l26 4M84 30l17 3M73 58l38 3" stroke="#ffd54f" stroke-width="4"/><circle cx="94" cy="10" r="6" fill="#ffd54f" stroke="#c49000" stroke-width="2"/>` },
  { id: 'hearts', name: 'Очки-сердечки', slot: 'face', rare: true, svg: `${heart(76, 90, '#ff4f8b')}${heart(104, 90, '#ff4f8b')}<path d="M88 88h4M62 86l-6-3M118 86l6-3" stroke="#7a0d33" stroke-width="3" stroke-linecap="round"/><path d="M69 85q2-3 5-3M97 85q2-3 5-3" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>` },
  { id: 'mask', name: 'Маска супер-ёжика', slot: 'face', rare: true, svg: `<path fill-rule="evenodd" d="M56 84Q90 72 124 84Q127 100 108 101Q98 101 90 95Q82 101 72 101Q53 100 56 84ZM76 82a8 8 0 1 0 0.1 0ZM104 82a8 8 0 1 0 0.1 0Z" fill="#7e57c2" stroke="#4527a0" stroke-width="2.5" stroke-linejoin="round"/><path d="M124 84l12-6-4 10 8 4-15 0" fill="#7e57c2" stroke="#4527a0" stroke-width="2" stroke-linejoin="round"/>` },
  { id: 'medal', name: 'Медаль отличника', slot: 'neck', rare: true, svg: `<path d="M74 122l12 22h8l12-22" fill="none" stroke="#1e88e5" stroke-width="7" stroke-linejoin="round"/><path d="M80 122l8 16M100 122l-8 16" stroke="#e53935" stroke-width="2.5"/><circle cx="90" cy="150" r="11" fill="#ffc928" stroke="#b07d00" stroke-width="2.5"/><path d="M90 143l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff3b0" stroke="#b07d00" stroke-width="1"/>` },
  BOOKWORM_OUTFIT,
  ...PREMIUM_GIFTS,
  ...TRAIL_TREASURES,
  ...NEW_YEAR_GIFTS,
];
export const giftById = id => GIFTS.find(g => g.id === id) || null;
// Цена в лавке: редкие не продаются (null)
export const giftPrice = g => !g || g.rare || g.chestOnly ? null : (g.price ?? (g.cheap ? CHEAP_PRICE : GIFT_PRICE));
const chestGifts = GIFTS.filter(g => !g.newYear && !g.shopOnly);

const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// Редкость скина. Считается из того, как его получают, поэтому новой вещи её обычно не нужно указывать;
// поле rarity у подарка — для исключений.
export const RARITIES = [
  { id: 'common', name: 'Обычный', many: 'Обычные' },
  { id: 'epic', name: 'Эпический', many: 'Эпические' },       // особые из лавки и из обычных сундуков Тропы
  { id: 'legendary', name: 'Легендарный', many: 'Легендарные' }, // из золотых сундуков
  { id: 'event', name: 'Ивентовый', many: 'Ивентовые' },      // только во время праздника
];
export const giftRarity = g => RARITIES.find(r => r.id === (g.rarity
  ?? (g.newYear ? 'event' : g.rare ? 'legendary' : g.premium || g.chestOnly ? 'epic' : 'common')));
export const rarityTag = g => { const r = giftRarity(g); return `<span class="rarity ${r.id}">${r.name}</span>`; };
// Сколько скинов каждой редкости собрано: [{ id, many, have, total }]
export function rarityProgress(owned = {}, now = Date.now()) {
  const all = giftCollection(owned, now);
  return RARITIES.map(r => {
    const list = all.filter(g => giftRarity(g) === r);
    return { ...r, have: list.filter(g => owned[g.id]).length, total: list.length };
  }).filter(r => r.total);
}

// Какой подарок лежит в сундуке: ещё не полученный, для золотого — сначала редкие, для обычного — обычные.
// seed (id сундука) делает выбор стабильным. Все подарки собраны — null.
export function pickGift(owned = {}, seed = '', gold = false) {
  const left = chestGifts.filter(g => !owned[g.id] && (gold || !g.rare || !g.chestOnly));
  if (!left.length) return null;
  const pref = left.filter(g => !!g.rare === gold);
  const tier = pref.length ? pref : left;
  const exclusive = tier.filter(g => g.chestOnly);
  const pool = exclusive.length ? exclusive : tier;
  return pool[hash(seed) % pool.length];
}

// Подарок отдельно, как значок коллекции (маленьким подарочкам — своя рамка box, чтобы значок был крупным)
const BOX = { head: '40 2 100 100', face: '46 50 88 88', neck: '42 96 96 96', body: '0 0 180 180' };
let nextPaintId = 0;
export function scopeGiftPaint(svg) {
  // У каждого маскота и значка свои SVG-id, даже если на странице несколько копий наряда.
  return svg.includes('winter-paint-') ? svg.replaceAll('winter-paint-', `kirpi-paint-${++nextPaintId}-`) : svg;
}

export function giftIcon(id, size = 56, cls = '') {
  const g = giftById(id);
  if (!g) return '';
  return `<svg class="gift-ic ${cls}" width="${size}" height="${size}" viewBox="${g.box || BOX[g.slot]}" aria-hidden="true">${scopeGiftPaint(g.svg)}</svg>`;
}
// Что надето: список id (s.kirpiWear). Раньше Кирпи носил одну вещь и там лежала строка — её тоже понимаем.
export const wornIds = worn => (Array.isArray(worn) ? worn : [worn]).filter(giftById);
const clash = (a, b) => a.slot === b.slot || !!a.covers?.includes(b.slot) || !!b.covers?.includes(a.slot);
// Надеть вещь к остальным: то, что ей мешает (то же место или закрыто нарядом), снимается
export const putOn = (worn, id) => {
  const gift = giftById(id);
  return gift ? [...wornIds(worn).filter(x => !clash(giftById(x), gift)), id] : wornIds(worn);
};
// Кнопка «Надеть / Снять»: новый список и что пришлось снять ради новой вещи
export function toggleWear(worn, id) {
  const before = wornIds(worn), on = !before.includes(id);
  const next = on ? putOn(before, id) : before.filter(x => x !== id);
  return { worn: next, on, removed: on ? before.filter(x => !next.includes(x)) : [] };
}
export const removedText = ids => ids.length ? ` Пришлось снять: ${ids.map(id => `«${giftById(id).name}»`).join(', ')}.` : '';

// Рисунок всего надетого поверх маскота (пусто, если ничего не надето): наряд снизу, шапка сверху.
// Принимает и один id, и список.
const LAYERS = ['body', 'neck', 'face', 'head'];
export const wearSvg = worn => wornIds(worn).map(giftById)
  .sort((a, b) => LAYERS.indexOf(a.slot) - LAYERS.indexOf(b.slot)).map(wearLayer).join('');
function wearLayer(gift) {
  const costume = gift.slot === 'body' ? ` data-costume="${gift.id}"` : '';
  // Посадку поправляем только на Кирпи: значок подарка использует собственную рамку.
  const offset = gift.wearOffsetY ? ` transform="translate(0 ${gift.wearOffsetY})"` : '';
  return `<g class="wear"${costume}${offset}>${gift.svg}</g>`;
}

// Покупка из лавки или карточки на главной. Проверяем время заново при клике.
export function purchaseGift(s, id, now = Date.now()) {
  const g = giftById(id), price = giftPrice(g);
  if (price === null || (g.newYear && !newYearOpen(now))) return 'unavailable';
  if (s.gifts?.[id]) return 'owned';
  const coins = Number(s.coins);
  if (!Number.isFinite(coins) || coins < price) return 'funds';

  s.coins = coins - price;
  (s.gifts ||= {})[id] = now;
  s.kirpiWear = putOn(s.kirpiWear, id);
  delete s.giftOfferSkip;
  return 'bought';
}

export function giftCollection(owned = {}, now = Date.now()) {
  return GIFTS.filter(g => !g.newYear || owned[g.id] || newYearOpen(now));
}

// Предложение купить подарочек: монеток накопилось на подарок (от CHEAP_PRICE), и есть что купить.
// Если ученик отказался («Потом»), предложение вернётся, когда монеток станет ещё на CHEAP_PRICE больше,
// чем было при отказе (s.giftOfferSkip). Предлагает самый дорогой подарок, на который хватает монеток
// (редкие не продаются); выбор стабилен, пока не изменились монетки и коллекция. Нечего предложить — null.
export function giftOffer(s = {}) {
  const coins = s.coins || 0, owned = s.gifts || {};
  if (coins < CHEAP_PRICE) return null;
  if (s.giftOfferSkip != null && coins < s.giftOfferSkip + CHEAP_PRICE) return null;
  const can = GIFTS.filter(g => !owned[g.id] && !g.newYear && giftPrice(g) !== null && giftPrice(g) <= coins);
  if (!can.length) return null;
  const top = Math.max(...can.map(giftPrice)), pool = can.filter(g => giftPrice(g) === top);
  return pool[hash(Object.keys(owned).length + ':' + coins) % pool.length];
}

// Новогодняя коллекция — всегда отдельно: и то, что продаётся, и уже купленное (после праздника — только купленное).
// Лавка Кирпи: полки «можно купить сейчас» (дешёвые первыми), «копим», «мои», «редкие» (только из золотых сундуков)
export function shopShelves(s = {}, now = Date.now()) {
  const coins = s.coins || 0, owned = s.gifts || {};
  const forSale = GIFTS.filter(g => !owned[g.id] && !g.newYear && giftPrice(g) !== null).sort((a, b) => giftPrice(a) - giftPrice(b));
  return {
    coins,
    newYearOpen: newYearOpen(now),
    newYear: NEW_YEAR_GIFTS.filter(g => owned[g.id] || newYearOpen(now)),
    premium: forSale.filter(g => g.premium),
    now: forSale.filter(g => !g.premium && giftPrice(g) <= coins),
    later: forSale.filter(g => !g.premium && giftPrice(g) > coins),
    mine: GIFTS.filter(g => owned[g.id] && !g.newYear),
    chest: TRAIL_TREASURES.filter(g => !g.rare && !owned[g.id]),
    rare: GIFTS.filter(g => g.rare && !owned[g.id])
  };
}
