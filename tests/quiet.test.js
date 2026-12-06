import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIET_MS, QUIET_KEY, SOUND_KINDS, startQuiet, stopQuiet, isQuiet, quietLeft, quietMinutes, quietStep } from '../public/js/quiet.js';

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

test('«Не могу сейчас говорить»: пауза ровно на 15 минут и хранится в localStorage', () => {
  const st = mem(), t = 1_000_000;
  assert.equal(QUIET_MS, 15 * 60 * 1000);
  assert.ok(!isQuiet(t, st));
  startQuiet(t, st);
  assert.equal(st.getItem(QUIET_KEY), String(t + QUIET_MS), 'отметка — время окончания, переживает перезагрузку');
  assert.ok(isQuiet(t + 1, st));
  assert.equal(quietMinutes(t + 60_000, st), 14);
  assert.ok(isQuiet(t + QUIET_MS - 1, st));
  assert.ok(!isQuiet(t + QUIET_MS, st), 'через 15 минут пауза заканчивается');
  assert.equal(quietLeft(t + QUIET_MS + 5, st), 0);
  startQuiet(t, st); stopQuiet(st);
  assert.ok(!isQuiet(t + 1, st), '«Уже могу» снимает паузу');
});

test('Во время паузы задания со звуком меняются на беззвучные', () => {
  assert.deepEqual(SOUND_KINDS.sort(), ['au', 'dict', 'lsel', 'speak']);
  const w = { w: 'apple', t: 'яблоко' };
  assert.equal(quietStep({ word: w, q: 'speak' }).q, 'tw');
  assert.equal(quietStep({ word: { ...w, phrase: true }, q: 'speak' }).q, 'trans');
  assert.equal(quietStep({ word: w, q: 'lsel' }).q, 'fallback');
  assert.equal(quietStep({ word: w, q: 'au' }, 5).q, 'co');
  assert.equal(quietStep({ word: w, q: 'au' }, 20).q, 'tw');
  assert.equal(quietStep({ word: w, q: 'dict' }).q, 'phrase');
  for (const q of ['wt', 'tw', 'co', 'trans', 'pairs', 'phrase', 'ctx']) assert.equal(quietStep({ word: w, q }).q, q);
  for (const q of SOUND_KINDS) assert.ok(!SOUND_KINDS.includes(quietStep({ word: w, q }, 5).q));
});
