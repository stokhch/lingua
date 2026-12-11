import test from 'node:test';
import assert from 'node:assert/strict';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
await import('../public/js/views/train.js');
const { extraPlan } = await import('../public/js/views/train-extra.js');
const { mixPlan } = await import('../public/js/views/train-mix.js');
const { markTrained } = await import('../public/js/game.js');
const { LANGS } = await import('../public/js/lang.js');
const { answerExample, basicWords, buildCorpus, indexCorpus } = await import('../public/js/ctx-pick.js');
const { buildTrail, chunkWords, pickTrack, trackContent } = await import('../public/js/trail.js');

function setWords(words) {
  store.state = emptyState();
  store.save = () => {};
  store.state.words = Object.fromEntries(words.map(word => [word.w, word]));
}

test('Штурм даёт только недостающие упражнения и завершает изучение в группе из двух слов', () => {
  const cat = { w: 'cat', t: 'кот', trained: { wt: true, tw: true, co: true } };
  const long = { w: 'let the cat out of the bag', t: 'выдать секрет', trained: { wt: true, tw: true, au: true } };
  setWords([cat, long]);

  const plan = extraPlan('storm');
  assert.deepEqual(plan.steps.map(({ word, q }) => [word.w, q]), [[cat.w, 'au'], [long.w, 'co']]);
  for (const { word, q } of plan.steps) markTrained(word.w, q);
  assert.ok(cat.srs && long.srs);
  assert.equal(extraPlan('storm').practice, 'free');
});

test('Урок-микс задаёт новое упражнение для каждого слова, которое ещё изучается', () => {
  const fresh = [
    { w: 'apple', t: 'яблоко', trained: { wt: true, au: true, co: true } },
    { w: 'dog', t: 'собака', trained: { wt: true, tw: true, co: true } },
    { w: 'bird', t: 'птица', trained: { wt: true, tw: true, au: true } },
    { w: 'book', t: 'книга', trained: { tw: true, au: true, co: true } }
  ];
  setWords(fresh);
  const questions = Object.fromEntries(mixPlan('mix').steps.filter(s => fresh.includes(s.word)).map(s => [s.word.w, s.q]));
  assert.deepEqual(questions, { apple: 'tw', dog: 'au', bird: 'co', book: 'wt' });
});

test('Для каждого слова первого шага Тропы есть пример на языке упражнения', () => {
  for (const lang of Object.values(LANGS)) {
    const trail = buildTrail(lang, {}, {}, pickTrack(lang, null, null));
    const corpus = indexCorpus(buildCorpus(lang), lang);
    const basic = basicWords(lang);
    for (const w of chunkWords(lang, trail.current.key)) {
      assert.ok(answerExample({ w: lang.lower(w) }, corpus, lang, 'A1', basic), `${lang.id}: ${w}`);
    }
  }
});

test('Для каждого слова английской Тропы начального уровня есть пример', () => {
  const lang = LANGS.en;
  const corpus = indexCorpus(buildCorpus(lang), lang);
  const basic = basicWords(lang);
  const words = new Set(trackContent(lang).A1.sets.flatMap(set => lang.SETS[set]));
  for (const w of words) assert.ok(answerExample({ w }, corpus, lang, 'A1', basic), w);
});
