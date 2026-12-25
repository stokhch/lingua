import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, giftCollection, giftOffer, giftPrice, pickGift, purchaseGift, shopShelves, wearSvg } from '../public/js/gifts.js';

const start = Date.parse('2026-12-01T00:00:00+03:00');
const end = Date.parse('2027-01-02T00:00:00+03:00');

test('Лавка: подарки разложены по полкам — купить сейчас, копим, мои, редкие', () => {
  const sh = shopShelves({ coins: 12, gifts: { leaf: 1 } }, start);
  assert.ok(sh.now.length >= 3 && sh.now.every(g => giftPrice(g) <= 12));
  assert.ok(sh.later.every(g => giftPrice(g) > 12));
  assert.deepEqual(sh.mine.map(g => g.id), ['leaf']);
  assert.ok(sh.rare.every(g => g.rare));
  const all = [...sh.now, ...sh.later, ...sh.mine, ...sh.chest, ...sh.rare, ...sh.newYear, ...sh.premium].map(g => g.id).sort();
  assert.deepEqual(all, GIFTS.map(g => g.id).sort(), 'каждый подарок ровно на одной полке');
  assert.equal(shopShelves({ coins: 0 }).now.length, 0);
});

test('Особые подарки продаются круглый год на отдельной полке и не выпадают из сундуков', () => {
  const shelves = shopShelves({}, end);
  assert.deepEqual(shelves.premium.map(g => [g.id, giftPrice(g)]), [
    ['north-star-brooch', 150], ['stargazer-hat', 250], ['aurora-mantle', 350],
  ]);
  const otherGifts = Object.fromEntries(GIFTS.filter(g => !g.premium).map(g => [g.id, 1]));
  assert.equal(pickGift(otherGifts, 'premium', false), null);
  assert.equal(pickGift(otherGifts, 'premium', true), null);

  const id = 'aurora-mantle';
  const state = { coins: 349 };
  assert.equal(purchaseGift(state, id, end), 'funds');
  assert.deepEqual(state, { coins: 349 });
  state.coins = 350;
  assert.equal(purchaseGift(state, id, end), 'bought');
  assert.equal(purchaseGift(state, id, end), 'owned');
  assert.deepEqual(state, { coins: 0, kirpiWear: [id], gifts: { [id]: end } });
  const restored = shopShelves(JSON.parse(JSON.stringify(state)), end);
  assert.equal(restored.premium.some(g => g.id === id), false);
  assert.deepEqual(restored.mine.map(g => g.id), [id]);
});

test('Шесть подарков Тропы выдаются сундуками и не предлагаются за монеты', () => {
  const treasures = GIFTS.filter(g => g.chestOnly);
  assert.equal(treasures.length, 6);
  assert.equal(treasures.filter(g => g.rare).length, 2);
  const allOthers = Object.fromEntries(GIFTS.filter(g => !g.chestOnly).map(g => [g.id, 1]));
  const owned = { ...allOthers };
  for (let i = 0; i < 4; i++) {
    const gift = pickGift(owned, `regular-${i}`);
    assert.ok(gift.chestOnly && !gift.rare);
    owned[gift.id] = 1;
  }
  assert.equal(pickGift(owned, 'regular'), null);
  for (let i = 0; i < 2; i++) {
    const gift = pickGift(owned, `gold-${i}`, true);
    assert.ok(gift.chestOnly && gift.rare);
    owned[gift.id] = 1;
  }
  assert.equal(pickGift(owned, 'gold', true), null);
  const state = { coins: 999, gifts: allOthers };
  assert.equal(giftOffer(state), null);
  for (const gift of treasures) {
    assert.equal(giftPrice(gift), null);
    assert.equal(purchaseGift(state, gift.id), 'unavailable');
    assert.equal(state.coins, 999);
    assert.ok(wearSvg(gift.id));
  }
});

test('«Новый год»: цены и даты отдельной полки лавки', () => {
  assert.deepEqual(shopShelves({}, start).newYear.map(g => [g.id, giftPrice(g)]), [
    ['santa-hat', 50], ['santa-coat', 60], ['snow-maiden', 60], ['holiday-elf', 70], ['holiday-tree', 100],
  ]);
  assert.equal(shopShelves({}, start - 1).newYear.length, 0);
  assert.equal(shopShelves({}, end - 1).newYear.length, 5);
  assert.equal(shopShelves({}, end).newYear.length, 0);
  assert.equal(shopShelves({}, Date.parse('2026-12-10T12:00:00+03:00')).later.some(g => g.id === 'kirpi-bookworm'), true);
});

test('Новогодняя покупка списывает монеты один раз, а купленный наряд доступен после события', () => {
  const state = { coins: 99 };
  assert.equal(purchaseGift(state, 'holiday-tree', start), 'funds');
  assert.deepEqual(state, { coins: 99 });
  state.coins = 200;
  assert.equal(purchaseGift(state, 'holiday-tree', start - 1), 'unavailable');
  assert.equal(purchaseGift(state, 'holiday-tree', end - 1), 'bought');
  assert.equal(purchaseGift(state, 'holiday-tree', end - 1), 'owned');
  assert.equal(purchaseGift(state, 'santa-hat', end), 'unavailable', 'открытая до конца акции лавка не может продать после окончания');
  assert.deepEqual(state, { coins: 100, kirpiWear: ['holiday-tree'], gifts: { 'holiday-tree': end - 1 } });

  const restored = JSON.parse(JSON.stringify(state));
  const shelves = shopShelves(restored, end);
  assert.deepEqual(shelves.newYear.map(g => g.id), ['holiday-tree'], 'купленное остаётся в новогоднем разделе');
  assert.deepEqual(shelves.mine, [], 'и не смешивается с остальными подарками');
  assert.equal(shopShelves(restored, end - 1).newYear.length, 5, 'в праздник видны и купленные, и остальные');
  assert.ok(wearSvg(restored.kirpiWear));
  assert.deepEqual(giftCollection(restored.gifts, end).filter(g => g.newYear).map(g => g.id), ['holiday-tree']);
});
