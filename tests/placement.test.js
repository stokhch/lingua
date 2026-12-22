import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStep, pickByLevel } from '../public/js/placement.js';
import { BANKS } from '../public/js/data/leveltest.js';

globalThis.window ||= { addEventListener() {} };

const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
// прогон теста для ученика, который «знает» всё до уровня known включительно
function run(known) {
  const blocks = []; let step;
  while (!(step = nextStep(LV, blocks)).done) blocks.push({ i: step.next, passed: step.next <= known });
  return { level: step.level, blocks: blocks.length };
}

test('Тест на уровень: начинаем с A2 и находим границу', () => {
  assert.deepEqual(nextStep(LV, []), { next: 1 });
  assert.equal(run(-1).level, 'A0');
  assert.equal(run(0).level, 'A1');
  assert.equal(run(1).level, 'A2');
  assert.equal(run(2).level, 'B1');
  assert.equal(run(3).level, 'B2');
  assert.equal(run(4).level, 'C1');
  for (let k = -1; k < 5; k++) assert.ok(run(k).blocks <= LV.length);
});

test('Тест на уровень: в каждом блоке хватает слов и вариантов', () => {
  for (const b of Object.values(BANKS)) for (const lv of b.levels) {
    const items = b.items[lv];
    assert.ok(items.length >= 8, lv);
    assert.equal(new Set(items.map(x => x[1])).size, items.length, `переводы не повторяются: ${lv}`);
    for (const [w, t] of items) assert.ok(w && t);
  }
});

test('Подбор материалов по уровню: свой уровень, затем ниже', () => {
  const items = [{ level: 'A1' }, { level: 'B2' }, { level: 'A2' }, { level: 'B1' }];
  assert.deepEqual(pickByLevel(items, 'B1', 3).map(x => x.level), ['B1', 'A2', 'B2']);
  assert.equal(pickByLevel([{ level: 'A2–B1' }, { level: 'A1' }], 'A2', 1)[0].level, 'A2–B1');
});

test('Проверка Тропы доступна для каждого перехода и содержит задания трёх видов', async () => {
  const { LANGS } = await import('../public/js/lang.js');
  const { availableTracks } = await import('../public/js/trail.js');
  const { buildTrailCheck, gradeTrailCheck, CHECK_SIZE, CHECK_PASS } = await import('../public/js/trail-level-check.js');
  for (const lang of Object.values(LANGS)) for (const track of availableTracks(lang).slice(0, -1)) {
    const name = `${lang.id} ${track}`;
    const items = buildTrailCheck(lang, track);
    assert.equal(items?.length, CHECK_SIZE, name);
    assert.equal(new Set(items.map(item => item.prompt)).size, CHECK_SIZE, name);
    assert.equal(items.filter(item => !item.options).length, 2, name);
    const answers = items.map(item => item.answers[0]);
    const grade = gradeTrailCheck(lang, items, answers);
    assert.ok(grade.passed, name);
    assert.equal(grade.right, CHECK_SIZE, name);
    for (const section of ['vocabulary', 'grammar', 'reading']) assert.equal(grade.sections[section].total, 4, name);
    for (const [index, item] of items.entries()) {
      if (!item.options) continue;
      const correct = item.options.filter(option => {
        const sample = [...answers];
        sample[index] = option;
        return gradeTrailCheck(lang, items, sample).results[index].ok;
      });
      assert.equal(correct.length, 1, `${name}: ${item.prompt}`);
    }
    const withSkips = n => answers.map((answer, i) => i < n ? answer : '');
    assert.equal(gradeTrailCheck(lang, items, withSkips(CHECK_PASS - 1)).passed, false, name);
    assert.equal(gradeTrailCheck(lang, items, withSkips(CHECK_PASS)).passed, true, name);
    assert.equal(gradeTrailCheck(lang, items, answers.slice(0, -1)).passed, false, name);
  }
});

test('Проверка перехода опирается на текущий уровень при просмотре другой Тропы', async () => {
  const { LANGS } = await import('../public/js/lang.js');
  const { trackContent } = await import('../public/js/trail.js');
  const { trailPromotion } = await import('../public/js/trail-level-check.js');
  const lang = LANGS.en;
  const words = Object.fromEntries(trackContent(lang).A2.sets.flatMap(id => lang.SETS[id]).map(w => [w, { known: true }]));
  const state = { words, placement: { en: { level: 'A2', at: 1 } }, trailTrack: { en: { track: 'A1', at: 2 } } };
  const result = trailPromotion(lang, state);
  assert.equal(result.track, 'A2');
  assert.equal(result.level, 'B1');
  assert.equal(trailPromotion(lang, { ...state, words: {} }), null);
});
