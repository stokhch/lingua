import test from 'node:test';
import assert from 'node:assert/strict';
import { lookAlike, likeness, setIndex, sameMeaning, markHard, hardCount, canBeHard, decoyLetters } from '../public/js/look-alike.js';
import { similarTiles } from '../public/js/drill-check.js';
import * as en from '../public/js/data/dictionary.js';
import * as tr from '../public/js/data/tr/dictionary.js';

const poolOf = m => [...m.DICT.entries()].map(([w, t]) => ({ w, t }));
const fixed = () => 0.5;

test('Обманки похожи по смыслу: для «яблока» — тоже еда', () => {
  const sets = setIndex(en.SETS), food = new Set(en.SETS.food || []);
  const d = lookAlike({ w: 'apple', t: en.DICT.get('apple') }, poolOf(en), { n: 4, sets, rnd: fixed });
  assert.equal(d.length, 4);
  assert.ok(d.filter(p => sets.get(p.w)?.size && [...sets.get(p.w).keys()].some(s => sets.get('apple').has(s))).length >= 3, d.map(p => p.w).join(', '));
  assert.ok(food.size === 0 || d.some(p => food.has(p.w)));
});

test('Обманки похожи по форме: для «gitmek» — глаголы на -mek с похожим написанием', () => {
  const d = lookAlike({ w: 'gitmek', t: tr.DICT.get('gitmek') }, poolOf(tr), { n: 4, sets: setIndex(tr.SETS), hard: true, rnd: fixed });
  assert.ok(d.every(p => /m[ae]k$/.test(p.w)), d.map(p => p.w).join(', '));
  assert.ok(d.some(p => ['girmek', 'bitmek', 'giymek'].includes(p.w)));
});

test('Турецкий: цвет — к цветам, день недели — к дням, обманки не из песен', () => {
  const sets = setIndex(tr.SETS), pool = poolOf(tr);
  const opts = w => lookAlike({ w, t: tr.DICT.get(w) }, pool, { n: 4, sets, rnd: fixed }).map(p => p.w);
  assert.deepEqual(opts('kırmızı').sort(), ['beyaz', 'mavi', 'sarı', 'siyah']);
  assert.ok(opts('pazartesi').every(w => ['salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'].includes(w)));
  assert.ok(opts('ocak').every(w => ['şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'].includes(w)));
  assert.ok(![...sets.values()].some(m => [...m.keys()].some(id => id.startsWith('song_'))));
});

test('Синонимы и дубли не попадают в варианты — второго верного ответа нет', () => {
  assert.ok(sameMeaning('большой, крупный', 'большой'));
  assert.ok(sameMeaning('идти; ходить (пешком)', 'ходить'));
  assert.ok(!sameMeaning('бежать', 'лежать'));
  const pool = [{ w: 'big', t: 'большой' }, { w: 'large', t: 'большой, крупный' }, { w: 'huge', t: 'огромный' }, { w: 'small', t: 'маленький' }, { w: 'small', t: 'маленький' }];
  const d = lookAlike({ w: 'big', t: 'большой' }, pool, { n: 4, field: 't', rnd: fixed });
  assert.deepEqual(d.map(p => p.w).sort(), ['huge', 'small']);
});

test('Похожесть: та же часть речи и похожее написание выше случайного слова', () => {
  const run = { w: 'run', t: 'бежать' };
  assert.ok(likeness(run, { w: 'ran', t: 'бегал' }) > likeness(run, { w: 'table', t: 'стол' }));
  assert.ok(likeness(run, { w: 'swim', t: 'плавать' }) > likeness(run, { w: 'window', t: 'окно' }));
});

test('Задания посложнее: около 20%, без знакомства, конструктора фраз и повторов', () => {
  assert.equal(hardCount(10, 10), 2);
  assert.equal(hardCount(5, 5), 1);
  assert.equal(hardCount(12, 12), 2);
  assert.equal(hardCount(2, 2), 0);
  assert.equal(hardCount(10, 1), 1);
  const steps = Array.from({ length: 20 }, (_, k) => ({ word: { w: 'w' + k }, q: k < 5 ? 'intro' : 'wt' }));
  markHard(steps);
  const hard = steps.filter(s => s.hard);
  assert.equal(hard.length, 4);
  assert.ok(hard.every(s => s.q === 'wt' && s.word.hard));
  assert.ok(!canBeHard({ q: 'review', word: {} }));
  assert.ok(!canBeHard({ q: 'phrase', word: {} }));
  assert.ok(!canBeHard({ q: 'wt', word: {}, again: true }));
  assert.ok(!canBeHard({ q: 'speak', word: { phrase: true } }));
  assert.ok(canBeHard({ q: 'speak', word: {} }));
});

test('Конструктор слов посложнее: лишние буквы, которых нет в слове', () => {
  const d = decoyLetters('house', ['horse', 'mouse', 'hose', 'blouse'], 3, fixed);
  assert.ok(d.length >= 2 && d.length <= 3);
  assert.ok(d.every(ch => !'house'.includes(ch)));
});

test('«Собери перевод»: лишние плитки похожи на слова перевода', () => {
  const t = similarTiles(['я', 'живу', 'в', 'москве'], ['жил', 'живёт', 'кошка', 'стол', 'дом', 'читать'], 4, fixed);
  assert.equal(t.length, 4);
  assert.ok(t.slice(0, 2).includes('живёт'), t.join(', '));
  assert.ok(!t.includes('живу'));
});
