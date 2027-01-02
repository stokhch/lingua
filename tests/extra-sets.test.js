import test from 'node:test';
import assert from 'node:assert/strict';
import { DICT, SETS, SET_INFO, lookup } from '../public/js/data/dictionary.js';
import { EXTRA_RAW } from '../public/js/data/en/extra-sets.js';

const ids = Object.keys(EXTRA_RAW);

test('Новые английские наборы: ни одного слова из других наборов, даже в другой форме', () => {
  const taken = new Map();
  for (const [id, words] of Object.entries(SETS)) if (!ids.includes(id)) for (const w of words) taken.set(w.toLowerCase(), id);
  const seen = new Map();
  for (const id of ids) for (const w of SETS[id]) {
    for (const form of [w, `${w}s`, `${w}es`, lookup(w).word]) assert.ok(!taken.has(form), `${id}: ${w} уже есть в наборе ${taken.get(form)}`);
    assert.ok(!seen.has(w), `${w}: и в ${seen.get(w)}, и в ${id}`);
    seen.set(w, id);
  }
  assert.ok(seen.size >= 600, String(seen.size));
});

test('Новые английские наборы: уровень, описание и перевод из самого набора', () => {
  for (const id of ids) {
    const info = SET_INFO[id];
    assert.ok(info?.title && info.desc && ['A2', 'B1', 'B2'].includes(info.level), id);
    assert.ok(SETS[id].length >= 40, id);
    for (const line of EXTRA_RAW[id].split('\n')) {
      const [w, t] = line.split('|');
      assert.equal(w, w.toLowerCase());
      assert.equal(DICT.get(w), t, w);
    }
  }
});
