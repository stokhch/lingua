import test from 'node:test';
import assert from 'node:assert/strict';
import { pickPhrases, pickDecoys, decoyCount, phraseTokens, tileCase, lengthWindow } from '../public/js/phrase-pick.js';
import { PHRASES as EN } from '../public/js/data/phrases.js';
import { PHRASES as TR } from '../public/js/data/tr/phrases.js';
import { PHRASES as DE } from '../public/js/data/de/phrases.js';
import { PHRASES as EL } from '../public/js/data/el/phrases.js';
import { PHRASES as AR } from '../public/js/data/ar/phrases.js';
import { PHRASES as KRC } from '../public/js/data/krc/phrases.js';

const ALL = { en: EN, tr: TR, de: DE, el: EL, ar: AR, krc: KRC };
const seq = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const len = p => phraseTokens(p.en).length;

test('Конструктор фраз: плитки без знаков препинания', () => {
  assert.deepEqual(phraseTokens('Despite the rain, we enjoyed the trip.'), ['Despite', 'the', 'rain', 'we', 'enjoyed', 'the', 'trip']);
  assert.deepEqual(phraseTokens("I don't understand this word."), ['I', "don't", 'understand', 'this', 'word']);
  assert.deepEqual(phraseTokens('Πού είναι η στάση του λεωφορείου;'), ['Πού', 'είναι', 'η', 'στάση', 'του', 'λεωφορείου']);
  assert.deepEqual(phraseTokens('مِنْ فَضْلِكَ، تَكَلَّمْ بِبُطْءٍ.'), ['مِنْ', 'فَضْلِكَ', 'تَكَلَّمْ', 'بِبُطْءٍ'], 'огласовки на конце слова сохраняются');
});

test('Конструктор фраз: уровень ученика двигает сложность', () => {
  const avg = (lv, n = 40) => {
    let s = 0;
    for (let k = 1; k <= n; k++) s += pickPhrases(EN, lv, 8, seq(k)).reduce((a, p) => a + len(p), 0) / 8;
    return s / n;
  };
  assert.ok(avg('A1') < avg('A2') && avg('A2') < avg('B1'), `A1 ${avg('A1')} · A2 ${avg('A2')} · B1 ${avg('B1')}`);
  assert.ok(avg('C1') >= 8, 'продвинутым — длинные фразы');
  const [lo, hi] = lengthWindow(null);
  assert.ok(lo >= 3 && hi > lo, 'без теста на уровень — средний уровень');
  for (const [id, list] of Object.entries(ALL)) {
    const ps = pickPhrases(list, 'B1', 8, seq(7));
    assert.equal(ps.length, 8, id);
    assert.ok(ps.every(p => len(p) >= 3), `${id}: без фраз из одного-двух слов`);
    assert.ok(ps.every((p, k) => !k || len(ps[k - 1]) <= len(p)), `${id}: от простых к сложным`);
  }
});

test('Конструктор фраз: слова-обманки', () => {
  assert.equal(decoyCount('A0', 4), 1);
  assert.ok(decoyCount('B2', 9) > decoyCount('A1', 4));
  for (const [id, list] of Object.entries(ALL)) {
    for (const p of list.filter(x => len(x) >= 3)) {
      const target = phraseTokens(p.en).map(t => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''));
      const d = pickDecoys(p.en, list, 3, seq(3), id);
      assert.equal(d.length, 3, `${id}: ${p.en}`);
      assert.equal(new Set(d.map(w => w.toLowerCase())).size, 3, `${id}: обманки не повторяются`);
      for (const w of d) assert.ok(!target.includes(w.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')), `${id}: «${w}» есть в ответе «${p.en}»`);
    }
  }
  assert.ok(pickDecoys('I usually walk to the office.', EN, 3, seq(1), 'en').some(w => /^(walk|work|usual|office)/i.test(w) || w.length <= 6), 'обманки похожи на слова фразы');
});

test('Конструктор фраз не повторяет одинаковые наборы плиток из-за регистра и пунктуации', () => {
  const list = [{ en: 'Πού είναι η στάση;' }, { en: 'πού είναι η στάση!' }, { en: 'Καλημέρα.' }];
  assert.deepEqual(pickPhrases(list, 'A1', 15, seq(1)), [list[2], list[0]]);
});

test('Конструктор фраз исключает знакомые слова из лишних плиток', () => {
  const list = [{ en: 'One dog runs.' }, { en: 'One cat walks.' }];
  const decoys = pickDecoys('We can jump.', list, 6, seq(1), 'en', word => word === 'dog' || word === 'cat');
  assert.ok(decoys.includes('runs'));
  assert.ok(!decoys.includes('dog') && !decoys.includes('cat'));
});

test('Конструктор фраз: заглавная буква не выдаёт начало фразы', () => {
  assert.equal(tileCase('The', EN, 'en'), 'the');
  assert.equal(tileCase('I', EN, 'en'), 'I');
  assert.equal(tileCase('Ich', DE, 'de'), 'ich');
  assert.equal(tileCase('Deutsch', DE, 'de'), 'Deutsch', 'немецкие существительные остаются с заглавной');
  assert.equal(tileCase('Μένω', EL, 'el'), 'μένω');
});
