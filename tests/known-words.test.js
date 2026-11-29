import test from 'node:test';
import assert from 'node:assert/strict';
import { asKnown, wordStatus, wordCounts, TRAININGS } from '../public/js/stats.js';

const DAY = 86400000;

test('«Уже знаю»: новое слово сразу становится изученным, без отметки learnedAt', () => {
  const now = 1_700_000_000_000;
  const w = { w: 'cat', t: 'кошка', added: now, trained: {}, srs: null };
  const k = asKnown(w, now);
  assert.equal(wordStatus(k, now), 'learned');
  assert.ok(TRAININGS.every(t => k.trained[t]));
  assert.equal(k.known, now);
  assert.equal(k.learnedAt, undefined, 'отмеченные слова не считаются выученными за день');
  assert.ok(k.srs.due - now >= 3 * DAY, 'первое повторение — не раньше чем через несколько дней');
  assert.equal(wordCounts({ cat: k }, now).known, 1);
  assert.equal(wordStatus(k, k.srs.due + 1), 'due', 'потом слово приходит на повторение');
});

test('«Уже знаю» не трогает слово, которое уже на повторениях', () => {
  const srs = { due: 5, ivl: 30, ef: 2.5, reps: 4, lapses: 0, last: 1 };
  const w = { w: 'dog', t: 'собака', trained: {}, srs };
  assert.equal(asKnown(w), w);
});
