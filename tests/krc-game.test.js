// Переход на игры «Дорога на Минги-Тау» и «Собери карту»: только в карачаево-балкарском, в новой вкладке
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KRC_GAME_URL, KRC_MAP_URL, krcGameCards } from '../public/js/krc-game.js';

test('карточки игр открывают их в новой вкладке', () => {
  assert.equal(KRC_GAME_URL, 'https://stokhch.github.io/kchr/game.html');
  assert.equal(KRC_MAP_URL, 'https://stokhch.github.io/kchr/map-game.html');
  const links = krcGameCards('krc').match(/<a [^>]*>/g);
  assert.equal(links.length, 2);
  [KRC_GAME_URL, KRC_MAP_URL].forEach((url, i) => {
    assert.ok(links[i].includes(`href="${url}"`));
    assert.match(links[i], /target="_blank" rel="noopener"/);
  });
});

test('в других языках карточек игр нет', () => {
  for (const id of ['en', 'tr', 'el', 'de', 'ar']) assert.equal(krcGameCards(id), '', id);
});

test('карточки стоят первыми среди тренировок', () => {
  assert.match(readFileSync(new URL('../public/js/views/train.js', import.meta.url), 'utf8'), /<div class="trainings">\$\{krcGameCards\(L\(\)\.id\)\}/);
});
