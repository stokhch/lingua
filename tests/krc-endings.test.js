// Тренировка «Собери окончание»: -чыла / -чиле / -чула / -чюле по последней гласной
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENDINGS, JOBS, PLACES, STEPS, ending, endingOk, endingSession, withEnding } from '../public/js/data/krc/endings.js';

test('окончание подбирается по последней гласной', () => {
  const samples = {
    Джегетей: 'джегетейчиле', Учкулан: 'учкуланчыла', 'Къызыл-Къала': 'къызыл-къалачыла', Эльтаркъач: 'эльтаркъаччыла', Хурзук: 'хурзукчула',
    Чегем: 'чегемчиле', Къарачай: 'къарачайчыла', Хасания: 'хасаниячыла', 'Сары-Тюз': 'сары-тюзчюле', Ташкёпюр: 'ташкёпюрчюле',
    Ючкёкен: 'ючкёкенчиле', Яникой: 'яникойчула', къой: 'къойчула', иш: 'ишчиле', сют: 'сютчюле'
  };
  for (const [word, full] of Object.entries(samples)) assert.equal(withEnding(word), full);
});

test('ввод: целиком или одно окончание, дефис, регистр, ё/е и ж вместо дж не мешают', () => {
  assert.ok(endingOk('Хурзук', 'Хурзук-чула'));
  assert.ok(endingOk('Хурзук', '-чула'));
  assert.ok(endingOk('Къызыл-Къала', 'къызыл къалачыла'));
  assert.ok(endingOk('Ташкёпюр', 'ташкепюрчюле'));
  assert.ok(endingOk('Къарт-Джурт', 'къарт-журтчула'));
  for (const bad of ['хурзукчыла', 'хурзукчуле', 'хурзук', 'чу', '']) assert.ok(!endingOk('Хурзук', bad), bad);
});

test('слова не повторяются, у каждого есть окончание и перевод', () => {
  const all = [...PLACES, ...JOBS];
  assert.equal(new Set(all.map(x => x.word)).size, all.length);
  for (const x of all) { assert.ok(ENDINGS.includes(ending(x.word)), x.word); assert.ok(x.ru && x.base, x.word); }
});

test('в занятии 12 разных слов: все четыре окончания поровну, от выбора к письму', () => {
  for (let n = 0; n < 30; n++) {
    const steps = endingSession();
    assert.equal(new Set(steps.map(x => x.word)).size, 12);
    for (const e of ENDINGS) assert.equal(steps.filter(x => ending(x.word) === e).length, 3, e);
    assert.deepEqual(steps.map(x => x.q), STEPS.flatMap(q => Array(4).fill(q)));
  }
});
