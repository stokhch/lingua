import test from 'node:test';
import assert from 'node:assert/strict';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;

const { store, emptyState } = await import('../public/js/store.js');
const { checkRecall, hasTwin, recallGrade, spelling } = await import('../public/js/recall-check.js');
await import('../public/js/views/train.js'); // общая с train-extra.js циклическая загрузка начинается отсюда
const { trainingGap } = await import('../public/js/views/train-extra.js');
const { LANGS } = await import('../public/js/lang.js');

const useLang = id => { store.state = emptyState(); store.state.lang = id; };
const entry = (id, w) => { useLang(id); return { w, t: LANGS[id].DICT.get(w) }; };

test('Регистр, артикль, знаки препинания и огласовки не мешают верному ответу', () => {
  assert.equal(checkRecall(' Apple ', entry('en', 'apple')), 'exact');
  assert.equal(checkRecall('to go', entry('en', 'go')), 'exact');
  assert.equal(checkRecall('das Haus', entry('de', 'haus')), 'exact');
  assert.equal(checkRecall('how are you', { w: 'how are you?', t: 'как дела?' }), 'exact');
  assert.equal(checkRecall('كتاب', entry('ar', 'كِتَاب')), 'exact');
});

test('Ответ без диакритики засчитывается, одна опечатка отмечается отдельно', () => {
  assert.equal(checkRecall('gunes', entry('tr', 'güneş')), 'close');
  assert.equal(checkRecall('σπιτι', entry('el', 'σπίτι')), 'close');
  const word = entry('en', 'journey');
  for (const typed of ['journy', 'journeyy', 'jorney', 'joruney']) assert.equal(checkRecall(typed, word), 'typo', typed);
  assert.equal(checkRecall('jorny', word), 'wrong');
});

test('Другое настоящее слово и ошибка в коротком слове — не опечатка', () => {
  assert.equal(checkRecall('horse', entry('en', 'house')), 'wrong');
  assert.equal(checkRecall('cap', entry('en', 'cat')), 'wrong');
  assert.equal(checkRecall('', entry('en', 'cat')), 'wrong');
});

test('Слово с тем же переводом — синоним, в том числе из личного словаря', () => {
  const word = { w: 'begin', t: 'начинать' };
  useLang('en');
  assert.equal(checkRecall('start', word), 'synonym');
  assert.equal(checkRecall('zzstart', word, { own: [{ w: 'zzstart', t: 'начинать' }] }), 'synonym');
});

test('В предложении подходит и форма, и словарное слово', () => {
  const word = entry('en', 'go');
  for (const typed of ['went', 'go']) assert.equal(checkRecall(typed, word, { form: 'went' }), 'exact');
  assert.equal(checkRecall('went', word), 'wrong');
});

test('Оценку графика определяет ответ: подсказка и опечатка — «Трудно»', () => {
  assert.deepEqual(['exact', 'close', 'typo', 'wrong'].map(r => recallGrade(r)), [2, 2, 1, 0]);
  assert.deepEqual(['exact', 'close', 'typo', 'wrong'].map(r => recallGrade(r, true)), [1, 1, 1, 0]);
});

test('Собственное слово всегда узнаётся, а пропуск закрывает его в предложении — во всех языках', () => {
  for (const lang of Object.values(LANGS)) {
    useLang(lang.id);
    for (const [w, t] of lang.DICT) assert.equal(checkRecall(w, { w, t }), 'exact', `${lang.id}: ${w}`);
    let gaps = 0;
    for (const w of lang.SETS[lang.firstSet].slice(0, 20)) {
      const gap = trainingGap({ w, t: lang.DICT.get(w) });
      if (!gap) continue;
      gaps++;
      for (const { at, form } of gap.spans) assert.equal(gap.sentence.slice(at, at + form.length), form);
    }
    assert.ok(gaps >= 10, `${lang.id}: ${gaps}`);
  }
});

test('Дефис писать не обязательно', () => {
  const word = entry('en', 'grown-up');
  for (const typed of ['grown-up', 'grown up', 'grownup', 'a grown up']) assert.equal(checkRecall(typed, word), 'exact', typed);
  for (const typed of ['grown-up', 'grown up', 'grownup']) assert.equal(spelling(typed, word.w), 'exact', typed);
  assert.equal(spelling('grown', word.w), '');
  assert.equal(spelling('icecream', 'ice cream'), '', 'пробел в слове без дефиса по-прежнему важен');
});

test('Если перевод подходит к двум словам, нужна подсказка, какое из них ждём', () => {
  const word = entry('en', 'grown-up');
  assert.equal(hasTwin(word), true);
  assert.equal(hasTwin(entry('en', 'adult')), true);
  assert.equal(checkRecall('adult', word), 'synonym');
  assert.equal(hasTwin({ w: 'zzword', t: 'неведомое' }), false);
  assert.equal(hasTwin({ w: 'zzword', t: 'неведомое' }, [{ w: 'zzother', t: 'неведомое' }]), true);
});
