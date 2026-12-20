import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeState } from '../security.js';
import { canPracticeWord, completedPracticeModes, countPracticeAnswer, restoreCompletedWords } from '../public/js/word-practice.js';
import { withTrainingReplay } from '../public/js/views/training-replay.js';
import { lastPhraseAttempt, phraseBuildComplete, recordPhraseAttempt, recordPhraseBuild } from '../public/js/phrase-builds.js';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
const { renderTrainings } = await import('../public/js/views/train.js');
const { setTrainingFooter } = await import('../public/js/views/mysets.js');
const { extraPlan, trainingCardContext, wordGame } = await import('../public/js/views/train-extra.js');
const { mixPlan } = await import('../public/js/views/train-mix.js');
const { markKnown, markTrained, bringReviewForward, dueWords, gradeCard, wordStatus, addSetWords, setWordsToAdd, setFocus, trainWords, wordsFor, dictPairs, finishMasteryCheck, masteryRetries } = await import('../public/js/game.js');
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
  assert.match(setTrainingFooter(['cat', 'dog', 'bird'], dictionary), /disabled/);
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

test('Меню отключает карточки без заданий и включает их, когда появляются подходящие слова', () => {
  const main = { querySelector: () => null };
  setWords([]);
  renderTrainings(main);
  assert.match(main.innerHTML, /<div class="train-card cards" role="link" aria-disabled="true">/);
  assert.match(main.innerHTML, /На сегодня больше нет заданий<\/em><span>Выберите другую тренировку или добавьте новые слова\./);
  assert.match(main.innerHTML, /<div class="train-card g-review" role="link" aria-disabled="true">/);
  assert.match(main.innerHTML, /<a class="train-card phrase" href="#train-phrase">/);
  setWords([{ w: 'cat', t: 'кот' }]);
  renderTrainings(main);
  assert.match(main.innerHTML, /<a class="train-card wt" href="#train-wt">/);
  assert.match(main.innerHTML, /<div class="train-card pairs" role="link" aria-disabled="true">/);
  setWords([{ w: 'cat', t: 'кот' }, { w: 'dog', t: 'собака' }]);
  renderTrainings(main);
  assert.match(main.innerHTML, /<a class="train-card pairs" href="#train-pairs">/);
});

test('Штурм позволяет получить два зачёта, когда оба типа заданий уже встречались', () => {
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
  assert.equal(extraPlan('storm'), null);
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

test('У карточки базового слова на C1 виден простой пример даже при длинном контексте из текста', () => {
  const word = { w: 'apple', t: 'яблоко', ctx: 'Everyone had an apple at the end of our long and exhausting walk.' };
  setWords([word]);
  store.state.placement = { en: { level: 'C1', manual: true } };
  assert.equal(trainingCardContext(word), 'I want an apple.');
  assert.equal(word.ctx, 'Everyone had an apple at the end of our long and exhausting walk.');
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

test('«Не помню» сохраняет отметки и назначает изученному слову повтор через 10 минут', () => {
  const now = Date.now();
  const credited = { w: 'cat', t: 'кот', trained: { wt: true, recall: true }, srs: { due: now, lapses: 0, ef: 2.5 } };
  const incomplete = { w: 'dog', t: 'собака', trained: { wt: true } };
  setWords([credited, incomplete]);
  gradeCard(credited.w, 0, now);
  gradeCard(incomplete.w, 0, now);
  assert.equal(credited.srs.due, now + 600000);
  assert.deepEqual(credited.trained, { wt: true, recall: true });
  assert.deepEqual(incomplete.trained, { wt: true });
  assert.equal(wordStatus(credited, now), 'learned');
  assert.equal(isTrailPracticed(credited), true);
  assert.equal(isTrailPracticed(incomplete), false);
});

test('После двух зачётов в каждой из трёх тренировок слово переходит на закрепление на сутки', () => {
  const word = { w: 'cat', t: 'кот', trained: {} };
  const now = 1000000;
  for (const [mode, questions] of [['wt', ['wt', 'wt']], ['storm', ['wt', 'recall']]]) {
    for (const q of questions) assert.equal(countPracticeAnswer(word, mode, q, now), true);
    assert.equal(canPracticeWord(word, mode, questions[0]), false);
  }
  assert.equal(completedPracticeModes(word), 2);
  assert.equal(countPracticeAnswer(word, 'co', 'co', now), true);
  assert.equal(wordStatus(word, now), 'learning');
  assert.equal(countPracticeAnswer(word, 'co', 'co', now), true);
  assert.equal(completedPracticeModes(word), 3);
  assert.equal(wordStatus(word, now), 'mastery');
  assert.deepEqual(word.masteryCheck, { at: now });
  assert.equal(word.srs, undefined);
  assert.equal(word.learnedAt, undefined);
  assert.equal(countPracticeAnswer(word, 'ctx', 'ctx', now), false);
  assert.equal(Object.keys(word.trained).filter(key => key.startsWith('pass:')).length, 6);
});

test('Ошибка при закреплении возвращает слово на написание, новая проверка доступна через сутки', () => {
  const now = 1_700_000_000_000, day = 86_400_000;
  const word = { w: 'cat', t: 'кот', trained: {} };
  for (const q of ['wt', 'tw-choice', 'pairs']) for (let i = 0; i < 2; i++) countPracticeAnswer(word, q, q, now);
  const trained = { ...word.trained };
  setWords([word]);
  assert.deepEqual(dueWords(now + day - 1), []);
  assert.deepEqual(trainWords(), []);
  assert.deepEqual(masteryRetries(), []);
  assert.equal(finishMasteryCheck(word.w, 'check', true, now + day - 1), false);
  assert.deepEqual(dueWords(now + day), [word]);
  assert.equal(finishMasteryCheck(word.w, 'check', false, now + day), true);
  assert.deepEqual(dueWords(now + 2 * day), []);
  assert.deepEqual(masteryRetries(), [word]);
  assert.equal(finishMasteryCheck(word.w, 'retry', false, now + day + 1), true);
  assert.equal(word.srs, undefined);
  assert.equal(finishMasteryCheck(word.w, 'retry', true, now + day + 2), true);
  assert.deepEqual(masteryRetries(), []);
  assert.equal(finishMasteryCheck(word.w, 'check', true, now + 2 * day + 1), false);
  assert.equal(finishMasteryCheck(word.w, 'check', true, now + 2 * day + 2), true);
  assert.equal(wordStatus(word, now + 2 * day + 2), 'learned');
  assert.equal(word.learnedAt, now + 2 * day + 2);
  assert.equal(word.srs.due, now + 3 * day + 2);
  assert.deepEqual(word.trained, trained);
  assert.equal(word.masteryCheck, undefined);
});

test('Выбор слова по переводу засчитывается отдельно от написания и выбора перевода', () => {
  const word = { w: 'cat', t: 'кот', trained: { recall: true, 'pass:tw:1': true, 'pass:tw:2': true } };
  setWords([word]);
  assert.deepEqual(wordsFor('tw', 'recall'), []);
  assert.deepEqual(wordsFor('tw-choice'), [word]);
  assert.equal(markTrained(word.w, 'tw-choice'), true);
  assert.deepEqual(wordsFor('tw-choice'), [word]);
  assert.equal(markTrained(word.w, 'tw-choice'), true);
  assert.deepEqual(wordsFor('tw-choice'), []);
  assert.equal(markTrained(word.w, 'tw-choice'), false);
  assert.equal(completedPracticeModes(word), 2);
  assert.deepEqual(wordsFor('wt'), [word]);
});

test('В карточках засчитывается только уверенный ответ, самостоятельное задание остаётся на выбор', () => {
  const word = { w: 'cat', t: 'кот', trained: {} };
  setWords([word]);
  gradeCard(word.w, 1);
  assert.deepEqual(word.trained, {});
  gradeCard(word.w, 2);
  assert.equal(word.srs, undefined);
  gradeCard(word.w, 2);
  assert.equal(completedPracticeModes(word), 1);
  assert.equal(markTrained(word.w, 'ctx'), true);
  assert.equal(markTrained(word.w, 'ctx'), true);
  assert.equal(completedPracticeModes(word), 2);
  assert.equal(word.srs, undefined);
  assert.equal(markTrained(word.w, 'wt'), true);
  assert.equal(markTrained(word.w, 'wt'), true);
  assert.ok(word.masteryCheck);
  assert.equal(word.srs, undefined);
});

test('Новый порог сохраняет изученные слова и учитывает старые отметки как первые ответы', () => {
  const base = { w: 'cat', t: 'кот', trained: {} };
  const srs = { due: 800000, reps: 2, ivl: 6, ef: 2.5 };
  const learned = { ...base, srs, learnedAt: 500000 };
  const legacy = { w: 'dog', t: 'собака', trained: { wt: true, tw: true, co: true, au: true } };
  restoreCompletedWords({ cat: learned, dog: legacy }, 1000000);
  assert.equal(learned.srs, srs);
  assert.equal(learned.learnedAt, 500000);
  assert.equal(legacy.srs, undefined);
  for (const [mode, q] of [['wt', 'wt'], ['tw', 'recall'], ['co', 'co']]) assert.equal(countPracticeAnswer(legacy, mode, q, 1000000), true);
  assert.deepEqual(legacy.masteryCheck, { at: 1000000 });
});

test('Синхронизация сохраняет зачёты из всех режимов и назначает закрепление после третьей пары', () => {
  const first = { lang: 'en', words: { cat: { w: 'cat', t: 'кот', trained: {} } } };
  const second = structuredClone(first);
  for (let i = 0; i < 2; i++) {
    countPracticeAnswer(first.words.cat, 'wt', 'wt');
    countPracticeAnswer(second.words.cat, 'ctx', 'ctx');
  }
  countPracticeAnswer(first.words.cat, 'co', 'co');
  countPracticeAnswer(first.words.cat, 'cards', 'recall');
  countPracticeAnswer(second.words.cat, 'co', 'co');
  countPracticeAnswer(second.words.cat, 'co', 'co');
  assert.ok(!first.words.cat.srs && !second.words.cat.srs);
  sanitizeState(second, first, 1000000);
  const cat = second.words.cat;
  assert.equal(Object.keys(cat.trained).filter(key => key.startsWith('pass:')).length, 7);
  assert.equal(completedPracticeModes(cat), 3);
  assert.deepEqual(cat.masteryCheck, { at: 1000000 });
  assert.equal(cat.srs, undefined);
});

test('Синхронизация не сбрасывает закрепление устаревшей копией', () => {
  const old = { lang: 'en', words: { cat: { w: 'cat', t: 'кот', masteryCheck: { at: 1 } } } };
  const current = structuredClone(old);
  current.words.cat.masteryCheck = { at: 86_400_001, retry: true };
  const stale = structuredClone(old);
  sanitizeState(stale, current);
  assert.deepEqual(stale.words.cat.masteryCheck, current.words.cat.masteryCheck);
  const completed = structuredClone(old);
  delete completed.words.cat.masteryCheck;
  completed.words.cat.learnedAt = 172_800_001;
  completed.words.cat.srs = { due: 259_200_001, last: 172_800_001 };
  sanitizeState(stale, completed);
  assert.equal(stale.words.cat.masteryCheck, undefined);
  assert.deepEqual(stale.words.cat.srs, completed.words.cat.srs);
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

test('Игры и урок-микс остаются в выбранном наборе, когда подходящие слова закончились', () => {
  const apple = { w: 'apple', t: 'яблоко', srs: { due: Date.now() + 86400000 } };
  setWords([apple]);
  setFocus('set:food');
  assert.deepEqual(wordGame('sprint').src, []);
  assert.deepEqual(wordGame('fall').src, []);
  assert.equal(mixPlan('mix'), null);
  setFocus(null);
  assert.ok(wordGame('sprint').src.length);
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
  markTrained('word24', 'wt');
  markTrained('word24', 'tw', 'recall');
  markTrained('word24', 'tw', 'recall');
  markTrained('word24', 'co');
  assert.ok(!wordsFor('wt').some(word => word.w === 'word19'));
  markTrained('word24', 'co');
  assert.ok(wordsFor('wt').some(word => word.w === 'word19'));
  assert.ok(!wordsFor('wt').some(word => word.w === 'word24'));
});
