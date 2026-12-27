import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { LANGS } = await import('../public/js/lang.js');
const { answerExample, answerExampleTranslation, basicWords, bilingualExamples, buildAnswerCorpus, buildCorpus, exampleWindow, findContext, indexCorpus, spansIn } = await import('../public/js/ctx-pick.js');
const { MORE_ANSWER_EXAMPLES } = await import('../public/js/data/more-answer-examples.js');
const { EXAMPLE_LEVELS, exampleFile, exampleHomes, loadRareExamples, neededExamples } = await import('../public/js/rare-examples.js');

const path = file => new URL(`../public/${file}`, import.meta.url);
const read = file => JSON.parse(fs.readFileSync(path(file), 'utf8'));
const serve = calls => async url => { calls.push(url); return { ok: true, json: async () => read(url) }; };
const every = Object.entries(EXAMPLE_LEVELS).flatMap(([id, levels]) => levels.map(level => [LANGS[id], level]));
// Союзы вроде «hem … hem» разорваны в предложении: пропуск для них не сделать
// Арабские بِ, لِ, وَ и подобные пишутся слитно со следующим словом — отдельного места в предложении у них нет
const split = w => w.includes('…') || /(^|\s)\p{Script=Arabic}\p{M}*$/u.test(w);

test('Примеры к словам: каждый файл из папки подключён', () => {
  const files = fs.readdirSync(path('js/data/examples/')).sort();
  assert.deepEqual(files, every.map(([lang, level]) => `${lang.id}-${level}.json`).sort());
});

test('Примеры к словам: предложение с этим словом, не длиннее нормы уровня, с русским переводом', () => {
  for (const [lang, level] of every) {
    const idx = indexCorpus([], lang), home = exampleHomes(lang), max = exampleWindow(level).hi;
    for (const [w, [sentence, translation, ...rest]] of Object.entries(read(exampleFile(lang.id, level)))) {
      const at = `${lang.id}-${level} ${w}: ${sentence}`;
      assert.equal(home.get(w), level, `${at} — слово в другом файле`);
      assert.equal(rest.length, 0, at);
      assert.match(sentence, /[.!?;؟]$/, at);
      assert.match(translation, /[а-яё].*[.!?]$/i, at);
      assert.ok([...sentence.matchAll(idx.re)].length <= max, at);
      if (!split(w)) assert.equal(spansIn(sentence, w, idx, lang).length, 1, at);
    }
  }
});

test('Примеры к словам: скачивается только файл нужного уровня и только один раз', async () => {
  const lang = LANGS.en, calls = [], get = serve(calls);
  assert.equal(await loadRareExamples(lang, { apple: { w: 'apple' } }, get), false);
  assert.equal(await loadRareExamples(lang, { mitigate: { w: 'mitigate', known: true } }, get), false, 'слово отмечено «Знаю»');
  assert.equal(await loadRareExamples(LANGS.tr, { mitigate: { w: 'mitigate' } }, get), false);
  assert.deepEqual(calls, []);

  const words = { mitigate: { w: 'mitigate' } };
  assert.equal(await loadRareExamples(lang, words, async () => { throw new Error('нет сети'); }), false);
  assert.deepEqual(neededExamples(lang, words), ['B2'], 'без связи попробуем ещё раз');
  assert.deepEqual(await Promise.all([loadRareExamples(lang, words, get), loadRareExamples(lang, words, get)]), [true, false]);
  assert.equal(await loadRareExamples(lang, words, get), false);
  assert.deepEqual(calls, ['js/data/examples/en-B2.json']);

  assert.deepEqual(neededExamples(LANGS.tr, { kaldırım: { w: 'kaldırım' } }), ['A2'], 'остальные уровни не нужны');
});

test('Примеры к словам: после загрузки пример есть у каждого слова этих уровней', async () => {
  for (const id of Object.keys(EXAMPLE_LEVELS)) {
    const lang = LANGS[id], home = exampleHomes(lang);
    await loadRareExamples(lang, Object.fromEntries([...home.keys()].map(w => [w, { w }])), serve([]));
    const idx = indexCorpus(buildCorpus(lang), lang), basic = basicWords(lang), pairs = bilingualExamples(lang);
    // те же источники, что в разборе ответа (trainingAnswerExamples)
    const more = MORE_ANSWER_EXAMPLES[id] || new Map();
    const sources = [indexCorpus([...pairs.keys(), ...more.keys()].map(s => ({ s })), lang), idx, indexCorpus(buildAnswerCorpus(lang), lang)];
    for (const w of home.keys()) assert.ok(sources.some(source => answerExample({ w }, source, lang, 'C1', basic)), `${id}: ${w}`);
    for (const level of EXAMPLE_LEVELS[id]) for (const [w, [sentence, translation]] of Object.entries(read(exampleFile(id, level)))) {
      assert.equal(answerExampleTranslation({ w }, sentence, lang, pairs), translation, w);
      // пример виден и ученику с уровнем этого набора, и в «Слове в контексте»
      assert.ok(answerExample({ w }, idx, lang, level, basic), `${id}-${level}: ${w}`);
      if (!split(w) && level !== 'A1') assert.ok(findContext({ w }, idx, lang, { level, basic }), `${id}-${level}: ${w}`);
    }
  }
});
