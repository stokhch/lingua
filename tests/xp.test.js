import test from 'node:test';
import assert from 'node:assert/strict';

// game.js тянет браузерные модули — даём им минимальное окружение
// заглушка DOM: любой доступ к свойству или вызов возвращает ту же заглушку
const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;
const { store, emptyState } = await import('../public/js/store.js');
const { addXp, finishTraining, recordAnswer, todayXp } = await import('../public/js/game.js');

test('Дневная цель нового ученика — 200 XP', () => {
  assert.equal(emptyState().goal, 200);
});

// Регрессия: addXp падал с ReferenceError (переменная goal использовалась до объявления),
// и тренировки останавливались после первого верного ответа.
test('addXp начисляет опыт без ошибок, в том числе при выполнении дневной цели', () => {
  store.state = emptyState();
  store.save = () => {};
  store.state.goal = 5;
  assert.doesNotThrow(() => addXp(2));
  assert.doesNotThrow(() => addXp(4, 'тренировка'));
  assert.equal(store.state.xp, 6);
  assert.equal(todayXp(), 6);
});

test('Раунд без верных ответов не даёт XP и зачёт дневного плана', () => {
  store.state = emptyState();
  store.save = () => {};
  recordAnswer(false);
  recordAnswer(false);
  assert.equal(todayXp(), 0);
  assert.equal(finishTraining(0, 2, 'tw'), 0);
  assert.equal(store.state.xp, 0);
  assert.equal(store.state.stats.trainings, 1);
  assert.equal(store.state.plans?.en?.log?.train, undefined);
  assert.equal(finishTraining(1, 2, 'tw'), 0);
  assert.equal(todayXp(), 0, 'один правильный ответ не удваивается бонусом раунда');
  assert.equal(store.state.plans.en.log.train, 1);
  assert.equal(finishTraining(2, 3, 'tw'), 1);
  assert.equal(todayXp(), 1);
});

test('Слова «Знаю» не попадают в тренировки и во встроенный запас слов', async () => {
  const G = await import('../public/js/game.js');
  store.state = emptyState();
  store.save = () => {};
  for (const [w, t] of [['apple', 'яблоко'], ['dog', 'собака'], ['house', 'дом'], ['water', 'вода'], ['book', 'книга']]) G.addWord(w, t);
  G.markKnown ? G.markKnown('dog') : (store.state.words.dog.known = Date.now());
  store.state.words.house.known = Date.now();
  const train = G.trainWords().map(w => w.w);
  assert.ok(!train.includes('dog') && !train.includes('house'));
  for (const k of G.TRAININGS) assert.ok(!G.wordsFor(k).some(w => w.known), k);
  assert.ok(!G.dictPairs().some(([w]) => w === 'dog' || w === 'house'), 'спринт, водопад, кроссворд и варианты ответа');
  assert.ok(G.dictPairs().some(([w]) => w === 'apple'));
});

test('Отметка «Я знаю» убирает словарную форму из карточек, игр, вариантов ответа и добавления набора', async () => {
  const G = await import('../public/js/game.js');
  const { LANGS } = await import('../public/js/lang.js');
  for (const [id, variant, canonical] of [
    ['ar', 'كتاب', 'كِتَاب'], ['el', 'μηλο', 'μήλο'], ['en', 'cats', 'cat'], ['krc', 'юйле', 'юй']
  ]) {
    store.state = { ...emptyState(), lang: id, words: {
      [variant]: { w: variant, t: 'известно', known: 1 },
      [canonical]: { w: canonical, t: 'перевод', srs: { due: 0 } }
    } };
    assert.ok(LANGS[id].DICT.has(canonical));
    assert.ok(!G.dictPairs().some(([w]) => w === canonical), id);
    assert.deepEqual(G.studyWords(), [], id);
    assert.deepEqual(G.dueWords(), [], id);
    delete store.state.words[canonical];
    assert.equal(G.setWordsToAdd([canonical], LANGS[id].DICT).size, 0, id);
    G.unmarkKnown(variant);
    assert.ok(G.dictPairs().some(([w]) => w === canonical), id);
  }
});

test('Фраза, отмеченная «Я знаю», исключается целиком, не скрывая новые слова из других фраз', async () => {
  const G = await import('../public/js/game.js');
  store.state = { ...emptyState(), words: { 'good morning': { w: 'good morning', t: 'доброе утро', known: 1 } } };
  const fresh = { en: 'Good morning, friend.' };
  assert.deepEqual(G.freshPhrases([{ en: 'Good morning!' }, fresh]), [fresh]);
});

test('Отметка «Я знаю» не объединяет разные названия с цифрами', async () => {
  const G = await import('../public/js/game.js');
  store.state = { ...emptyState(), words: {
    word1: { w: 'word1', t: 'первая версия', known: 1 },
    word2: { w: 'word2', t: 'вторая версия' }
  } };
  assert.deepEqual(G.studyWords().map(w => w.w), ['word2']);
});
