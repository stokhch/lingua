import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeState } from '../security.js';
import { canPracticeWord, completedPracticeModes, countPracticeAnswer, resetPractice, restoreCompletedWords } from '../public/js/word-practice.js';
import { DAILY_LIMIT, learnedReviewCard, nextLearnedReview, rememberedLong } from '../public/js/learned-word-review.js';
import { applyWordPracticeChanges, wordPracticeChanges } from '../public/js/word-practice-sync.js';
import { withTrainingReplay } from '../public/js/views/training-replay.js';
import { lastPhraseAttempt, phraseBuildComplete, recordPhraseAttempt, recordPhraseBuild } from '../public/js/phrase-builds.js';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
const { renderTraining, renderTrainings } = await import('../public/js/views/train.js');
const { learnedBlock } = await import('../public/js/pimfx.js');
const { setTrainingFooter } = await import('../public/js/views/mysets.js');
const { extraPlan, trainingAnswerExamples, wordGame } = await import('../public/js/views/train-extra.js');
const { mixPlan } = await import('../public/js/views/train-mix.js');
const { markKnown, markTrained, bringReviewForward, startLearnedRound, dueWords, gradeCard, wordStatus, addSetWords, setWordsToAdd, setFocus, includeInFocus, trainWords, wordsFor, dictPairs, resetTrainingProgress, unmarkKnown } = await import('../public/js/game.js');
const { LANGS } = await import('../public/js/lang.js');
const { answerExample, answerExampleTranslation, basicWords, bilingualExamples, buildCorpus, exampleWindow, indexCorpus } = await import('../public/js/ctx-pick.js');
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
  assert.deepEqual(wordsFor('tw', 'recall').map(word => word.w).sort(), ['apple', 'bird', 'cat']);
});

test('Кнопка набора доступна для новых и ещё изучаемых слов', () => {
  const dictionary = LANGS.en.DICT;
  const now = Date.now();
  setWords([
    { w: 'cat', t: 'кот', known: 1 },
    { w: 'dog', t: 'собака', srs: { due: now } },
    { w: 'bird', t: 'птица', masteryCheck: { at: now } },
    { w: 'book', t: 'книга', trained: { wt: true } }
  ]);
  const missing = setTrainingFooter(['apple', 'cat'], dictionary);
  assert.match(missing, /Добавить неизвестные слова в тренировку/);
  assert.doesNotMatch(missing, /disabled/);
  assert.doesNotMatch(setTrainingFooter(['book', 'cat'], dictionary), /disabled/);
  assert.match(setTrainingFooter(['cat', 'dog'], dictionary), /disabled/);
  assert.doesNotMatch(setTrainingFooter(['bird'], dictionary), /disabled/);
});

test('Отметка в наборе исключает словарную падежную форму из добавления, карточек и вариантов ответа', () => {
  const lang = LANGS.krc;
  for (const [marked, related] of [['бу', 'муну'], ['муну', 'бу']]) {
    setWords([]);
    store.state.lang = lang.id;
    assert.ok(markKnown(marked, lang.DICT.get(marked)));
    assert.equal(setWordsToAdd(lang.SETS.core, lang.DICT).has(related), false);
    addSetWords(lang.SETS.core, lang.DICT, 'Базовые слова');
    assert.equal(store.state.words[related], undefined);
    // У некоторых учеников эта форма уже была добавлена, даже в повторения.
    store.state.words[related] = { w: related, t: lang.DICT.get(related), srs: { due: 0 } };
    setFocus('set:core');
    assert.ok(!trainWords().some(w => w.w === marked || w.w === related));
    assert.ok(!dueWords().some(w => w.w === related));
    assert.ok(!dictPairs().some(([w]) => w === marked || w === related));
  }
});

test('Отметка «Знаю» сохраняет разные значения омонима и не исключает синонимы', () => {
  const lang = LANGS.en;
  setWords([]);
  for (const w of ['saw', 'start']) assert.ok(markKnown(w, lang.DICT.get(w)));
  assert.deepEqual([...setWordsToAdd(['saw', 'see', 'start', 'begin'], lang.DICT).keys()], ['see', 'begin']);
});

test('«Найди пары» берёт только незнакомые слова и задаёт один лимит времени на раунд', () => {
  const cat = { w: 'cat', t: 'кот' }, dog = { w: 'dog', t: 'собака' }, book = { w: 'book', t: 'книга' };
  setWords([cat, dog, book]);
  markKnown(book.w);
  const pairs = mixPlan('pairs');
  assert.equal(pairs.timeLimit, 90);
  assert.deepEqual(pairs.steps[0].word.group.map(w => w.w).sort(), ['cat', 'dog']);
  assert.equal(mixPlan('mix').timeLimit, undefined);
  const game = wordGame('sprint');
  markKnown(cat.w);
  assert.equal(game.next().w, dog.w);
});

test('Конструктор даёт 15 разных фраз за раунд и пропускает знакомые фразы', () => {
  for (const lang of Object.values(LANGS)) {
    setWords([]);
    store.state.lang = lang.id;
    const phrase = lang.PHRASES[0];
    assert.ok(markKnown(phrase.en, phrase.ru));
    const plan = extraPlan('phrase');
    assert.ok(plan.steps.every(({ word }) => word.phrase), lang.id);
    const phrases = plan.steps.map(({ word }) => lang.lower(word.w));
    assert.equal(phrases.length, 15, lang.id);
    assert.equal(new Set(phrases).size, 15, lang.id);
    assert.ok(!phrases.includes(lang.lower(phrase.en)), lang.id);
    const dictation = extraPlan('dict');
    assert.equal(dictation.steps.length, 6, lang.id);
    assert.ok(dictation.steps.every(({ word }) => word.phrase), lang.id);
  }
});

test('Две верные сборки исключают фразу из конструктора, включая после объединения устройств', () => {
  const lang = LANGS.en;
  const phrase = lang.PHRASES[0];
  setWords([]);
  for (const p of lang.PHRASES.slice(1)) markKnown(p.en, p.ru);
  const otherDevice = structuredClone(store.state);
  recordPhraseBuild(store.state, lang.id, phrase.en);
  assert.equal(extraPlan('phrase').steps[0].word.w, phrase.en);
  sanitizeState(store.state, structuredClone(store.state));
  assert.equal(phraseBuildComplete(store.state, lang.id, phrase.en), false);
  recordPhraseBuild(otherDevice, lang.id, phrase.en);
  sanitizeState(store.state, otherDevice);
  assert.equal(phraseBuildComplete(store.state, lang.id, phrase.en.toUpperCase()), true);
  assert.equal(phraseBuildComplete(store.state, 'de', phrase.en), false);
  assert.equal(extraPlan('phrase'), null);
  assert.equal(extraPlan('dict').steps[0].word.w, phrase.en);
});

test('Следующий раунд подбирает новые фразы после верных и неверных сборок', () => {
  setWords([]);
  const lang = LANGS.en;
  const first = extraPlan('phrase').steps.map(({ word }) => word.w);
  first.forEach((phrase, index) => {
    recordPhraseAttempt(store.state, lang.id, phrase, 1000 + index);
    if (index % 2) recordPhraseBuild(store.state, lang.id, phrase);
  });
  const saved = structuredClone(store.state);
  recordPhraseAttempt(saved, lang.id, first[0], 500);
  sanitizeState(saved, store.state);
  store.state = saved;
  const second = extraPlan('phrase').steps.map(({ word }) => word.w);
  assert.equal(first.length, 15);
  assert.equal(second.length, 15);
  assert.ok(second.every(phrase => !first.includes(phrase)));
  assert.equal(lastPhraseAttempt(store.state, lang.id, first[0]), 1000);
  assert.equal(lastPhraseAttempt(store.state, 'de', first[0]), 0);
});

test('Тренировка открывается с десяти подходящих слов и закрыта по прямой ссылке при девяти', () => {
  const main = { querySelector: () => null };
  setWords([]);
  renderTrainings(main);
  assert.match(main.innerHTML, /<div class="train-card tw" role="link" aria-disabled="true">/);
  assert.match(main.innerHTML, /Доступно 0 из 10 слов/);
  assert.match(main.innerHTML, /<div class="train-card g-review" role="link" aria-disabled="true">/);
  assert.match(main.innerHTML, /<a class="train-card phrase" href="#train-phrase">/);

  const words = ['apple', 'cat', 'dog', 'bird', 'book', 'school', 'friend', 'home', 'water', 'bread']
    .map(w => ({ w, t: LANGS.en.DICT.get(w) || w }));
  const known = { w: 'house', t: 'дом', known: true };
  const shared = ['wt', 'tw', 'tw-choice', 'au', 'co', 'mix', 'storm', 'sprint', 'fall', 'cross', 'lsel', 'speak', 'pairs'];
  setWords([...words.slice(0, 9), known]);
  renderTrainings(main);
  for (const kind of shared) {
    assert.match(main.innerHTML, new RegExp(`<div class="train-card ${kind}" role="link" aria-disabled="true">`));
    const stop = renderTraining(main, kind);
    assert.match(main.innerHTML, /Доступно [0-9] из 10 слов/);
    stop();
    renderTrainings(main);
  }
  assert.match(main.innerHTML, /Доступно 9 из 10 слов<\/em><span>Добавьте ещё 1 подходящее слово/);
  setWords([...words, known]);
  renderTrainings(main);
  for (const kind of shared) assert.match(main.innerHTML, new RegExp(`<a class="train-card ${kind}" href="#train-${kind}">`));

  markTrained(words[0].w, 'wt');
  markTrained(words[0].w, 'wt');
  renderTrainings(main);
  assert.match(main.innerHTML, /<a class="train-card wt" href="#train-wt">/);
  assert.match(main.innerHTML, /10 слов готово, из них на повторение 1</);
  assert.match(main.innerHTML, /<a class="train-card tw" href="#train-tw">/);
});

test('Когда новых слов меньше десяти, тренировка добирает пройденные слова словаря и не трогает их зачёты', () => {
  const main = { querySelector: () => null };
  const names = ['apple', 'cat', 'dog', 'bird', 'book', 'school', 'friend', 'home', 'water', 'bread', 'house', 'tree', 'milk', 'car', 'window', 'door', 'table'];
  const planFor = { mix: mixPlan, lsel: mixPlan, pairs: mixPlan, speak: mixPlan, storm: extraPlan, ctx: extraPlan };
  for (const kind of ['wt', 'tw-choice', 'tw', 'au', 'co', 'sprint', 'fall', 'cross', ...Object.keys(planFor)]) {
    const words = names.map(w => ({ w, t: LANGS.en.DICT.get(w) }));
    setWords(words);
    const question = ['tw', 'mix', 'storm'].includes(kind) ? 'recall' : kind;
    for (const word of words.slice(0, 13)) { markTrained(word.w, kind, question); markTrained(word.w, kind, question); }
    renderTrainings(main);
    const card = main.innerHTML.split(`<a class="train-card ${kind}" href="#train-${kind}">`)[1];
    assert.match(card?.split('</a>')[0] || '', /10 слов готово, из них на повторение 6</, kind);

    const plan = planFor[kind]?.(kind);
    if (plan) {
      assert.equal(plan.repeats.size, 6, kind);
      assert.ok(plan.steps.every(step => step.q), kind);
      assert.ok(names.slice(13).every(w => !plan.repeats.has(w)), kind);
    }
  }

  const words = names.map(w => ({ w, t: LANGS.en.DICT.get(w) }));
  setWords(words);
  for (const word of words.slice(0, 13)) { markTrained(word.w, 'sprint'); markTrained(word.w, 'sprint'); }
  const game = wordGame('sprint');
  const repeated = game.src.find(word => game.repeats.has(word.w));
  const before = structuredClone(repeated);
  game.wrong(repeated);
  game.right(repeated);
  assert.deepEqual(repeated, before);
});

test('Одного слова со сроком повторения достаточно для открытия «Напиши слово», отдельных карточек нет', () => {
  const main = { querySelector: () => null };
  setWords([{ w: 'cat', t: 'кот', known: true, knownByTraining: true, learnedAt: Date.now() - 40 * 86_400_000 }]);
  renderTrainings(main);
  assert.match(main.innerHTML, /<a class="train-card tw" href="#train-tw">/);
  assert.doesNotMatch(main.innerHTML, /train-cards|Карточк/);
  assert.match(main.innerHTML, /1 слово готово/);
});

test('Два верных ответа в штурме дают один зачёт по этому виду тренировки', () => {
  const cat = { w: 'cat', t: 'кот', trained: { wt: true, tw: true, co: true } };
  const long = { w: 'let the cat out of the bag', t: 'выдать секрет', trained: { wt: true, tw: true, au: true } };
  setWords([cat, long]);

  for (let round = 0; round < 2; round++) {
    const plan = extraPlan('storm');
    assert.deepEqual(plan.steps.map(({ word, q }) => [word.w, q]).sort(), [[cat.w, 'recall'], [long.w, 'recall']]);
    for (const { word, q } of plan.steps) markTrained(word.w, 'storm', q);
  }
  assert.equal(completedPracticeModes(cat), 1);
  assert.equal(completedPracticeModes(long), 1);
  assert.ok(!cat.srs && !long.srs);
  assert.deepEqual(extraPlan('storm').initialQueue, []);
  assert.deepEqual([...extraPlan('storm').repeats].sort(), [cat.w, long.w]);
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
  assert.deepEqual(questions, { apple: 'recall', dog: 'recall', bird: 'recall', book: 'recall' });
});

test('Для каждого слова первого шага Тропы есть пример на языке упражнения', () => {
  for (const lang of Object.values(LANGS)) {
    const trail = buildTrail(lang, {}, {}, pickTrack(lang, null, null));
    const corpus = indexCorpus(buildCorpus(lang), lang);
    const basic = basicWords(lang);
    // первый шаг со словами (у арабского тропа начинается с уроков про буквы)
    const first = trail.chapters.flatMap(c => c.items).find(i => i.type === 'words');
    for (const w of chunkWords(lang, first.key)) {
      const example = answerExample({ w: lang.lower(w) }, corpus, lang, 'C1', basic);
      assert.ok(example, `${lang.id}: ${w}`);
      assert.ok([...example.matchAll(corpus.re)].length <= exampleWindow('A1').hi, example);
    }
  }
});

test('Пример для «яблока» во всех языках короткий и с локальным переводом', () => {
  for (const lang of Object.values(LANGS)) {
    const w = lang.lower(lang.sampleTr.split(';')[0]);
    const translations = bilingualExamples(lang);
    const corpus = indexCorpus([...translations.keys()].map(s => ({ s })), lang);
    const example = answerExample({ w }, corpus, lang, 'C1');
    assert.ok(example && answerExampleTranslation({ w }, example, lang, translations), lang.id);
    assert.ok([...example.matchAll(corpus.re)].length <= exampleWindow('A1').hi, example);
  }
});

test('Для каждого слова английской Тропы начального уровня есть пример с локальным переводом', () => {
  const lang = LANGS.en;
  const translations = bilingualExamples(lang);
  const corpus = indexCorpus([...translations.keys()].map(s => ({ s })), lang);
  const basic = basicWords(lang);
  const words = new Set(trackContent(lang).A1.sets.flatMap(set => lang.SETS[set]));
  for (const level of ['A0', 'A1', 'B1', 'C1']) for (const w of words) {
    const example = answerExample({ w }, corpus, lang, level, basic);
    assert.ok(example && answerExampleTranslation({ w }, example, lang, translations), `${level}: ${w}`);
    assert.ok([...example.matchAll(corpus.re)].length <= exampleWindow('A1').hi, example);
  }
});

test('Разбор ответа подбирает до трёх коротких примеров с независимыми переводами', () => {
  const samples = { en: 'apple', tr: 'elma', de: 'apfel', el: 'ζάχαρη', ar: 'مَاء', krc: 'алма' };
  for (const [id, w] of Object.entries(samples)) {
    setWords([]);
    store.state.lang = id;
    const examples = trainingAnswerExamples({ w });
    assert.equal(examples.length, 3, id);
    assert.equal(new Set(examples.map(({ sentence }) => sentence.toLowerCase().replace(/[.!?؟…;]+$/, ''))).size, 3, id);
    assert.ok(examples.every(({ sentence, translation }) => translation && sentence.match(LANGS[id].tokenRe).length <= 6), id);
  }
  setWords([]);
  assert.deepEqual(trainingAnswerExamples({ w: 'unlisted-sample-word' }), []);
});

test('Ошибка возвращает изученное слово в очередь повторения с прежним интервалом и отметками', () => {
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

test('«Не помню» назначает повтор ранее изученного слова, новое слово так не оценивается', () => {
  const now = Date.now();
  const credited = { w: 'cat', t: 'кот', trained: { wt: true, recall: true }, srs: { due: now, lapses: 0, ef: 2.5 } };
  const incomplete = { w: 'dog', t: 'собака', trained: { wt: true } };
  setWords([credited, incomplete]);
  gradeCard(credited.w, 0, now);
  assert.equal(gradeCard(incomplete.w, 0, now), false);
  assert.equal(credited.srs.due, now + 600000);
  assert.deepEqual(credited.trained, { wt: true, recall: true });
  assert.deepEqual(incomplete.trained, { wt: true });
  assert.equal(wordStatus(credited, now), 'learned');
  assert.equal(isTrailPracticed(credited), true);
  assert.equal(isTrailPracticed(incomplete), false);
});

const practiceTime = new Date('2026-03-10T12:00:00').getTime();
const fourModes = ['wt', 'tw-choice', 'au', 'co'];
const passModes = (word, modes, now = practiceTime) => {
  for (const mode of modes) assert.equal(countPracticeAnswer(word, mode, mode === 'tw' ? 'recall' : mode, now), true);
};

test('Пять разных тренировок с написанием слова сразу переводят слово в изученные', () => {
  const word = { w: 'cat', t: 'кот' };
  setWords([word]);
  passModes(word, fourModes);
  passModes(word, ['wt', 'ctx']);
  assert.equal(canPracticeWord(word, 'wt', 'wt'), false);
  assert.equal(countPracticeAnswer(word, 'tw', 'tw', practiceTime), false);
  assert.equal(completedPracticeModes(word), 4);
  assert.equal(wordStatus(word, practiceTime), 'learning');
  passModes(word, ['tw']);
  assert.equal(completedPracticeModes(word), 5);
  assert.equal(wordStatus(word, practiceTime), 'learned');
  assert.equal(word.known, true);
  assert.equal(word.knownByTraining, true);
  assert.ok(word.learnedAt >= practiceTime);
  assert.equal(word.srs, null);
  assert.deepEqual(trainWords(), []);
  assert.ok(!dictPairs().some(([w]) => w === word.w));
  assert.equal(unmarkKnown(word.w), true);
  assert.equal(wordStatus(store.state.words.cat), 'new');
  assert.equal(store.state.words.cat.learnedAt, undefined);
});

test('Итог тренировки сообщает, сколько слов выучено и что они вернутся для повторения', () => {
  const words = ['cat', 'dog', 'bird'].map(w => ({ w, t: LANGS.en.DICT.get(w) }));
  setWords(words);
  for (const word of words) passModes(word, fourModes);
  startLearnedRound();
  assert.equal(learnedBlock(), '');
  markTrained('cat', 'co');
  assert.doesNotMatch(learnedBlock(), /Вы выучили/);
  markTrained('cat', 'tw', 'recall');
  assert.match(learnedBlock(), /Вы выучили 1 слово![^]*Оно вернётся для повторения/);
  markTrained('dog', 'tw', 'recall');
  markTrained('dog', 'tw', 'recall');
  assert.match(learnedBlock(), /Вы выучили 2 слова![^]*Они вернутся для повторения[^]*cat, dog/);
  startLearnedRound();
  assert.equal(learnedBlock(), '');
});

test('После тренировки видны слова, которым остался один зачёт, и чего им не хватает', () => {
  setWords(['cat', 'dog', 'bird', 'book'].map(w => ({ w, t: LANGS.en.DICT.get(w) })));
  const { cat, dog, bird, book } = store.state.words;
  passModes(cat, fourModes.slice(0, 3));
  passModes(dog, ['tw', 'wt', 'au']);
  passModes(bird, ['wt']);
  passModes(book, fourModes);
  startLearnedRound();
  assert.equal(learnedBlock(), '', 'book без зачёта в этой тренировке не показываем');
  markTrained('cat', 'co');
  assert.match(learnedBlock(), /Почти выучено<[^]*cat[^]*Остался один шаг: верный ответ в <a[^>]*href="#train-tw">«Напиши слово»/);
  for (const w of ['dog', 'bird']) markTrained(w, 'co');
  assert.match(learnedBlock(), /Почти выучены<[^]*cat[^]*dog[^]*в тренировке, где этого слова ещё не было/);
  assert.doesNotMatch(learnedBlock(), /bird|Вы выучили/);
  markTrained('dog', 'lsel');
  assert.match(learnedBlock(), /Вы выучили 1 слово![^]*dog[^]*Почти выучено<[^]*cat/);
  resetTrainingProgress('cat');
  assert.doesNotMatch(learnedBlock(), /Почти/);
});

const DAY = 86_400_000;
const learnedWord = (w, learnedAt, extra = {}) => ({ w, t: 'перевод', known: true, knownByTraining: true, learnedAt, ...extra });

test('Изученное слово возвращается на следующий день и дальше с растущими интервалами', () => {
  const word = { w: 'cat', t: 'кот' };
  setWords([word]);
  passModes(word, [...fourModes, 'tw']);
  const gaps = [];
  let last = word.learnedAt;
  for (let i = 0; i < 6; i++) {
    const { due } = learnedReviewCard(word);
    assert.deepEqual(dueWords(due - 1), []);
    assert.deepEqual(dueWords(due), [word]);
    gaps.push(Math.round((new Date(due).setHours(12) - new Date(last).setHours(12)) / DAY));
    assert.ok(gradeCard(word.w, 2, due + 3_600_000));
    assert.equal(wordStatus(word, due), 'learned');
    assert.equal(rememberedLong(word), i >= 4);
    last = due;
  }
  assert.deepEqual(gaps, [1, 3, 8, 19, 47, 118]);
  assert.deepEqual(wordsFor('wt'), []);
  assert.equal(word.srs, null);
  assert.equal(gradeCard(word.w, 2, last + 7_200_000), false);
});

test('Опоздавшее повторение с верным ответом удлиняет интервал, с трудным — нет', () => {
  const word = learnedWord('cat', practiceTime - 20 * DAY);
  assert.equal(nextLearnedReview(word, 2, practiceTime).ivl, 50);
  assert.equal(nextLearnedReview(word, 1, practiceTime).ivl, 1.2);
});

test('Забытое слово возвращается завтра, а после второй ошибки подряд — в изучение, в том числе на сервере', () => {
  const t = practiceTime, word = learnedWord('cat', t - 2 * DAY);
  setWords([word]);
  assert.ok(gradeCard('cat', 0, t));
  assert.equal(wordStatus(word, t), 'learned');
  assert.deepEqual(dueWords(t), []);
  const saved = structuredClone(store.state);
  const { due } = word.learnedReview;
  assert.deepEqual(dueWords(due), [word]);
  assert.ok(gradeCard('cat', 0, due));
  const again = store.state.words.cat;
  assert.equal(wordStatus(again, due), 'new');
  assert.equal(isTrailPracticed(again), true);
  assert.equal(canPracticeWord(again, 'wt', 'wt'), true);
  sanitizeState(store.state, saved, due);
  assert.ok(!store.state.words.cat.known);
  passModes(store.state.words.cat, [...fourModes, 'tw'], due + 1000);
  assert.equal(learnedReviewCard(store.state.words.cat).ivl, 1);
});

test('После верного ответа ошибка снова считается первой', () => {
  const word = learnedWord('cat', practiceTime - 2 * DAY);
  setWords([word]);
  for (const grade of [0, 2, 0]) assert.ok(gradeCard('cat', grade, Math.max(practiceTime, learnedReviewCard(word).due)));
  assert.equal(wordStatus(word), 'learned');
});

test('За день не больше лимита изученных слов: сначала забытые, потом с коротким интервалом, без отмеченных «Знаю»', () => {
  const t = practiceTime;
  const fresh = Array.from({ length: DAILY_LIMIT + 5 }, (_, i) => learnedWord(`zq${i}`, t - 3 * DAY));
  const strong = learnedWord('book', t - 90 * DAY, { learnedReview: { last: t - 50 * DAY, due: t - DAY, ivl: 47, reps: 4, lapses: 0, ef: 2.5 } });
  const forgotten = learnedWord('dog', t - 90 * DAY, { learnedReview: { last: t - DAY, due: t, ivl: 1, reps: 0, lapses: 1, ef: 2.3 } });
  setWords([strong, ...fresh, forgotten, { w: 'salt', t: 'соль', known: 1, learnedAt: t - 40 * DAY }]);
  const due = dueWords(t);
  assert.equal(due.length, DAILY_LIMIT);
  assert.equal(due[0], forgotten);
  assert.ok(!due.includes(strong));
  assert.ok(gradeCard('dog', 2, t));
  assert.equal(dueWords(t).length, DAILY_LIMIT - 1);
  assert.equal(gradeCard('salt', 2, t), false);
});

test('Синхронизация не отменяет более свежий повтор изученного слова', () => {
  const t = practiceTime, day = 86_400_000;
  const word = { w: 'cat', t: 'кот', known: true, knownByTraining: true, learnedAt: t - 40 * day };
  const older = { lang: 'en', words: { cat: { ...word, learnedReview: { last: t - day, due: t, reps: 0, ivl: 1, ef: 2.3 } } } };
  setWords(Object.values(structuredClone(older).words));
  assert.ok(gradeCard(word.w, 2, t));
  const saved = structuredClone(store.state), device = structuredClone(older);
  sanitizeState(older, saved, t);
  applyWordPracticeChanges(device, wordPracticeChanges(device, older));
  assert.deepEqual(device.words.cat.learnedReview, saved.words.cat.learnedReview);
  assert.equal(wordStatus(device.words.cat, t), 'learned');
});

test('Ошибка сбрасывает все зачёты только по ошибочному слову, отсчёт можно начать сразу', () => {
  const word = { w: 'cat', t: 'кот' }, other = { w: 'dog', t: 'собака' };
  setWords([word, other]);
  passModes(word, [...fourModes.slice(0, 3), 'tw']);
  passModes(other, ['tw-choice']);
  resetTrainingProgress(word.w, practiceTime);
  assert.equal(completedPracticeModes(word), 0);
  assert.deepEqual(word.trained, {});
  assert.equal(completedPracticeModes(other), 1);
  passModes(word, ['co']);
  assert.equal(word.known, undefined);
  passModes(word, [...fourModes.slice(0, 3), 'tw']);
  assert.equal(word.known, true);
});

test('Зачёты сохраняются до следующего занятия, ожидание перед последним ответом не требуется', () => {
  const word = { w: 'cat', t: 'кот' };
  const later = practiceTime + 2 * 86_400_000;
  passModes(word, fourModes);
  assert.equal(completedPracticeModes(word), 4);
  passModes(word, ['tw'], later);
  assert.equal(word.known, true);
  assert.equal(word.learnedAt, later);
  assert.equal(word.srs, null);
});

test('Зачёт из убранных «Карточек» сохраняется и считается одной из пяти тренировок', () => {
  const word = { w: 'cat', t: 'кот', trained: { recall: true }, masteryPractice: { resetAt: 0, modes: { cards: [{ at: practiceTime - 1000, question: 'recall' }] } } };
  const state = { lang: 'en', words: { cat: word } };
  sanitizeState(state, structuredClone(state), practiceTime);
  const saved = state.words.cat;
  assert.equal(completedPracticeModes(saved), 1);
  passModes(saved, [...fourModes.slice(0, 3), 'tw']);
  assert.equal(saved.knownByTraining, true);
});

test('Прежние изученные слова сохраняют расписание, два старых ответа закрывают тот же вид тренировки', () => {
  const srs = { due: 800000, reps: 2, ivl: 6, ef: 2.5 };
  const learned = { w: 'cat', t: 'кот', srs, learnedAt: 500000 };
  const pending = { w: 'dog', t: 'собака', masteryCheck: { at: 1 }, trained: { wt: true, 'pass:wt:1': true, 'pass:wt:2': true } };
  setWords([learned, pending]);
  restoreCompletedWords(store.state.words);
  assert.equal(learned.srs, srs);
  assert.equal(learned.learnedAt, 500000);
  assert.equal(pending.masteryCheck, undefined);
  assert.equal(isTrailPracticed(pending), true);
  assert.deepEqual(wordsFor('wt'), []);
  assert.deepEqual(wordsFor('tw', 'recall'), [pending]);
  assert.equal(completedPracticeModes(pending), 1);
  assert.deepEqual(dueWords(), [learned]);
});

test('Старый верный ответ дополняется одним новым и сохраняется после перезагрузки', () => {
  const word = { w: 'cat', t: 'кот', trained: { wt: true, 'pass:wt:1': true } };
  setWords([word]);
  assert.deepEqual(wordsFor('wt'), [word]);
  assert.equal(markTrained(word.w, 'wt'), true);
  const loaded = JSON.parse(JSON.stringify(store.state));
  restoreCompletedWords(loaded.words);
  setWords(Object.values(loaded.words));
  assert.deepEqual(wordsFor('wt'), []);
  assert.equal(markTrained(word.w, 'wt'), false);
  assert.equal(completedPracticeModes(loaded.words.cat), 1);
});

test('Запоздалый старый снимок после ошибки не возвращает зачёты из прежнего формата', () => {
  const stale = { lang: 'en', words: { cat: { w: 'cat', t: 'кот', trained: { 'pass:wt:1': true, 'pass:wt:2': true } } } };
  const latest = structuredClone(stale);
  resetPractice(latest.words.cat, practiceTime + 1);
  sanitizeState(stale, latest, practiceTime + 2);
  assert.equal(completedPracticeModes(stale.words.cat), 0);
  assert.ok(canPracticeWord(stale.words.cat, 'wt', 'wt'));
});

test('Старая вкладка не возвращает карточку после успешного повторения в другой', () => {
  const t = practiceTime;
  const old = { lang: 'en', words: { cat: { w: 'cat', t: 'кот', srs: { due: t, last: t - 86_400_000, ivl: 1, reps: 1, ef: 2.5 } } } };
  setWords(Object.values(structuredClone(old).words));
  gradeCard('cat', 2, t);
  const updated = structuredClone(store.state);
  const device = structuredClone(old);
  sanitizeState(old, updated, t);
  const changes = wordPracticeChanges(device, old);
  applyWordPracticeChanges(device, changes);
  assert.deepEqual(device.words.cat.srs, updated.words.cat.srs);
  setWords(Object.values(device.words));
  assert.deepEqual(dueWords(t), []);
});

test('Ответы двух устройств складываются и дают немедленный зачёт', () => {
  const first = { lang: 'en', words: { cat: { w: 'cat', t: 'кот' } } };
  const second = structuredClone(first);
  passModes(first.words.cat, ['wt', 'co', 'tw']);
  passModes(second.words.cat, ['au', 'tw-choice']);
  const device = structuredClone(second);
  sanitizeState(second, first, practiceTime + 100);
  const changes = wordPracticeChanges(device, second);
  assert.deepEqual(Object.keys(changes.en), ['cat']);
  applyWordPracticeChanges(device, changes);
  assert.equal(device.words.cat.knownByTraining, true);
  assert.equal(completedPracticeModes(second.words.cat), 5);
  assert.equal(second.words.cat.knownByTraining, true);
  assert.equal(second.words.cat.srs, null);
});

test('Запоздалый снимок не возвращает зачёты до ошибки, даже если локально слово успели выучить', () => {
  const old = { lang: 'en', words: { cat: { w: 'cat', t: 'кот' } } };
  const latest = structuredClone(old), t = practiceTime;
  passModes(old.words.cat, fourModes, t);
  resetPractice(latest.words.cat, t + 10);
  passModes(old.words.cat, ['tw'], t + 20);
  assert.equal(old.words.cat.knownByTraining, true);
  const staleDevice = structuredClone(old);
  sanitizeState(old, latest, t + 30);
  const changes = wordPracticeChanges(staleDevice, old);
  applyWordPracticeChanges(staleDevice, changes);
  assert.equal(staleDevice.words.cat.known, false);
  assert.equal(completedPracticeModes(staleDevice.words.cat), 1);
  assert.equal(completedPracticeModes(old.words.cat), 1);
  assert.equal(old.words.cat.known, false);
  assert.equal(old.words.cat.learnedAt, undefined);
  passModes(old.words.cat, fourModes, t + 40);
  assert.equal(old.words.cat.knownByTraining, true);
});

test('У нового набора своя очередь даже при заполненной общей очереди и старом фильтре', () => {
  const lang = LANGS.en;
  const old = Array.from({ length: 20 }, (_, i) => ({ w: `word${i}`, t: `слово ${i}`, added: 1 }));
  const known = { w: 'apple', t: 'яблоко', known: 1 };
  setWords([...old, known]);
  store.state.mySets = { old: { title: 'Старый набор', words: old.map(w => w.w) } };
  setFocus('my:old');
  assert.ok(addSetWords(lang.SETS.food, lang.DICT, 'Еда и кафе') > 20);
  setFocus('set:food');
  const queue = wordsFor('wt');
  assert.equal(queue.length, 20);
  assert.ok(queue.every(w => lang.SETS.food.includes(w.w) && w.w !== known.w));
  setFocus(null);
  assert.deepEqual(wordsFor('wt'), old);
});

test('Если в выбранном наборе мало слов, тренировка добирает новые слова из остального словаря', () => {
  const main = { querySelector: () => null };
  const lang = LANGS.en, inSet = lang.SETS.food.slice(0, 4);
  const others = ['cat', 'dog', 'bird', 'book', 'school', 'friend', 'home', 'house', 'tree', 'car', 'window', 'door', 'table'];
  setWords([...inSet, ...others].map((w, i) => ({ w, t: lang.DICT.get(w), added: i + 1 })));
  setFocus('set:food');
  assert.deepEqual(wordsFor('wt').map(w => w.w), [...inSet, ...others.slice(0, 6)]);
  assert.equal(trainWords().length, 4);
  renderTrainings(main);
  assert.match(main.innerHTML, /все слова словаря \(17\)/);
  assert.match(main.innerHTML, /здесь осталось 4 слова/);
  for (const kind of ['wt', 'tw', 'au', 'co', 'sprint', 'fall', 'storm', 'mix']) {
    const card = main.innerHTML.split(`<a class="train-card ${kind}" href="#train-${kind}">`)[1];
    assert.match(card?.split('</a>')[0] || '', /10 слов готово</, kind);
  }
  assert.equal(includeInFocus(inSet[0]), false);
  assert.equal(includeInFocus('cat'), true);
  assert.equal(wordsFor('wt').length, 17);
});

test('Слова с заглавной буквы из набора попадают в тренировку этого набора', () => {
  setWords([]);
  store.state.lang = 'el';
  const lang = LANGS.el;
  addSetWords(lang.SETS.time, lang.DICT, 'Время');
  setFocus('set:time');
  assert.equal(trainWords().some(({ w }) => w === lang.lower('Δευτέρα')), true);
});

test('Игры и урок-микс остаются в выбранном наборе, когда подходящие слова закончились', () => {
  const apple = { w: 'apple', t: 'яблоко', srs: { due: Date.now() + 86400000 } };
  setWords([apple]);
  setFocus('set:food');
  assert.deepEqual(wordGame('sprint').src, []);
  assert.deepEqual(wordGame('fall').src, []);
  assert.equal(mixPlan('mix'), null);
  setFocus(null);
  assert.deepEqual(wordGame('sprint').src, []);
});

test('Кнопка «Ещё раз» даёт два перезапуска и освобождает обработчики каждого раунда', () => {
  let rounds = 0, cleanups = 0, button, markup;
  const main = { querySelector: () => button };
  const stop = withTrainingReplay(main, replay => {
    rounds++;
    markup = replay.button();
    button = markup.includes('id="again"') ? { isConnected: true } : null;
    replay.bind();
    const activeButton = button;
    return () => { if (activeButton) activeButton.isConnected = false; cleanups++; };
  });
  const first = button;
  first.onclick();
  first.onclick();
  assert.equal(rounds, 2);
  button.onclick();
  assert.equal(rounds, 3);
  assert.equal(cleanups, 2);
  assert.equal(button, null);
  assert.match(markup, /Оба повтора использованы/);
  stop();
  assert.equal(cleanups, 3);
});

test('Разные режимы берут слова из очереди до двадцати, начатые слова получают приоритет', () => {
  const words = Array.from({ length: 25 }, (_, i) => ({ w: `word${i}`, t: `слово ${i}`, added: i + 1, trained: {} }));
  words[24].trained.wt = true;
  setWords([...words, { w: 'due', t: 'повтор', srs: { due: 0 } }]);
  assert.equal(trainWords().filter(word => !word.srs).length, 20);
  assert.equal(wordsFor('co')[0].w, 'word24');
  assert.ok(!wordsFor('wt').some(word => word.w === 'word19'));
  const storm = extraPlan('storm').steps.filter(step => step.q !== 'intro');
  assert.equal(new Set(storm.map(({ word }) => word.w)).size, 10);
  assert.deepEqual(dueWords().map(word => word.w), ['due']);
  assert.equal(markTrained('word24', 'wt'), true);
  assert.ok(!wordsFor('wt').some(word => word.w === 'word19'));
  assert.equal(markTrained('word24', 'wt'), true);
  const updated = wordsFor('wt');
  assert.equal(updated.length, 20);
  assert.ok(updated.some(word => word.w === 'word19'));
  assert.ok(!updated.some(word => word.w === 'word24'));
  assert.equal(markTrained('word24', 'wt'), false);
  assert.equal(wordStatus(words[24]), 'learning');
  assert.ok(wordsFor('co').includes(words[24]));
  assert.ok(!wordsFor('co').includes(words[19]));
});

test('Отбор пропускает все двадцать закрытых слов и заполняет очередь ранее добавленными', () => {
  const words = Array.from({ length: 42 }, (_, i) => ({ w: `word${i}`, t: `слово ${i}`, added: i + 1 }));
  for (const word of words.slice(0, 20)) {
    passModes(word, ['wt', 'wt']);
    countPracticeAnswer(word, 'storm', 'recall', practiceTime);
    countPracticeAnswer(word, 'storm', 'recall', practiceTime);
    countPracticeAnswer(word, 'mix', 'recall', practiceTime);
    countPracticeAnswer(word, 'mix', 'recall', practiceTime);
  }
  words[20].known = true;
  words[21].srs = { due: 0 };
  setWords(words);
  assert.deepEqual(wordsFor('wt'), words.slice(22));
  assert.ok(extraPlan('storm').steps.every(({ word }) => words.slice(22).some(entry => entry.w === word.w)));
  assert.ok(mixPlan('mix').steps.filter(({ word }) => !word.phrase).flatMap(({ word }) => word.group || [word]).every(word => words.slice(22).includes(word)));
});

test('Спринт и водопад подставляют следующее слово в той же партии после второго ответа', () => {
  for (const mode of ['sprint', 'fall']) {
    const words = Array.from({ length: 22 }, (_, i) => ({ w: `word${i}`, t: `слово ${i}`, added: i + 1 }));
    setWords(words);
    const game = wordGame(mode);
    const first = game.src[0];
    assert.deepEqual(game.src, words.slice(0, 20));
    game.right(first);
    game.next();
    assert.deepEqual(game.src, words.slice(0, 20));
    game.right(first);
    game.next();
    assert.deepEqual(game.src, words.slice(1, 21));
    for (const word of words.slice(1)) passModes(word, [mode, mode]);
    assert.equal(game.next(), undefined);
    const repeated = wordGame(mode);
    assert.equal(repeated.repeats.size, 10);
    assert.ok(repeated.src.every(word => repeated.repeats.has(word.w)));
  }
});

test('В греческом и арабском слово выучено после любых пяти разных тренировок, «Напиши слово» не обязательна', () => {
  const answers = [['wt', 'wt'], ['tw-choice', 'tw-choice'], ['au', 'au'], ['co', 'co'], ['lsel', 'lsel']];
  const study = (w, list) => {
    const word = { w, t: 'перевод' };
    list.forEach(([mode, question], i) => countPracticeAnswer(word, mode, question, 1000 + i));
    return word;
  };
  for (const w of ['ταξίδι', 'رِحْلَة']) {
    const four = study(w, answers.slice(0, 4));
    assert.equal(completedPracticeModes(four), 4);
    assert.equal(!!four.known, false);
    assert.equal(countPracticeAnswer(four, 'co', 'co', 2000), true);
    assert.equal(!!four.known, false, 'повтор той же тренировки не считается пятой');
    assert.equal(study(w, answers).knownByTraining, true);
    assert.equal(study(w, [...answers.slice(0, 4), ['tw', 'recall']]).knownByTraining, true);
  }
  for (const w of ['journey', 'yolculuk', 'Reise', 'джол']) {
    const word = study(w, answers);
    assert.equal(completedPracticeModes(word), 4);
    assert.equal(!!word.known, false, w);
  }
});

test('Греческое слово с пятью прежними зачётами становится изученным при загрузке, датой последнего зачёта', () => {
  const modes = Object.fromEntries(['wt', 'tw-choice', 'au', 'co', 'lsel'].map((m, i) => [m, [{ at: 1000 + i, question: m }]]));
  const words = { 'ταξίδι': { w: 'ταξίδι', t: 'путешествие', trained: { wt: true }, masteryPractice: { resetAt: 0, modes } } };
  restoreCompletedWords(words);
  assert.equal(words['ταξίδι'].knownByTraining, true);
  assert.equal(words['ταξίδι'].learnedAt, 1004);
});

test('Почти выученному греческому слову предлагаем любую новую тренировку', () => {
  setWords([{ w: 'ταξίδι', t: 'путешествие' }]);
  store.state.lang = 'el';
  startLearnedRound();
  for (const mode of ['wt', 'tw-choice', 'au', 'co']) markTrained('ταξίδι', mode);
  assert.match(learnedBlock(), /Почти выучено<[^]*ταξίδι[^]*верный ответ в тренировке, где этого слова ещё не было/);
  assert.doesNotMatch(learnedBlock(), /Напиши слово/);
  store.state.lang = 'en';
});
