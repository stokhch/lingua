import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, giftPrice, shopShelves } from '../public/js/gifts.js';

test('Лавка: подарки разложены по полкам — купить сейчас, копим, мои, редкие', () => {
  const sh = shopShelves({ coins: 12, gifts: { leaf: 1 } });
  assert.ok(sh.now.length >= 3 && sh.now.every(g => giftPrice(g) <= 12));
  assert.ok(sh.later.every(g => giftPrice(g) > 12));
  assert.deepEqual(sh.mine.map(g => g.id), ['leaf']);
  assert.ok(sh.rare.every(g => g.rare));
  const all = [...sh.now, ...sh.later, ...sh.mine, ...sh.rare].map(g => g.id).sort();
  assert.deepEqual(all, GIFTS.map(g => g.id).sort(), 'каждый подарок ровно на одной полке');
  assert.equal(shopShelves({ coins: 0 }).now.length, 0);
});
