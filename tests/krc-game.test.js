// Переход на игру «Дорога на Минги-Тау»: только в карачаево-балкарском, в новой вкладке
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KRC_GAME_URL, krcGameCard } from '../public/js/krc-game.js';

test('карточка игры открывает её в новой вкладке', () => {
  const html = krcGameCard('krc');
  assert.equal(KRC_GAME_URL, 'https://stokhch.github.io/kchr/game.html');
  assert.ok(html.includes(`href="${KRC_GAME_URL}"`));
  assert.match(html, /target="_blank" rel="noopener"/);
});

test('в других языках карточки игры нет', () => {
  for (const id of ['en', 'tr', 'el', 'de', 'ar']) assert.equal(krcGameCard(id), '', id);
});

test('карточка стоит первой среди тренировок', () => {
  assert.match(readFileSync(new URL('../public/js/views/train.js', import.meta.url), 'utf8'), /<div class="trainings">\$\{krcGameCard\(L\(\)\.id\)\}/);
});
