import test from 'node:test';
import assert from 'node:assert/strict';
import { tick, onBreak, breakLeft, mmss, emptyRest, canSnooze, snooze, snoozeAgainAt, STUDY_LIMIT, BREAK_MS, TICK_MS, SNOOZE_MS, SNOOZE_EVERY } from '../public/js/rest.js';
import { badgeTime } from '../public/js/stats.js';

const t0 = new Date('2026-11-29T10:00:00').getTime();
// Позаниматься n шагов подряд
function study(r, from, steps, active = true) {
  let now = from, started = false;
  for (let i = 0; i < steps; i++) { now += TICK_MS; r = tick(r, { now, active }); started ||= r.started; }
  return { r, now, started };
}

test('после часа занятий начинается перерыв на 10 минут', () => {
  const steps = STUDY_LIMIT / TICK_MS;
  const a = study(emptyRest(), t0, steps - 1);
  assert.ok(!a.started && !onBreak(a.r, a.now));
  const b = study(a.r, a.now, 1);
  assert.ok(b.started && onBreak(b.r, b.now));
  assert.equal(breakLeft(b.r, b.now), BREAK_MS);
  assert.ok(!onBreak(b.r, b.now + BREAK_MS));
});

test('без занятий время не идёт, а во время перерыва не копится', () => {
  const idle = study(emptyRest(), t0, 100, false);
  assert.equal(idle.r.study, 0);
  const b = study(emptyRest(), t0, STUDY_LIMIT / TICK_MS);
  const during = tick(b.r, { now: b.now + 60000, active: true });
  assert.ok(onBreak(during, b.now + 60000) && during.study === 0);
});

test('после перерыва отсчёт начинается заново', () => {
  const b = study(emptyRest(), t0, STUDY_LIMIT / TICK_MS);
  const after = tick(b.r, { now: b.now + BREAK_MS + 1000, active: true });
  assert.equal(after.until, 0);
  assert.equal(after.study, TICK_MS);
});

test('10 минут без занятий — сами отдохнули, счётчик сброшен', () => {
  const a = study(emptyRest(), t0, 200); // 50 минут
  const r = tick(a.r, { now: a.now + BREAK_MS, active: true });
  assert.equal(r.study, TICK_MS);
  const short = tick(a.r, { now: a.now + 5 * 60000, active: true }); // 5 минут — не перерыв
  assert.ok(short.study > 200 * TICK_MS - 1);
});

test('испорченное состояние не ломает учёт', () => {
  assert.equal(tick(null, { now: t0, active: true }).study, TICK_MS);
  assert.equal(tick({ study: 'x', until: -5 }, { now: t0 }).study, 0);
});

test('перерыв можно отложить на 10 минут занятий', () => {
  const b = study(emptyRest(), t0, STUDY_LIMIT / TICK_MS);
  assert.ok(canSnooze(b.r, b.now));
  const s = snooze(b.r, b.now);
  assert.ok(!onBreak(s, b.now) && s.snoozed === b.now);
  const a = study(s, b.now, SNOOZE_MS / TICK_MS - 1);
  assert.ok(!a.started && !onBreak(a.r, a.now));
  const c = study(a.r, a.now, 1);
  assert.ok(c.started && onBreak(c.r, c.now));
});

test('отложить можно только раз в два часа', () => {
  const b = study(emptyRest(), t0, STUDY_LIMIT / TICK_MS);
  const s = snooze(b.r, b.now);
  const c = study(s, b.now, SNOOZE_MS / TICK_MS);
  assert.ok(onBreak(c.r, c.now) && c.r.snoozed === b.now);
  assert.ok(!canSnooze(c.r, c.now));
  const { started: _c, ...cr } = c.r;
  assert.deepEqual(snooze(c.r, c.now), cr);
  assert.equal(snoozeAgainAt(c.r, c.now), b.now + SNOOZE_EVERY);
  // отдохнули, занимались дальше — через два часа после прошлого раза снова можно
  const mid = study(c.r, c.now + BREAK_MS, STUDY_LIMIT / TICK_MS); // через 80 минут — ещё рано
  assert.ok(mid.started && !canSnooze(mid.r, mid.now));
  const later = study(mid.r, mid.now + BREAK_MS, STUDY_LIMIT / TICK_MS);
  assert.ok(later.started && later.now - b.now >= SNOOZE_EVERY && canSnooze(later.r, later.now));
  assert.equal(snoozeAgainAt(later.r, later.now), 0);
});

test('без перерыва откладывать нечего', () => {
  const a = study(emptyRest(), t0, 10);
  assert.ok(!canSnooze(a.r, a.now));
  const { started: _a, ...ar } = a.r;
  assert.deepEqual(snooze(a.r, a.now), ar);
});

test('mmss: обратный отсчёт', () => {
  assert.equal(mmss(BREAK_MS), '10:00');
  assert.equal(mmss(61000), '1:01');
  assert.equal(mmss(0), '0:00');
});

test('время получения достижения', () => {
  const now = new Date('2026-11-29T15:00:00');
  const s = badgeTime(new Date('2026-11-29T14:05:00').getTime(), now);
  assert.match(s, /29 ноября, 14:05/);
  assert.match(badgeTime(new Date('2025-03-01T09:00:00').getTime(), now), /2025/);
  assert.equal(badgeTime(true, now), 'получено раньше');
  assert.equal(badgeTime(undefined, now), 'получено раньше');
});
