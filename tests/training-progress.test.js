import test from 'node:test';
import assert from 'node:assert/strict';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
await import('../public/js/views/train.js');
const { extraPlan } = await import('../public/js/views/train-extra.js');
const { mixPlan } = await import('../public/js/views/train-mix.js');
const { markTrained, bringReviewForward, dueWords, gradeCard, wordStatus, addSetWords, setWordsToAdd, wordsFor } = await import('../public/js/game.js');
const { LANGS } = await import('../public/js/lang.js');
const { answerExample, answerExampleTranslation, basicWords, bilingualExamples, buildCorpus, indexCorpus } = await import('../public/js/ctx-pick.js');
const { buildTrail, chunkWords, isTrailPracticed, pickTrack, trackContent } = await import('../public/js/trail.js');

function setWords(words) {
  store.state = emptyState();
  store.save = () => {};
  store.state.words = Object.fromEntries(words.map(word => [word.w, word]));
}

test('Добавление набора пропускает знакомые и сохраняет прогресс уже добавленных слов', () => {
  const known = { w: 'dog', t: '', known: 1, trained: { wt: true } };
  const studying = { w: 'cat', t: 'котик', trained: { tw: true } };
  const withoutTranslation = { w: 'bird', t: '', ctx: 'A bird sings.', trained: { tw: true } };
  const mastered = { w: 'book', t: 'книга', srs: { due: Date.now() + 86400000 } };
  setWords([known, studying, withoutTranslation, mastered]);
  store.state.badges['first-word'] = 1;
  let saves = 0;
  store.save = () => { saves++; };
  const dictionary = new Map([['dog', 'собака'], ['cat', 'кот'], ['bird', 'птица'], ['book', 'книга'], ['apple', 'яблоко']]);
  const words = ['dog', 'cat', 'bird', 'book', 'apple', 'apple', 'missing'];

  assert.deepEqual([...setWordsToAdd(words, dictionary)], [['bird', 'птица'], ['apple', 'яблоко']]);
  assert.equal(addSetWords(words, dictionary, 'Набор'), 2);
  assert.equal(addSetWords(words, dictionary, 'Набор'), 0);
  assert.equal(saves, 1);
  assert.deepEqual(store.state.words.dog, { w: 'dog', t: '', known: 1, trained: { wt: true } });
  assert.equal(store.state.words.cat.t, 'котик');
  assert.deepEqual(store.state.words.cat.trained, { tw: true });
  assert.equal(store.state.words.book.srs, mastered.srs);
  assert.equal(store.state.words.bird.ctx, 'A bird sings.');
  assert.equal(store.state.words.apple.src, 'Набор');
  assert.deepEqual(wordsFor('tw').map(word => word.w), ['apple']);
});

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
    // первый шаг со словами (у арабского тропа начинается с уроков про буквы)
    const first = trail.chapters.flatMap(c => c.items).find(i => i.type === 'words');
    for (const w of chunkWords(lang, first.key)) {
      assert.ok(answerExample({ w: lang.lower(w) }, corpus, lang, 'A1', basic), `${lang.id}: ${w}`);
    }
  }
});

test('Для каждого слова английской Тропы начального уровня есть пример с локальным переводом', () => {
  const lang = LANGS.en;
  const translations = bilingualExamples(lang);
  const corpus = indexCorpus([...translations.keys()].map(s => ({ s })), lang);
  const basic = basicWords(lang);
  const words = new Set(trackContent(lang).A1.sets.flatMap(set => lang.SETS[set]));
  for (const w of words) {
    const example = answerExample({ w }, corpus, lang, 'A1', basic);
    assert.ok(example && answerExampleTranslation({ w }, example, lang, translations), w);
  }
});

test('Ошибка возвращает изученное слово в очередь карточек с прежним интервалом и отметками', () => {
  const now = Date.now();
  const srs = { due: now + 40 * 86400000, ivl: 40, reps: 3, ef: 2.5, last: now - 86400000 };
  const word = { w: 'cat', t: 'кот', srs, trained: { wt: true, tw: true, au: true, co: true } };
  setWords([word, { w: 'dog', t: 'собака', srs, known: 1 }]);
  bringReviewForward('cat', now);
  bringReviewForward('cat', now + 1000);
  bringReviewForward('dog', now);
  assert.deepEqual(dueWords().map(w => w.w), ['cat']);
  assert.deepEqual(word.srs, { ...srs, due: now });
  assert.equal(word.trained.co, true);
  assert.deepEqual(store.state.words.dog.srs, srs);
});

test('«Не помню» возвращает слово на изучение и сохраняет зачёт для Тропы', () => {
  const credited = { w: 'cat', t: 'кот', trained: { wt: true, tw: true } };
  const incomplete = { w: 'dog', t: 'собака', trained: { wt: true } };
  setWords([credited, incomplete]);
  gradeCard(credited.w, 0);
  gradeCard(incomplete.w, 0);
  assert.equal(wordStatus(credited), 'new');
  assert.equal(isTrailPracticed(credited), true);
  assert.equal(isTrailPracticed(incomplete), false);
});
