import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { badgeSummary } from '../public/js/badge-summary.js';

const L = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id, title: id.toUpperCase() }));

test('Сводка достижений: пока ничего нет', () => {
  const s = badgeSummary(L, {});
  assert.deepEqual([s.got, s.total, s.recent.length, s.next.id], [0, 6, 0, 'a']);
});

test('Сводка достижений: последние сначала, не больше четырёх, следующее — первое неполученное', () => {
  const s = badgeSummary(L, { a: 100, c: 300, d: 200, e: 50, f: 400 });
  assert.equal(s.got, 5);
  assert.deepEqual(s.recent.map(b => b.id), ['f', 'c', 'd', 'a']);
  assert.equal(s.next.id, 'b');
});

test('Сводка достижений: старые записи без времени и всё получено', () => {
  const s = badgeSummary(L.slice(0, 3), { a: true, b: 10, c: true });
  assert.deepEqual(s.recent.map(b => b.id), ['b', 'a', 'c']);
  assert.equal(s.next, null);
  assert.equal(badgeSummary(L, { toString: 1 }).got, 0);
  assert.equal(badgeSummary(L, { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 }, Infinity).recent.length, 6);
});

test('Главная показывает блок достижений со ссылкой на профиль', () => {
  const app = fs.readFileSync(new URL('../public/js/app.js', import.meta.url), 'utf8');
  assert.match(app, /homeBadges\(\)/);
  assert.match(app, /href="#profile-badges"/);
  assert.match(app, /param === 'badges'/);
});
