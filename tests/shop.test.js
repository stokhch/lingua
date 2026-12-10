import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, giftCollection, giftPrice, purchaseGift, shopShelves, wearSvg } from '../public/js/gifts.js';

const start = Date.parse('2026-12-01T00:00:00+03:00');
const end = Date.parse('2027-01-02T00:00:00+03:00');

test('Лавка: подарки разложены по полкам — купить сейчас, копим, мои, редкие', () => {
  const sh = shopShelves({ coins: 12, gifts: { leaf: 1 } }, start);
  assert.ok(sh.now.length >= 3 && sh.now.every(g => giftPrice(g) <= 12));
  assert.ok(sh.later.every(g => giftPrice(g) > 12));
  assert.deepEqual(sh.mine.map(g => g.id), ['leaf']);
  assert.ok(sh.rare.every(g => g.rare));
  const all = [...sh.now, ...sh.later, ...sh.mine, ...sh.rare, ...sh.newYear].map(g => g.id).sort();
  assert.deepEqual(all, GIFTS.map(g => g.id).sort(), 'каждый подарок ровно на одной полке');
  assert.equal(shopShelves({ coins: 0 }).now.length, 0);
});

test('«Новый год»: цены и даты отдельной полки лавки', () => {
  assert.deepEqual(shopShelves({}, start).newYear.map(g => [g.id, giftPrice(g)]), [
    ['santa-hat', 50], ['snow-maiden', 60], ['holiday-elf', 70], ['holiday-tree', 100],
  ]);
  assert.equal(shopShelves({}, start - 1).newYear.length, 0);
  assert.equal(shopShelves({}, end - 1).newYear.length, 4);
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
  assert.deepEqual(state, { coins: 100, kirpiWear: 'holiday-tree', gifts: { 'holiday-tree': end - 1 } });

  const restored = JSON.parse(JSON.stringify(state));
  const shelves = shopShelves(restored, end);
  assert.deepEqual(shelves.newYear, []);
  assert.deepEqual(shelves.mine.map(g => g.id), ['holiday-tree']);
  assert.ok(wearSvg(restored.kirpiWear));
  assert.deepEqual(giftCollection(restored.gifts, end).filter(g => g.newYear).map(g => g.id), ['holiday-tree']);
});
