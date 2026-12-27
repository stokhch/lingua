import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= { addEventListener() {}, dispatchEvent() {} };
const { studentsView, metric } = await import('../public/js/views/students.js');
import { studentsList, languagesOf, currentStreak, viewerDay } from '../students.js';

const now = Date.parse('2026-03-10T12:00:00Z');
const weekXp = s => s?.week || 0;
const users = {
  a: { id: 'a', name: 'Аня', email: 'a@x.ru', createdAt: 1, state: { xp: 300, week: 40, streak: 3, lastActive: '2026-03-10', lang: 'en', words: { cat: { srs: {} }, dog: {} }, readTexts: { t1: 1 }, placement: { en: { level: 'B1' } },
    byLang: { tr: { words: { ev: {} }, readTexts: {} }, el: { words: {}, readTexts: {} } } } },
  b: { id: 'b', name: 'Боря', email: 'b@x.ru', state: { xp: 50, week: 90, streak: 7, lastActive: '2026-03-01' } },
  c: { id: 'c', name: 'Вера', email: 'c@x.ru', state: { xp: 999, week: 500, hideFromAll: true } },
  d: { id: 'd', name: 'Гоша', email: 'd@x.ru', state: null }
};

test('список: без e-mail и id, скрывшиеся не видны другим, сортировка по неделе', () => {
  const r = studentsList(users, 'a', weekXp, now);
  assert.deepEqual(r.students.map(s => s.name), ['Боря', 'Аня', 'Гоша']);
  assert.equal(r.total, 3);
  for (const s of r.students) { assert.ok(!('email' in s) && !('id' in s)); }
  assert.equal(r.students.find(s => s.name === 'Аня').me, true);
  assert.equal(JSON.stringify(r).includes('@'), false);
});

test('скрывшийся видит себя в списке', () => {
  const r = studentsList(users, 'c', weekXp, now);
  const me = r.students.find(s => s.me);
  assert.equal(me.name, 'Вера'); assert.equal(me.hidden, true);
});

test('стрик обнуляется, если давно не занимался', () => {
  assert.equal(currentStreak(users.a.state, now), 3);
  assert.equal(currentStreak(users.b.state, now), 0);
});

test('языки: текущий первым, пустые без занятий не показываются', () => {
  const l = languagesOf(users.a.state);
  assert.deepEqual(l.map(x => x.id), ['en', 'tr']);
  assert.deepEqual(l[0], { id: 'en', words: 2, known: 1, texts: 1, level: 'B1' });
  assert.deepEqual(languagesOf(null), []);
});

test('опыт, выученные и добавленные слова считаются по языкам за день, неделю и месяц', () => {
  const at = d => Date.parse(d), got = d => ({ known: true, knownByTraining: true, srs: null, learnedAt: at(d), added: at('2026-01-01') });
  const l = languagesOf({ lang: 'en', words: { a: got('2026-03-10T01:00:00Z'), b: { known: 1, added: at('2026-03-09T23:00:00Z') }, c: got('2026-02-20') }, byLang: { tr: { words: { ev: {} } } },
    days: { '2026-03-10': { x: { en: 10, tr: 5 } }, '2026-03-04': { x: { tr: 7 } }, '2026-03-03': { x: { tr: 100 } }, '2026-01-01': { x: { tr: 1000 } } } }, now);
  assert.deepEqual(l.map(({ id, known, x, k, a }) => ({ id, known, x, k, a })), [
    { id: 'en', known: 2, x: [10, 10, 10, 10], k: [1, 1, 2], a: [0, 1, 1] },
    { id: 'tr', known: 0, x: [5, 12, 112, 1112], k: undefined, a: undefined }]);
});

test('день берётся по часам смотрящего, неверный заменяется на UTC', () => {
  const q = o => viewerDay(new URLSearchParams(o), now), utc = { date: '2026-03-10', start: Date.parse('2026-03-10T00:00:00Z') };
  const start = Date.parse('2026-03-10T14:00:00Z');
  assert.deepEqual(q({ date: '2026-03-11', day: start }), { date: '2026-03-11', start });
  for (const bad of [{}, { date: '2020-01-01', day: 5 }, { date: 'x', day: start }, { date: '2026-03-10', day: 'x' }]) assert.deepEqual(q(bad), utc);
});

test('выбор языка, показателя и периода: кто в списке, числа и порядок', () => {
  const L = (id, words, x, more = {}) => ({ id, words, x, known: 0, texts: 0, level: null, ...more });
  const all = [
    { name: 'Аня', x: [0, 900, 900], xp: 900, streak: 1, langs: [L('en', 50, [0, 890, 890, 890], { known: 9, k: [0, 1, 9] }), L('tr', 5, [0, 10, 10, 10])] },
    { name: 'Боря', x: [40, 100, 100], xp: 2000, streak: 2, langs: [L('tr', 3, [40, 100, 100, 2000], { known: 2, k: [2, 2, 2], a: [3, 3, 3] })] },
    { name: 'Вера', x: [5, 500, 500], xp: 500, streak: 3, langs: [L('tr', 0), L('en', 9, [5, 500, 500, 500])] }
  ];
  const names = v => studentsView(all, { sort: 'xp', period: 'week', lang: 'all', q: '', ...v }).map(s => s.name);
  assert.deepEqual(names({}), ['Аня', 'Вера', 'Боря']);
  assert.deepEqual(names({ period: 'day' }), ['Боря', 'Вера', 'Аня']);
  assert.deepEqual(names({ period: 'all' }), ['Боря', 'Аня', 'Вера']);
  assert.deepEqual(names({ lang: 'tr' }), ['Боря', 'Аня']);
  assert.deepEqual(names({ lang: 'tr', sort: 'words', period: 'all' }), ['Аня', 'Боря']);
  assert.deepEqual(names({ sort: 'known', period: 'week' }), ['Боря', 'Аня', 'Вера']);
  assert.deepEqual(names({ sort: 'known', period: 'all' }), ['Аня', 'Боря', 'Вера']);
  assert.deepEqual(names({ sort: 'streak' }), ['Вера', 'Боря', 'Аня']);
  assert.deepEqual(names({ lang: 'en', q: 'ве' }), ['Вера']);
  assert.equal(metric(all[1], { sort: 'xp', period: 'all', lang: 'tr' }), 2000);
  assert.equal(metric(all[1], { sort: 'words', period: 'day', lang: 'tr' }), 3);
  assert.equal(metric(all[0], { sort: 'words', period: 'day', lang: 'tr' }), 0);
});
