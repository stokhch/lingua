import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, pickGift, giftIcon, wearSvg, giftById, putOn, toggleWear, wornIds, purchaseGift, giftRarity, rarityProgress } from '../public/js/gifts.js';
import { mascot } from '../public/js/ui.js';

test('Подарки Кирпи: id уникальны, есть обычные и редкие, у каждого место на ёжике', () => {
  const ids = GIFTS.map(g => g.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(GIFTS.filter(g => g.rare).length >= 3);
  assert.ok(GIFTS.filter(g => !g.rare).length >= 8);
  for (const g of GIFTS) {
    assert.ok(['head', 'face', 'neck', 'body'].includes(g.slot), g.id);
    assert.ok(giftIcon(g.id).startsWith('<svg'), g.id);
    assert.ok(wearSvg(g.id).includes('class="wear"'));
    assert.equal(wearSvg(g.id).includes('data-costume'), g.slot === 'body', g.id);
    assert.doesNotMatch(g.svg, /NaN|undefined/, g.id);
  }
  assert.equal(wearSvg(null), '');
  assert.equal(giftById('nope'), null);
});

test('Градиенты наряда работают в нескольких изображениях Кирпи на одной странице', () => {
  const outfit = wearSvg('holiday-tree');
  const images = [giftIcon('holiday-tree'), mascot('happy', 108, { outfit }), mascot('calm', 92, { outfit })];
  const ids = [];
  for (const svg of images) {
    const localIds = Array.from(svg.matchAll(/<linearGradient id="([^"]+)"/g), match => match[1]);
    const fills = Array.from(svg.matchAll(/fill="url\(#([^"]+)\)"/g), match => match[1]);
    assert.ok(localIds.length > 0);
    assert.ok(fills.length > 0 && fills.every(id => localIds.includes(id)));
    ids.push(...localIds);
  }
  assert.equal(new Set(ids).size, ids.length);
});

test('Градиенты вещей, которые носят вместе, не перебивают друг друга', () => {
  const ids = Array.from(wearSvg(['santa-hat', 'santa-coat', 'north-star-brooch']).matchAll(/Gradient id="([^"]+)"/g), match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test('В сундуке лежит ещё не полученный подарок; в золотом — редкий; выбор стабилен', () => {
  const a = pickGift({}, 'c:en:A1:w:core.0', false);
  assert.equal(a.rare, undefined);
  assert.equal(pickGift({}, 'c:en:A1:w:core.0', false).id, a.id);
  assert.ok(pickGift({}, 'c:en:A1:w:core.3', true).rare);
  const owned = Object.fromEntries(GIFTS.filter(g => !g.rare).map(g => [g.id, 1]));
  assert.ok(pickGift(owned, 'x', false).rare, 'обычные кончились — даём редкий');
  const chestOwned = Object.fromEntries(GIFTS.filter(g => !g.newYear && !g.shopOnly).map(g => [g.id, 1]));
  assert.equal(pickGift(chestOwned, 'x', true), null, 'наряды из лавки не выпадают из сундуков');
  const all = Object.fromEntries(GIFTS.map(g => [g.id, 1]));
  assert.equal(pickGift(all, 'x', true), null);
});

test('Подарочки за 10 монеток: есть недорогие, цена у редких — нет', async () => {
  const { giftPrice, CHEAP_PRICE, GIFT_PRICE } = await import('../public/js/gifts.js');
  assert.equal(CHEAP_PRICE, 10);
  assert.ok(GIFTS.filter(g => g.cheap && !g.rare).length >= 3);
  for (const g of GIFTS) assert.equal(giftPrice(g), g.rare || g.chestOnly ? null : g.price ?? (g.cheap ? CHEAP_PRICE : GIFT_PRICE), g.id);
});

test('С 10 монетками Кирпи предлагает подарочек; «Потом» откладывает до следующих 10', async () => {
  const { giftOffer, giftPrice } = await import('../public/js/gifts.js');
  assert.equal(giftOffer({ coins: 9, gifts: {} }), null);
  const g = giftOffer({ coins: 10, gifts: {} });
  assert.ok(g && g.cheap && giftPrice(g) <= 10);
  assert.equal(giftOffer({ coins: 10, gifts: {} }).id, g.id, 'стабильно');
  const big = giftOffer({ coins: 35, gifts: {} });
  assert.equal(giftPrice(big), 30, 'хватает на обычный — предлагаем его');
  assert.equal(giftOffer({ coins: 15, gifts: {}, giftOfferSkip: 10 }), null);
  assert.ok(giftOffer({ coins: 20, gifts: {}, giftOfferSkip: 10 }));
  const cheapAll = Object.fromEntries(GIFTS.filter(x => x.cheap).map(x => [x.id, 1]));
  assert.equal(giftOffer({ coins: 12, gifts: cheapAll }), null, 'дешёвые собраны, на обычный не хватает');
  const all = Object.fromEntries(GIFTS.map(x => [x.id, 1]));
  assert.equal(giftOffer({ coins: 500, gifts: all }), null);
  const regular = Object.fromEntries(GIFTS.filter(g => !g.newYear).map(g => [g.id, 1]));
  assert.equal(giftOffer({ coins: 500, gifts: regular }), null, 'новогодние наряды показываем на отдельной полке');
});

test('Кирпи носит вещи с разных мест вместе, а мешающие снимаются', () => {
  const dress = (...ids) => ids.reduce(putOn, null);
  assert.deepEqual(dress('beanie', 'glasses', 'scarf', 'aurora-mantle'), ['beanie', 'glasses', 'scarf', 'aurora-mantle']);
  assert.deepEqual(dress('beanie', 'glasses', 'crown'), ['glasses', 'crown'], 'одна вещь на голове');
  assert.deepEqual(dress('santa-hat', 'glasses', 'medal', 'santa-coat'), ['santa-hat', 'glasses', 'medal', 'santa-coat'], 'пиджак Санты носят с его шапкой');
  // наряд снимает то, что закрывает, и наоборот
  assert.deepEqual(dress('beanie', 'glasses', 'scarf', 'holiday-tree'), ['glasses', 'holiday-tree']);
  assert.deepEqual(dress('snow-maiden', 'beads', 'crown'), ['beads', 'crown']);
  assert.deepEqual(dress('kirpi-bookworm', 'bowtie', 'hearts'), ['bowtie', 'hearts']);
  assert.deepEqual(toggleWear(['beanie', 'scarf'], 'holiday-elf'), { worn: ['holiday-elf'], on: true, removed: ['beanie', 'scarf'] });
  assert.deepEqual(toggleWear(['beanie', 'scarf'], 'beanie'), { worn: ['scarf'], on: false, removed: [] });
});

test('Старая запись с одной вещью остаётся надетой и дополняется', () => {
  assert.deepEqual(wornIds('crown'), ['crown']);
  assert.deepEqual(wornIds(null), []);
  assert.deepEqual(wornIds(['nope', 'crown']), ['crown']);
  assert.equal(wearSvg('crown'), wearSvg(['crown']));
  const s = { coins: 30, kirpiWear: 'crown', gifts: { crown: 1 } };
  assert.equal(purchaseGift(s, 'scarf'), 'bought');
  assert.deepEqual(s.kirpiWear, ['crown', 'scarf']);
});

test('Наряд рисуется под украшениями, шапка — поверх всего', () => {
  const layers = ['aurora-mantle', 'scarf', 'glasses', 'beanie'];
  assert.equal(wearSvg([...layers].reverse()), layers.map(id => wearSvg(id)).join(''));
});

test('Редкость скина следует из того, как его получают', () => {
  for (const g of GIFTS) {
    const rarity = giftRarity(g)?.id;
    assert.ok(rarity, g.id);
    if (g.newYear) assert.equal(rarity, 'event', g.id);
    else if (g.rare) assert.equal(rarity, 'legendary', g.id);
  }
  const of = id => giftRarity(giftById(id)).id;
  assert.deepEqual(['clover', 'beanie', 'kirpi-bookworm'].map(of), ['common', 'common', 'common']);
  assert.deepEqual(['trail-moon-clip', 'north-star-brooch', 'stargazer-hat'].map(of), ['epic', 'epic', 'epic']);
  assert.deepEqual(['crown', 'trail-stained-glass', 'aurora-mantle'].map(of), ['legendary', 'legendary', 'legendary']);
  assert.equal(of('santa-hat'), 'event');
});

test('Счёт по редкостям: собранные и все; после праздника ивентовые видны только у владельца', () => {
  const during = Date.parse('2026-12-25T00:00:00+03:00'), after = Date.parse('2027-02-01T00:00:00+03:00');
  const have = list => Object.fromEntries(list.map(r => [r.id, r.have]));
  const owned = { clover: 1, crown: 1, 'santa-hat': 1 };
  assert.deepEqual(have(rarityProgress(owned, during)), { common: 1, epic: 0, legendary: 1, event: 1 });
  assert.equal(rarityProgress(owned, during).reduce((n, r) => n + r.total, 0), GIFTS.length);
  assert.equal(rarityProgress(owned, after).find(r => r.id === 'event').total, 1);
  assert.equal(rarityProgress({}, after).some(r => r.id === 'event'), false);
});
