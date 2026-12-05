import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trainingPraise, comboPraise, celebrate, rightAnswer, praise, starShower } from '../public/js/fx.js';

test('похвала после тренировки: чем точнее, тем праздничнее', () => {
  assert.deepEqual(trainingPraise(10, 10), { tier: 'big', text: 'Без единой ошибки!' });
  assert.equal(trainingPraise(8, 10).tier, 'medium');
  assert.equal(trainingPraise(8, 10).text, 'Отлично!');
  assert.equal(trainingPraise(5, 10).text, 'Хорошо!');
  assert.equal(trainingPraise(1, 10).tier, 'small');
  assert.equal(trainingPraise(3, 3).tier, 'medium'); // «без ошибок» — только с 5 вопросов
});

test('серии верных ответов: 3, 5, 10 подряд', () => {
  assert.equal(comboPraise(1), '');
  assert.equal(comboPraise(3), 'Так держать!');
  assert.equal(comboPraise(4), '');
  assert.equal(comboPraise(5), '5 подряд!');
  assert.equal(comboPraise(10), '10 подряд! Огонь!');
});

test('эффекты без браузера молча ничего не делают', () => {
  assert.doesNotThrow(() => { celebrate({ tier: 'big', text: 'Ура', xp: 10 }); rightAnswer({}, { xp: 2, streak: 5 }); praise('Ура'); starShower(null); });
});
