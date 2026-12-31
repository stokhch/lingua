import test from 'node:test';
import assert from 'node:assert/strict';
import { garden, gardenSummary, growthDays, plantOf, STAGES, COMMON, NATIVE } from '../public/js/garden.js';
import { FLOWERS, gardenDefs, plantSvg } from '../public/js/garden-art.js';
import { nextLearnedReview, learnedReviewCard } from '../public/js/learned-word-review.js';

const DAY = 86400000, START = new Date(2026, 5, 1, 12).getTime();
const learned = (w = 'apple', extra = {}) => ({ w, t: 'яблоко', known: START, knownByTraining: true, learnedAt: START, ...extra });

test('Сад: растут только выученные в тренировках слова', () => {
  assert.equal(plantOf({ w: 'a' }, 'en', START), null);
  assert.equal(plantOf({ w: 'a', known: START }, 'en', START), null);
  assert.equal(plantOf(learned(), 'en', START).stage, 0);
});

test('Сад: слово растёт само до дня полива и расцветает, если его помнят', () => {
  const word = learned();
  let now = START, last = -1;
  const seen = [];
  for (let i = 0; i < 5; i++) {
    now = learnedReviewCard(word).due + DAY / 2;
    word.learnedReview = nextLearnedReview(word, 2, now);
    const stage = plantOf(word, 'en', now).stage;
    assert.ok(stage >= last, 'после верного ответа растение не уменьшается');
    seen.push(last = stage);
  }
  assert.equal(STAGES[last].id, 'flower');
  assert.ok(seen[0] < last);
  const card = { reps: 3, ivl: 10, ef: 2.5, last: START, due: START + 10 * DAY };
  assert.ok(growthDays(card, START + 8 * DAY) > growthDays(card, START));
  assert.equal(growthDays(card, START + 90 * DAY), growthDays(card, card.due), 'без полива не растёт, но и не гибнет');
});

test('Сад: забытое слово снова росток', () => {
  const word = learned('pear', { learnedReview: { reps: 5, ivl: 40, ef: 2.5, lapses: 0, last: START, due: START + 40 * DAY } });
  assert.equal(plantOf(word, 'en', START).flower, true);
  word.learnedReview = nextLearnedReview(word, 0, START + 40 * DAY);
  assert.equal(plantOf(word, 'en', START + 40 * DAY).stage, 0);
});

test('Сад: воды просят только слова из очереди, они идут первыми; редкие видны лишь в цвету', () => {
  const review = { reps: 5, ivl: 40, ef: 2.5, lapses: 0, last: START, due: START + 40 * DAY };
  const words = Array.from({ length: 4000 }, (_, i) => learned(`word${i}`, { learnedReview: review }));
  const plants = garden(words, 'tr', new Set(['word7']), START), sum = gardenSummary(plants);
  assert.equal(plants[0].w, 'word7');
  assert.equal(sum.thirsty, 1);
  assert.ok(sum.gold > 100 && sum.gold < 230, `золотых ${sum.gold}`);
  assert.ok(sum.rainbow > 15 && sum.rainbow < 75, `радужных ${sum.rainbow}`);
  assert.deepEqual(plants, garden(words, 'tr', new Set(['word7']), START));
  assert.equal(gardenSummary(garden(words.map(w => learned(w.w)), 'tr', new Set(), START)).gold, 0);
});

test('Сад: у каждого цветка есть рисунок, у каждого языка — свой', () => {
  const defs = gardenDefs();
  for (const kind of [...COMMON, ...Object.values(NATIVE)]) {
    assert.ok(FLOWERS[kind] && defs.includes(`id="gd-${kind}"`), kind);
    assert.match(plantSvg({ kind, stage: 3, rare: 'gold' }), /url\(#gd-gold\)/);
  }
  assert.equal(new Set(Object.values(NATIVE)).size, 6);
});
