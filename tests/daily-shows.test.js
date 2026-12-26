import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeState } from '../security.js';
import { mergeShows, recordShow, showsToday } from '../public/js/daily-shows.js';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
const { renderTraining, renderTrainings } = await import('../public/js/views/train.js');
const { extraPlan, wordGame, crosswordWords } = await import('../public/js/views/train-extra.js');
const { mixPlan } = await import('../public/js/views/train-mix.js');
const { canShow, countShow, repeatWords, setFocus, wordsFor } = await import('../public/js/game.js');
const { LANGS } = await import('../public/js/lang.js');

const names = ['apple', 'cat', 'dog', 'bird', 'book', 'school', 'friend', 'home', 'water', 'bread', 'house', 'tree', 'milk', 'car', 'window', 'door', 'table'];
const main = { querySelector: () => null };
function start() {
  store.state = emptyState();
  store.save = () => {};
  store.state.words = Object.fromEntries(names.map((w, i) => [w, { w, t: LANGS.en.DICT.get(w), added: i + 1 }]));
  return Object.values(store.state.words);
}
const showTwice = (kind, words) => { for (const word of words) { countShow(kind, word); countShow(kind, word); } };

test('Показы считаются отдельно по тренировкам и языкам и обнуляются на следующий день', () => {
  const state = {};
  recordShow(state, 'en', 'wt', 'cat', '2026-12-26');
  recordShow(state, 'en', 'wt', 'cat', '2026-12-26');
  assert.equal(showsToday(state, 'en', 'wt', 'cat', '2026-12-26'), 2);
  assert.equal(showsToday(state, 'en', 'tw', 'cat', '2026-12-26'), 0);
  assert.equal(showsToday(state, 'de', 'wt', 'cat', '2026-12-26'), 0);
  assert.equal(showsToday(state, 'en', 'wt', 'cat', '2026-12-27'), 0);
  recordShow(state, 'en', 'wt', 'dog', '2026-12-27');
  assert.deepEqual(state.shown, { day: '2026-12-27', n: { 'en:wt:dog': 1 } });
});

test('Старый снимок с другого устройства не обнуляет показы за день', () => {
  const a = { day: '2026-12-26', n: { 'en:wt:cat': 2, 'en:wt:dog': 1 } }, b = { day: '2026-12-26', n: { 'en:wt:cat': 1, 'en:tw:cat': 1 } };
  assert.deepEqual(mergeShows(a, b).n, { 'en:wt:cat': 2, 'en:wt:dog': 1, 'en:tw:cat': 1 });
  assert.equal(mergeShows(a, { day: '2026-12-25', n: { 'en:wt:bird': 2 } }).n['en:wt:bird'], undefined);
  assert.equal(mergeShows({ day: 'x' }, { day: '9999-01-01', n: {} }, '2026-12-27'), undefined);
  const next = { ...emptyState() };
  sanitizeState(next, { ...emptyState(), shown: a }, Date.parse('2026-12-26T12:00:00Z'));
  assert.deepEqual(next.shown, a);
});

test('Слова, показанные сегодня дважды, не попадают ни в отбор, ни в добор до десяти', () => {
  const plans = { storm: extraPlan, ctx: extraPlan, mix: mixPlan, lsel: mixPlan, pairs: mixPlan, speak: mixPlan };
  for (const [kind, plan] of Object.entries(plans)) {
    const words = start();
    showTwice(kind, words.slice(0, 13));
    const steps = plan(kind).steps.filter(({ word }) => !word.phrase).flatMap(({ word }) => word.group || [word]);
    assert.ok(steps.length && steps.every(({ w }) => names.slice(13).includes(w)), kind);
  }
  for (const kind of ['wt', 'tw-choice', 'au', 'co', 'sprint', 'fall', 'cross']) {
    const words = start();
    showTwice(kind, words.slice(0, 13));
    assert.equal(wordsFor(kind).length, 4, kind);
    assert.deepEqual(repeatWords(kind, wordsFor(kind)), [], kind);
  }
  const words = start();
  showTwice('cross', words.slice(0, 13));
  assert.ok(crosswordWords().every(({ key }) => names.slice(13).includes(key)));
  countShow('wt', words[0]);
  assert.equal(wordsFor('wt').at(-1).w, names[0]);
});

test('Игра показывает каждое слово не больше двух раз и заканчивается', () => {
  for (const kind of ['sprint', 'fall']) {
    start();
    const game = wordGame(kind), seen = {};
    for (let item = game.next(), i = 0; item; item = game.next()) {
      seen[item.w] = (seen[item.w] || 0) + 1;
      if (i++ % 3) game.right(item); else game.wrong(item);
      assert.ok(i < 100);
    }
    assert.deepEqual(Object.values(seen), names.map(() => 2), kind);
  }
});

test('Когда слова на сегодня закончились, карточка и страница тренировки объясняют почему', () => {
  const words = start();
  const card = kind => main.innerHTML.split(`train-card ${kind}"`)[1].split('train-card')[0];
  showTwice('wt', words.slice(0, 13));
  renderTrainings(main);
  assert.match(card('wt'), /4 слова готово, остальные на сегодня пройдены/);
  assert.match(card('tw'), /17 слов готово</);
  showTwice('wt', words.slice(13));
  renderTrainings(main);
  assert.match(card('wt'), /aria-disabled="true"[^]*На сегодня здесь всё[^]*Продолжим завтра/);
  renderTraining(main, 'wt');
  assert.match(main.innerHTML, /На сегодня здесь всё/);
  assert.doesNotMatch(main.innerHTML, /Доступно/);
  store.state.shown.day = '2020-01-01';
  assert.ok(canShow('wt', words[0]));
  setFocus('trail:food.0');
});
