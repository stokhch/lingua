import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, SETS, SET_INFO } from '../public/js/data/de/dictionary.js';
import { TEXTS } from '../public/js/data/de/texts.js';
import { COURSES, ALL_LESSONS } from '../public/js/data/de/grammar.js';
import { trackContent } from '../public/js/trail.js';
import { shelfOf } from '../public/js/materials.js';
import { makeItem } from '../public/js/grammar-drill.js';

const TOKEN = /[A-Za-zÄÖÜäöüßé’'-]+/g;
const NAMES = new Set(['Anna', 'Jonas', 'Novak', 'Sara', 'Schulz', 'Julia', 'Weber', 'Tim', 'Lena', 'Paul', 'Thomas']);
const exam = TEXTS.filter(t => t.id.startsWith('de-l-b1-'));
const b1 = trackContent({ id: 'de', SETS, SET_INFO, TEXTS, COURSES, ALL_LESSONS }).B1;

test('Экзамен B1: тексты в формате DTZ/ÖIF — B1, перевод по абзацам, все слова переводятся, есть урок с заданиями', () => {
  assert.ok(exam.length >= 12, `текстов ${exam.length}`);
  for (const t of exam) {
    assert.equal(t.level, 'B1', t.id);
    assert.equal(t.topic, 'Экзамен B1', t.id);
    assert.ok(['reading', 'dialogs'].includes(shelfOf(t)), t.id);
    assert.ok(b1.texts.some(x => x.id === t.id), `${t.id} в тропе B1`);
    assert.ok(/[а-яё]/i.test(t.translation) && !/[а-яё]/i.test(t.body), t.id);
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, `${t.id}: абзацы перевода`);
    assert.ok(ALL_LESSONS.some(l => l.id === t.lesson), `${t.id}: урок ${t.lesson}`);
    const miss = t.body.match(TOKEN).filter(w => !NAMES.has(w) && !lookup(w).translation && w.split('-').some(p => p && !lookup(p).translation));
    assert.deepEqual(miss, [], t.id);
  }
});

test('Экзамен B1: курс DTZ/ÖIF — все части экзамена, в тропе B1, ссылки только на официальные сайты', () => {
  const course = COURSES.find(c => c.id === 'de-dtz');
  assert.ok(course && course.level === 'B1');
  for (const id of ['format', 'hoeren-1', 'hoeren-2', 'lesen-1', 'lesen-2', 'lesen-3', 'schreiben', 'sprechen', 'oeif']) {
    const l = course.lessons.find(x => x.id === `de-dtz-${id}`);
    assert.ok(l, id);
    assert.ok(b1.lessons.some(x => x.id === l.id), l.id);
    assert.ok(l.exercises.length >= 10, l.id);
    for (const ex of l.exercises) if (ex.type === 'choice') {
      assert.ok(ex.options.includes(ex.a), `${l.id}: ${ex.q}`);
      assert.equal(new Set(ex.options).size, ex.options.length, `${l.id}: ${ex.q}`);
    }
    for (const [, href] of l.theory.matchAll(/href="(https?:[^"]+)"/g)) {
      assert.match(href, /^https:\/\/(www\.goethe\.de|www\.bamf\.de|www\.integrationsfonds\.at|sprachportal\.at)\//, `${l.id}: ${href}`);
    }
    // ссылки на тексты библиотеки ведут на существующие тексты
    for (const [, id] of l.theory.matchAll(/href="#read-([\w-]+)"/g)) assert.ok(TEXTS.some(t => t.id === id), `${l.id}: ${id}`);
  }
  // аудирование: в каждом задании Hören есть текст для озвучки
  for (const id of ['de-dtz-hoeren-1', 'de-dtz-hoeren-2']) {
    const l = course.lessons.find(x => x.id === id);
    for (const ex of l.exercises) assert.ok(ex.audio && ex.audio.length > 40 && !/[а-яё]/i.test(ex.audio), `${id}: ${ex.q}`);
  }
});

test('Экзамен B1: задание Hören в тренировке сохраняет озвучку и не превращается в «собери фразу»', () => {
  const l = ALL_LESSONS.find(x => x.id === 'de-dtz-hoeren-1');
  const ex = l.exercises[0];
  assert.equal(makeItem(l, ex, 'form').audio, ex.audio);
  assert.equal(makeItem(l, ex, 'build'), null);
  assert.equal(makeItem(l, ex, 'spot'), null);
});

test('Пробные тесты на гражданство: 33 вопроса (Германия) и 18 (Австрия), 4 варианта, без повторов вопросов курса', () => {
  for (const [id, n, course] of [['de-einb-probe', 33, 'de-einb'], ['de-stb-at-probe', 18, 'de-stb-at']]) {
    const l = ALL_LESSONS.find(x => x.id === id);
    assert.ok(l, id);
    assert.equal(l.exercises.length, n, id);
    assert.ok(b1.lessons.some(x => x.id === id), id);
    const others = new Set(ALL_LESSONS.filter(x => x.course === course && x.id !== id).flatMap(x => x.exercises.map(e => e.q)));
    for (const ex of l.exercises) {
      assert.equal(ex.type, 'choice');
      assert.equal(ex.options.length, 4, ex.q);
      assert.equal(new Set(ex.options).size, 4, ex.q);
      assert.ok(ex.options.includes(ex.a), ex.q);
      assert.ok(!others.has(ex.q), `повтор: ${ex.q}`);
    }
    // верный ответ стоит на разных местах, а не всегда первым
    assert.ok(new Set(l.exercises.map(ex => ex.options.indexOf(ex.a))).size >= 3, id);
  }
});
