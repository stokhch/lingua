import test from 'node:test';
import assert from 'node:assert/strict';
import { asKnown, unKnown, wordStatus, wordCounts, TRAININGS } from '../public/js/stats.js';
import { buildTrail, CHEST_XP } from '../public/js/trail.js';

test('«Уже знаю»: слово уходит из тренировок и повторений, без learnedAt', () => {
  const now = 1_700_000_000_000;
  const w = { w: 'cat', t: 'кошка', added: now, trained: { wt: true }, srs: null };
  const k = asKnown(w, now);
  assert.equal(wordStatus(k, now), 'known');
  assert.equal(k.srs, null, 'нет карточки — не придёт на повторение');
  assert.deepEqual(k.trained, {}, 'не попадёт в тренировки новых слов');
  assert.equal(k.known, now);
  assert.equal(k.learnedAt, undefined);
  const c = wordCounts({ cat: k }, now);
  assert.equal(c.marked, 1);
  assert.equal(c.trained, 0);
  assert.equal(wordStatus(k, now + 10 ** 12), 'known', 'и через годы не станет «пора повторить»');
});

test('Отметку «знаю» можно снять: прогресс возвращается как был', () => {
  const srs = { due: 5, ivl: 30, ef: 2.5, reps: 4, lapses: 0, last: 1 };
  const learned = { w: 'dog', t: 'собака', trained: Object.fromEntries(TRAININGS.map(k => [k, true])), srs };
  const back = unKnown(asKnown(learned));
  assert.deepEqual(back, learned);
  const fresh = { w: 'fox', t: 'лиса', trained: {}, srs: null };
  const b2 = unKnown(asKnown(fresh));
  assert.equal(wordStatus(b2), 'new');
  assert.equal(b2.known, undefined);
  assert.equal(b2.was, undefined);
  // старый формат: known вместе с srs — тоже «знаю», снятие отправляет слово в изучение
  const old = { w: 'owl', t: 'сова', trained: { wt: true, tw: true, au: true, co: true }, srs, known: 1 };
  assert.equal(wordStatus(old), 'known');
  assert.equal(wordStatus(unKnown(old)), 'new');
});

test('«Уже знаю» не даёт XP: сундук после пропущенных шагов пуст', () => {
  const lang = { id: 'xx', SETS: { b: ['b1', 'b2', 'b3', 'b4', 'b5'] }, SET_INFO: { b: { title: 'Бета' } }, TEXTS: [], ALL_LESSONS: [] };
  const known = Object.fromEntries(lang.SETS.b.map(w => [w, asKnown({ w, t: w, trained: {}, srs: null })]));
  const k = buildTrail(lang, { words: known }).chapters[0].items;
  assert.equal(k[0].done, true);
  assert.equal(k[0].skipped, true);
  assert.equal(k[1].type, 'chest');
  assert.equal(k[1].ready, true);
  assert.equal(k[1].xp, 0);
  const studied = Object.fromEntries(lang.SETS.b.map(w => [w, { srs: { due: 0 }, trained: {} }]));
  const s = buildTrail(lang, { words: studied }).chapters[0].items;
  assert.equal(s[0].skipped, false);
  assert.equal(s[1].xp, CHEST_XP);
});
