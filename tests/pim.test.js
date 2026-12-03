import test from 'node:test';
import assert from 'node:assert/strict';
import { satiety, fedStreak, fedDays } from '../public/js/pim.js';
import { dayKey } from '../public/js/stats.js';

const now = new Date('2026-11-26T15:00:00');
const key = o => dayKey(new Date(now.getTime() + o * 86400000));

test('Новый ученик: Кирпи просто голоден, а не «очень голоден»', () => {
  const s = satiety({}, 50, now);
  assert.equal(s.state, 'hungry');
  assert.equal(s.apples, 0);
  assert.equal(s.left, 50);
});

test('Сытость растёт с опытом: яблоки и состояния', () => {
  assert.equal(satiety({ [key(0)]: 10 }, 50, now).apples, 1);
  assert.equal(satiety({ [key(0)]: 10 }, 50, now).state, 'snack');
  assert.equal(satiety({ [key(0)]: 30 }, 50, now).state, 'almost');
  const full = satiety({ [key(0)]: 50 }, 50, now);
  assert.deepEqual([full.state, full.apples, full.left, full.part], ['full', 5, 0, 0]);
  assert.equal(satiety({ [key(0)]: 100 }, 50, now).state, 'feast');
  assert.equal(satiety({ [key(0)]: 15 }, 50, now).part.toFixed(1), '0.5');
});

test('Несколько дней без занятий — Кирпи очень голоден', () => {
  const s = satiety({ [key(-4)]: 60 }, 50, now);
  assert.equal(s.state, 'starving');
  assert.equal(s.missed, 3);
  assert.equal(satiety({ [key(-1)]: 60 }, 50, now).state, 'hungry');
});

test('Сытые дни подряд: сегодняшний голодный день серию не обрывает', () => {
  const log = { [key(-3)]: 50, [key(-2)]: 70, [key(-1)]: 55, [key(0)]: 10 };
  assert.equal(fedStreak(log, 50, now), 3);
  assert.equal(fedStreak({ ...log, [key(0)]: 50 }, 50, now), 4);
  assert.equal(fedStreak({ ...log, [key(-2)]: 10 }, 50, now), 1);
  assert.equal(fedDays(log, 50), 3);
});

import { plea, reaction } from '../public/js/pim.js';

test('Реплики Кирпи: просьба зависит от сытости, вечером настойчивее', () => {
  const morning = new Date('2026-11-26T09:00:00'), evening = new Date('2026-11-26T21:00:00');
  const hungry = satiety({}, 50, morning);
  assert.ok(plea(hungry, morning).length > 10);
  assert.equal(plea(hungry, morning), plea(hungry, morning)); // стабильно в течение дня
  assert.match(plea(satiety({}, 50, evening), evening), /вечер|ночь|Звёзды/);
  assert.doesNotMatch(plea(satiety({ [dayKey(evening)]: 60 }, 50, evening), evening), /вечер|ночь/);
});

test('Реакция после тренировки считает съеденные яблоки', () => {
  assert.match(reaction(0, 12, 50).text, /\+1 яблоко/);
  assert.match(reaction(0, 30, 50).text, /\+3 яблока/);
  assert.equal(reaction(40, 55, 50).full, true);
  assert.match(reaction(0, 50, 50).text, /сразу 5 яблок/);
  assert.match(reaction(12, 15, 50).text, /ещё 5 XP/);
  assert.equal(reaction(60, 70, 50).mood, 'happy');
});

test('Яблоко за 5 монеток: идёт в миску Кирпи, но не в опыт', async () => {
  const { pimLog, canBuyApple, APPLE_PRICE, satiety } = await import('../public/js/pim.js');
  assert.equal(APPLE_PRICE, 5);
  const xpLog = { '2026-12-03': 10 }, log = pimLog(xpLog, { '2026-12-03': 2, '2026-12-01': 1 }, 50);
  assert.equal(log['2026-12-03'], 30);
  assert.equal(log['2026-12-01'], 10);
  assert.equal(xpLog['2026-12-03'], 10, 'журнал опыта не меняется');
  const now = new Date(2026, 11, 3, 12);
  assert.equal(satiety(log, 50, now).apples, 3);
  assert.ok(canBuyApple(5, satiety(log, 50, now)));
  assert.ok(!canBuyApple(4, satiety(log, 50, now)));
  assert.ok(!canBuyApple(99, satiety({ '2026-12-03': 50 }, 50, now)), 'полная миска');
});
