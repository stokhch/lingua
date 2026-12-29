// Переход на Лингвабит в окне выбора языка: ссылка, а не ещё один изучаемый язык
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LINGVABIT_URL, lingvabitCard } from '../public/js/lingvabit.js';

test('карточка «01» открывает Лингвабит в новой вкладке', () => {
  const html = lingvabitCard();
  assert.equal(new URL(LINGVABIT_URL).protocol, 'https:');
  assert.ok(html.includes(`href="${LINGVABIT_URL}"`));
  assert.match(html, /target="_blank" rel="noopener"/);
  assert.match(html, /<span class="code">01<\/span>/);
  assert.doesNotMatch(html, /data-l=/, 'не переключает изучаемый язык');
});

test('карточка стоит в окне выбора языка', () => {
  assert.match(readFileSync(new URL('../public/js/app.js', import.meta.url), 'utf8'), /\$\{lingvabitCard\(\)\}<\/div>/);
});
