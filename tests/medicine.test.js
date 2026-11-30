import test from 'node:test';
import assert from 'node:assert/strict';
import { setLevel } from '../public/js/trail.js';

// Второй, продвинутый медицинский набор в каждом языке: на своей тропе и без повторов прежних медицинских слов
const LANGS = {
  en: ['../public/js/data/dictionary.js', 'advMedicine', 'B2', ['body', 'health']],
  de: ['../public/js/data/de/dictionary.js', 'advMedizinDe', 'B2', ['body', 'health', 'notfallDe', 'advHealthDe']],
  el: ['../public/js/data/el/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  tr: ['../public/js/data/tr/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  ar: ['../public/js/data/ar/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  krc: ['../public/js/data/krc/dictionary.js', 'medicine2', 'B1', ['body', 'body2', 'body3']]
};

for (const [id, [file, set, level, older]] of Object.entries(LANGS)) {
  test(`Медицина, продвинутый набор: ${id}`, async () => {
    const lang = await import(file);
    assert.ok(lang.SET_INFO[set], set);
    assert.equal(setLevel(lang, set), level);
    assert.ok(lang.SETS[set].length >= (id === 'krc' ? 30 : 45), `${set}: ${lang.SETS[set].length}`);
    for (const o of older) {
      assert.ok(lang.SETS[o]?.length, `${id}: нет набора ${o}`);
      const dup = lang.SETS[set].filter(w => lang.SETS[o].includes(w));
      assert.deepEqual(dup, [], `${id}: ${set} повторяет ${o}`);
    }
    // и вообще не повторяет слова других наборов
    const other = new Set(Object.entries(lang.SETS).filter(([s]) => s !== set).flatMap(([, ws]) => ws));
    assert.deepEqual(lang.SETS[set].filter(w => other.has(w)), []);
  });
}
