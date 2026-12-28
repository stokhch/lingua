import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AR_RENAMES, fixArState } from '../public/js/ar-renames.js';

const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, set: () => true });
globalThis.window ||= stub;
globalThis.document ||= stub;
const { LANGS } = await import('../public/js/lang.js');

const FOX = 'ثَعْلَب', FOX_OLD = 'ثُعْلَب', FLIGHT = 'رِحْلَة جَوِّيَّة', FLIGHT_OLD = 'رَحْلَة جَوِّيَّة';

test('Арабские опечатки: в словаре и наборах осталось только верное написание', () => {
  const { DICT, SETS } = LANGS.ar, inSets = new Set(Object.values(SETS).flat());
  for (const [from, to] of Object.entries(AR_RENAMES)) {
    assert.ok(!DICT.has(from) && !inSets.has(from), from);
    assert.ok(DICT.has(to) && inSets.has(to), to);
  }
});

test('Арабские опечатки: сохранённые слова переносятся вместе с прогрессом', () => {
  const srs = { box: 3, last: 50, due: 900 };
  const practice = { resetAt: 0, modes: { wt: [{ at: 10, question: 'wt' }] } };
  const state = {
    lang: 'ar',
    words: {
      [FOX_OLD]: { w: FOX_OLD, t: 'лиса', added: 5, srs },
      'أَسَد': { w: 'أَسَد', t: 'лев' }
    },
    mySets: { a: { title: 'Звери', words: ['أَسَد', FOX_OLD, FOX] } },
    byLang: { en: { words: { [FOX_OLD]: { w: FOX_OLD, t: 'x' } } } }
  };
  assert.equal(fixArState(state), 2);
  assert.deepEqual(Object.keys(state.words).sort(), ['أَسَد', FOX].sort());
  assert.deepEqual(state.words[FOX], { w: FOX, t: 'лиса', added: 5, srs });
  assert.deepEqual(state.mySets.a.words, ['أَسَد', FOX]);
  assert.ok(state.byLang.en.words[FOX_OLD], 'словари других языков не трогаем');
  assert.equal(fixArState(state), 0);

  const other = { lang: 'tr', words: {}, byLang: { ar: { words: { [FLIGHT_OLD]: { w: FLIGHT_OLD, t: 'авиарейс', trained: { wt: true }, masteryPractice: practice } } } } };
  assert.equal(fixArState(other), 1);
  assert.deepEqual(other.byLang.ar.words[FLIGHT].masteryPractice, practice);
  assert.equal(fixArState(null), 0);
});

test('Арабские опечатки: если сохранены оба написания, прогресс складывается', () => {
  const srs = { box: 4, last: 80, due: 999 };
  const state = { lang: 'ar', words: {
    [FOX_OLD]: { w: FOX_OLD, t: 'лиса', known: true, srs },
    [FOX]: { w: FOX, t: 'лисица', trained: { wt: true }, srs: { box: 1, last: 20, due: 30 } }
  } };
  assert.equal(fixArState(state), 1);
  assert.deepEqual(Object.keys(state.words), [FOX]);
  assert.equal(state.words[FOX].known, true);
  assert.equal(state.words[FOX].t, 'лисица');
  assert.deepEqual(state.words[FOX].srs, srs);
  assert.equal(state.words[FOX].trained.wt, true);
});
