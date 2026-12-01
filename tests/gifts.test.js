import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, pickGift, giftIcon, wearSvg, giftById } from '../public/js/gifts.js';

test('Подарки Кирпи: id уникальны, есть обычные и редкие, у каждого место на ёжике', () => {
  const ids = GIFTS.map(g => g.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(GIFTS.filter(g => g.rare).length >= 3);
  assert.ok(GIFTS.filter(g => !g.rare).length >= 8);
  for (const g of GIFTS) {
    assert.ok(['head', 'face', 'neck'].includes(g.slot), g.id);
    assert.ok(giftIcon(g.id).startsWith('<svg'), g.id);
    assert.ok(wearSvg(g.id).includes('class="wear"'));
    assert.doesNotMatch(g.svg, /NaN|undefined/, g.id);
  }
  assert.equal(wearSvg(null), '');
  assert.equal(giftById('nope'), null);
});

test('В сундуке лежит ещё не полученный подарок; в золотом — редкий; выбор стабилен', () => {
  const a = pickGift({}, 'c:en:A1:w:core.0', false);
  assert.equal(a.rare, undefined);
  assert.equal(pickGift({}, 'c:en:A1:w:core.0', false).id, a.id);
  assert.ok(pickGift({}, 'c:en:A1:w:core.3', true).rare);
  const owned = Object.fromEntries(GIFTS.filter(g => !g.rare).map(g => [g.id, 1]));
  assert.ok(pickGift(owned, 'x', false).rare, 'обычные кончились — даём редкий');
  const all = Object.fromEntries(GIFTS.map(g => [g.id, 1]));
  assert.equal(pickGift(all, 'x', true), null);
});
