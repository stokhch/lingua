import test from 'node:test';
import assert from 'node:assert/strict';
import { soundKey, soundsSame, soundLikeness, soundAlike, listenLevel, listenDecoys } from '../public/js/sound-alike.js';
import { meanings, sameMeaning } from '../public/js/look-alike.js';
import { krcToTurkish } from '../public/js/data/krc/translit.js';
import * as en from '../public/js/data/dictionary.js';
import * as tr from '../public/js/data/tr/dictionary.js';
import * as de from '../public/js/data/de/dictionary.js';
import * as el from '../public/js/data/el/dictionary.js';
import * as ar from '../public/js/data/ar/dictionary.js';
import * as krc from '../public/js/data/krc/dictionary.js';

const poolOf = m => [...m.DICT].map(([w, t]) => ({ w, t }));
const fixed = () => 0.5;
const VOICES = { en: { lang: 'en' }, tr: { lang: 'tr' }, de: { lang: 'de' }, el: { lang: 'el' }, ar: { lang: 'ar' }, krc: { lang: 'tr', say: krcToTurkish } };
const DICTS = { en, tr, de, el, ar, krc };

test('Одинаково звучащие слова узнаются в каждом языке', () => {
  const same = { en: [['sea', 'see'], ['write', 'right'], ['their', 'there'], ['meat', 'meet']], de: [['mann', 'man'], ['tod', 'tot'], ['viel', 'fiel']], el: [['τοίχος', 'τείχος'], ['φίλη', 'φιλί']], tr: [['kar', 'kâr']], krc: [['уллу', 'улу']] };
  for (const [id, pairs] of Object.entries(same)) for (const [a, b] of pairs) assert.ok(soundsSame(a, b, VOICES[id]), `${id}: ${a} = ${b}`);
  for (const [id, a, b] of [['en', 'ship', 'sheep'], ['en', 'he', 'hi'], ['tr', 'ol', 'öl'], ['de', 'schon', 'schön'], ['ar', 'قَلْب', 'كَلْب']]) assert.ok(!soundsSame(a, b, VOICES[id]), `${id}: ${a} ≠ ${b}`);
});

test('Похожесть на слух: одинаковые начало и конец важнее середины', () => {
  assert.equal(soundLikeness('abc', 'abc'), 1);
  assert.ok(soundLikeness(soundKey('ship', 'en'), soundKey('sheep', 'en')) > soundLikeness(soundKey('ship', 'en'), soundKey('boat', 'en')));
  assert.ok(soundLikeness('drim', 'drum') > soundLikeness('drim', 'krim'));
});

test('Обманки похожи по звучанию, а не только по смыслу', () => {
  const near = (id, w) => soundAlike({ w, t: DICTS[id].DICT.get(w) }, poolOf(DICTS[id]), { ...VOICES[id], n: 4, rnd: fixed }).map(p => p.w);
  assert.ok(near('en', 'dream').includes('drum'));
  assert.ok(near('tr', 'taş').includes('baş'));
  assert.ok(near('de', 'raub').includes('raum'));
});

test('Во всех языках: варианты разные, без омофонов, синонимов и повторов перевода', () => {
  for (const [id, m] of Object.entries(DICTS)) {
    const pool = poolOf(m), voice = VOICES[id];
    for (let i = 0; i < pool.length; i += Math.ceil(pool.length / 40)) {
      const word = pool[i];
      for (const level of [listenLevel(0), listenLevel(1), listenLevel(4), listenLevel(4, true)]) {
        const d = listenDecoys(word, pool, level, { ...voice, rnd: fixed }), at = `${id}: ${word.w} → ${d.map(p => p.w).join(', ')}`;
        assert.equal(d.length, level.sound + level.meaning, at);
        assert.equal(new Set([word, ...d].map(p => p.w)).size, d.length + 1, at);
        for (const p of d) assert.ok(!soundsSame(word.w, p.w, voice) && !sameMeaning(word.t, p.t), at);
        if (level.field === 't') assert.equal(new Set([word, ...d].map(p => meanings(p.t)[0] || p.t)).size, d.length + 1, at);
      }
    }
  }
});

test('Трудность растёт со знанием слова, а «посложнее» — на ступень выше', () => {
  assert.deepEqual(listenLevel(0), { level: 1, field: 'w', sound: 2, meaning: 1 });
  assert.deepEqual([1, 2].map(c => listenLevel(c).level), [2, 2]);
  assert.equal(listenLevel(3).field, 't');
  assert.equal(listenLevel(0, true).level, 2);
  assert.equal(listenLevel(1, true).level, 3);
  assert.equal(listenLevel(4, true).sound, listenLevel(4).sound + 1);
});

test('Когда похожих слов мало, вариантов всё равно хватает', () => {
  const pool = [{ w: 'cat', t: 'кошка' }, { w: 'elephant', t: 'слон' }, { w: 'butterfly', t: 'бабочка' }, { w: 'crocodile', t: 'крокодил' }, { w: 'hippopotamus', t: 'бегемот' }];
  assert.equal(listenDecoys(pool[0], pool, listenLevel(1), { lang: 'en', rnd: fixed }).length, 4);
});
