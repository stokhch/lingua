// Тренировка «Кирпичики»: слоги-кубики, лишние кубики и модели
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, MAX_LETTERS, MIN_LETTERS, brickSvg, decoyBricks, builtModels, modelBricks, stepRange, wordBricks } from '../public/js/brick-build.js';
import { canPracticeWord, countPracticeAnswer, mergeWordProgress } from '../public/js/word-practice.js';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;
const { LANGS } = await import('../public/js/lang.js');
const split = (w, lang) => wordBricks(w, lang).map(b => b.text).join('|');

test('слово делится на слоги, сочетания букв не рвутся', () => {
  assert.equal(split('yolculuk', 'tr'), 'yol|cu|luk');
  assert.equal(split('къарнаш', 'krc'), 'къар|наш');
  assert.equal(split('джангы', 'krc'), 'джа|нгы');
  assert.equal(split('ταξίδι', 'el'), 'τα|ξί|δι');
  assert.deepEqual(wordBricks('ice cream', 'en'), [{ text: 'ice', gap: ' ' }, { text: 'cream', gap: '' }]);
});

test('кубики любого слова словарей складываются обратно в слово, их от двух до пяти, лишние не подходят', () => {
  for (const lang of Object.values(LANGS)) {
    const words = [...lang.DICT.keys()].map(lang.coForm || (x => x));
    for (const word of words) {
      const bricks = wordBricks(word, lang.id);
      assert.equal(bricks.map(b => b.text + b.gap).join(''), word.trim(), `${lang.id}: ${word}`);
      const letters = word.replace(/[^\p{L}]/gu, '').length;
      if (letters < MIN_LETTERS || letters > MAX_LETTERS) continue;
      assert.ok(bricks.length >= 2 && bricks.length <= Math.max(5, word.split(/[\s-]+/).length), `${lang.id}: ${word}`);
    }
    for (const word of words.slice(0, 40)) {
      const extra = decoyBricks(word, words.slice(40, 140), lang.id, 3);
      assert.equal(extra.length, 3);
      for (const text of extra) assert.ok(!word.includes(text), `${word}: ${text}`);
    }
  }
});

test('модели: детали не висят в воздухе, шаги собирают модель целиком', () => {
  assert.equal(new Set(MODELS.map(m => m.id)).size, MODELS.length);
  const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
  for (const model of MODELS) {
    const sizes = new Set(model.layers.map(l => `${l.split('/').length}:${[...new Set(l.split('/').map(r => r.length))]}`));
    assert.equal(sizes.size, 1, `${model.id}: слои одного размера`);
    const bricks = modelBricks(model);
    for (const b of bricks) assert.ok(!b.z || bricks.some(o => Math.abs(o.z - b.z) === 1 && over(o, b)), `${model.id}: ${JSON.stringify(b)}`);
    for (const steps of [1, 4, 10, 13]) {
      const ranges = Array.from({ length: steps }, (_, i) => stepRange(bricks.length, steps, i));
      assert.equal(ranges[0][0], 0);
      assert.equal(ranges.at(-1)[1], bricks.length);
      ranges.forEach(([from, to], i) => { assert.ok(to > from); if (i) assert.equal(from, ranges[i - 1][1]); });
    }
    const svg = brickSvg(model, { built: 5, next: 8 });
    assert.equal(svg.match(/class="bk on"/g).length, 5);
    assert.equal(svg.match(/class="bk next"/g).length, 3);
    assert.ok(!/NaN|undefined/.test(svg), model.id);
  }
});

test('полка: выбранные модели и собранные раньше по очереди', () => {
  assert.deepEqual([...builtModels({})], []);
  assert.deepEqual([...builtModels({ bricks: 2 })], ['tree', 'house']);
  assert.deepEqual([...builtModels({ bricks: 2, 'bricks:castle': 2 })], ['castle']);
  assert.deepEqual([...builtModels({ bricks: 3, 'bricks:castle': 1, 'bricks:tree': 1 })], ['tree', 'castle']);
});

test('«Кирпичики» дают зачёт слову и переживают слияние с сервером', () => {
  const word = { w: 'apple', t: 'яблоко', trained: {} }, now = Date.now();
  assert.ok(canPracticeWord(word, 'bricks', 'bricks'));
  assert.ok(countPracticeAnswer(word, 'bricks', 'bricks', now));
  const merged = mergeWordProgress({ w: 'apple', t: 'яблоко', trained: {} }, word);
  assert.equal(merged.masteryPractice.modes.bricks.length, 1);
});
