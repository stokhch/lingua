import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { LANGS } = await import('../public/js/lang.js');
const { setLevel, trackOf } = await import('../public/js/trail.js');
const { answerExample, answerExampleTranslation, basicWords, bilingualExamples, buildAnswerCorpus, buildCorpus, findContext, indexCorpus, spansIn } = await import('../public/js/ctx-pick.js');
const { MORE_ANSWER_EXAMPLES } = await import('../public/js/data/more-answer-examples.js');
const { RARE_LANGS, loadRareExamples, needsRareExamples } = await import('../public/js/rare-examples.js');

const file = id => new URL(`../public/js/data/examples/${id}.json`, import.meta.url);
const read = id => JSON.parse(fs.readFileSync(file(id), 'utf8'));
const advancedOf = lang => Object.entries(lang.SETS).filter(([id]) => trackOf(setLevel(lang, id)) === 'B2').flatMap(([, w]) => w.map(lang.lower));
const serve = calls => async url => { calls.push(url); return { ok: true, json: async () => read(url.match(/(\w+)\.json$/)[1]) }; };

test('Примеры B2–C1: у каждого предложение с этим словом и русский перевод', () => {
  for (const id of RARE_LANGS) {
    const lang = LANGS[id], idx = indexCorpus([], lang), words = new Set(advancedOf(lang));
    for (const [w, [sentence, translation, ...rest]] of Object.entries(read(id))) {
      assert.ok(words.has(w), `${id}: ${w} нет в наборах B2–C1`);
      assert.equal(rest.length, 0, w);
      assert.match(sentence, /[.!?]$/, w);
      assert.match(translation, /[а-яё].*[.!?]$/i, w);
      // gelassen — ещё и форма глагола lassen, поэтому лемма другая
      if (w !== 'gelassen') assert.equal(spansIn(sentence, w, idx, lang).length, 1, `${w}: ${sentence}`);
    }
  }
});

test('Примеры B2–C1: файл не скачивается, пока таких слов у ученика нет, и не скачивается дважды', async () => {
  const lang = LANGS.en, calls = [], get = serve(calls);
  assert.equal(await loadRareExamples(lang, { apple: { w: 'apple' } }, get), false);
  assert.equal(await loadRareExamples(lang, { mitigate: { w: 'mitigate', known: true } }, get), false, 'слово отмечено «Знаю»');
  assert.equal(await loadRareExamples(LANGS.tr, { mitigate: { w: 'mitigate' } }, get), false);
  assert.deepEqual(calls, []);

  const words = { mitigate: { w: 'mitigate' } };
  assert.equal(await loadRareExamples(lang, words, async () => { throw new Error('нет сети'); }), false);
  assert.ok(needsRareExamples(lang, words), 'без связи попробуем ещё раз');
  assert.deepEqual(await Promise.all([loadRareExamples(lang, words, get), loadRareExamples(lang, words, get)]), [true, false]);
  assert.equal(await loadRareExamples(lang, words, get), false);
  assert.deepEqual(calls, ['js/data/examples/en.json']);
});

test('Примеры B2–C1: после загрузки пример есть у каждого слова, и слова попадают в «Слово в контексте»', async () => {
  for (const id of RARE_LANGS) {
    const lang = LANGS[id], words = advancedOf(lang);
    await loadRareExamples(lang, { [words[0]]: { w: words[0] } }, serve([]));
    const idx = indexCorpus(buildCorpus(lang), lang), basic = basicWords(lang), pairs = bilingualExamples(lang);
    // те же источники, что в разборе ответа (trainingAnswerExamples)
    const sources = [indexCorpus([...pairs.keys(), ...MORE_ANSWER_EXAMPLES[id].keys()].map(s => ({ s })), lang), idx, indexCorpus(buildAnswerCorpus(lang), lang)];
    for (const w of words) {
      assert.ok(sources.some(source => answerExample({ w }, source, lang, 'C1', basic)), `${id}: ${w}`);
    }
    for (const [w, [sentence, translation]] of Object.entries(read(id))) {
      assert.equal(answerExampleTranslation({ w }, sentence, lang, pairs), translation, w);
      if (w !== 'gelassen') assert.ok(findContext({ w }, idx, lang, { level: 'C1', basic }), `${id}: ${w}`);
    }
  }
});
