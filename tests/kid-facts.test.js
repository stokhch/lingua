import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { LANGS } = await import('../public/js/lang.js');
const { indexCorpus, spansIn } = await import('../public/js/ctx-pick.js');
const { FACT_LANGS, factsFile, factsFor, loadFacts, nextFact } = await import('../public/js/kid-facts.js');

const read = file => JSON.parse(fs.readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8'));
const serve = calls => async url => { calls.push(url); return { ok: true, json: async () => read(url) }; };
const en = LANGS.en;

test('Факты: короткое предложение с каждым указанным словом и русский перевод', () => {
  for (const id of FACT_LANGS) {
    const lang = LANGS[id], idx = indexCorpus([], lang), seen = new Set();
    for (const [sentence, translation, words, ...rest] of read(factsFile(id))) {
      assert.equal(rest.length, 0, sentence);
      assert.ok(!seen.has(sentence), `повтор: ${sentence}`);
      seen.add(sentence);
      assert.match(sentence, /^["A-Z].*[.!?]$/, sentence);
      assert.match(translation, /[а-яё].*[.!?]$/i, sentence);
      assert.ok([...sentence.matchAll(idx.re)].length <= 14, `длинно: ${sentence}`);
      assert.ok(words.length, sentence);
      for (const w of words) {
        assert.ok(lang.DICT.has(w), `${w} нет в словаре`);
        assert.ok(spansIn(sentence, w, idx, lang).length, `${w}: ${sentence}`);
      }
    }
  }
});

test('Факты: только начальные уровни английского', () => {
  for (const level of [null, undefined, 'A0', 'A1', 'A2']) assert.ok(factsFor(en, level), String(level));
  for (const level of ['B1', 'B2', 'C1']) assert.ok(!factsFor(en, level), level);
  assert.ok(!factsFor(LANGS.tr, 'A1'));
});

test('Факты: скачиваются один раз и только начинающим; при новой ошибке — другой факт', async () => {
  const calls = [], get = serve(calls), cat = { w: 'cat' };
  await loadFacts(en, 'B1', get);
  await loadFacts(LANGS.de, 'A1', get);
  assert.deepEqual(calls, []);
  await loadFacts(en, 'A1', async () => { throw new Error('нет сети'); });
  assert.equal(nextFact(cat, en, 'A1'), null, 'без связи — обычные примеры');

  await Promise.all([loadFacts(en, 'A1', get), loadFacts(en, 'A1', get)]);
  await loadFacts(en, null, get);
  assert.deepEqual(calls, ['js/data/facts/en.json']);

  const first = nextFact(cat, en, 'A1'), second = nextFact(cat, en, 'A1');
  assert.match(first.sentence, /\bcats?\b/i);
  assert.ok(first.translation);
  assert.notEqual(first.sentence, second.sentence);
  assert.equal(nextFact(cat, en, 'B1'), null);
  assert.equal(nextFact({ w: 'zeppelin' }, en, 'A1'), null);
  assert.match(nextFact({ w: 'fly' }, en, 'A1').sentence, /A fly|a fly|flies/, 'fly — «муха», а не «летать»');
});
