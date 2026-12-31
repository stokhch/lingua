import test from 'node:test';
import assert from 'node:assert/strict';
import { snowOn, isWinter, snowHtml, FLAKES } from '../public/js/snow.js';

const winter = new Date(2026, 11, 31), summer = new Date(2026, 6, 1);

test('Снег идёт только с декабря по февраль', () => {
  const months = Array.from({ length: 12 }, (_, m) => m).filter(m => isWinter(new Date(2027, m, 15)));
  assert.deepEqual(months, [0, 1, 11]);
  assert.equal(snowOn('home', {}, summer), false);
});

test('Снега нет на уроках и тренировках и если его выключили в профиле', () => {
  assert.equal(snowOn('home', {}, winter), true);
  assert.equal(snowOn('auth', null, winter), true);
  for (const v of ['train', 'lesson', 'read', 'exam']) assert.equal(snowOn(v, {}, winter), false);
  assert.equal(snowOn('home', { noSnow: true }, winter), false);
});

test('Снежинки рисуются кодом, без картинок и запросов', () => {
  const html = snowHtml();
  assert.equal(html.match(/<i /g).length, FLAKES);
  assert.doesNotMatch(html, /url\(|<img|https?:/);
});
