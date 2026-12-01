import test from 'node:test';
import assert from 'node:assert/strict';
import { distance, similarity, speechNorm, spokenMatch, cleanRu, ruTokens, sameTokens } from '../public/js/drill-check.js';
import { PHRASES as EN } from '../public/js/data/phrases.js';
import { PHRASES as TR } from '../public/js/data/tr/phrases.js';
import { PHRASES as DE } from '../public/js/data/de/phrases.js';
import { PHRASES as EL } from '../public/js/data/el/phrases.js';
import { PHRASES as AR } from '../public/js/data/ar/phrases.js';
import { PHRASES as KRC } from '../public/js/data/krc/phrases.js';

test('Расстояние и похожесть строк', () => {
  assert.equal(distance('kitten', 'sitting'), 3);
  assert.equal(distance('', 'abc'), 3);
  assert.equal(similarity('abc', 'abc'), 1);
  assert.ok(similarity('good morning', 'good mornin') > 0.9);
});

test('Нормализация речи: регистр, пунктуация, ударения и огласовки', () => {
  assert.equal(speechNorm('Good morning, Anna!'), 'good morning anna');
  assert.equal(speechNorm('Καλημέρα!'), 'καλημερα');
  assert.equal(speechNorm('مَرْحَبًا'), 'مرحبا');
  assert.equal(speechNorm('I’m  fine.'), "i'm fine");
});

test('«Скажи вслух»: засчитывает похожее произношение, отклоняет другое слово', () => {
  assert.ok(spokenMatch(['Good morning'], 'Good morning!').ok);
  assert.ok(spokenMatch(['the apple'], 'apple').ok, 'слово внутри короткой фразы');
  assert.ok(spokenMatch(['How are you doing'], 'How are you doing?').ok);
  assert.ok(spokenMatch(['how are you doin'], 'How are you doing?').ok);
  assert.ok(spokenMatch(['xyz', 'Wie geht es dir'], 'Wie geht es dir?').ok, 'любой из вариантов распознавания');
  assert.ok(!spokenMatch(['cat'], 'dog').ok);
  assert.ok(!spokenMatch(['good night'], 'Good morning!').ok);
  assert.ok(!spokenMatch([], 'apple').ok);
});

test('«Собери перевод»: плитки и сравнение', () => {
  assert.equal(cleanRu('Здравствуйте! (приветствие мужчине)'), 'Здравствуйте!');
  assert.deepEqual(ruTokens('Как тебя зовут?'), ['как', 'тебя', 'зовут']);
  assert.deepEqual(ruTokens('Я живу в Москве.'), ['я', 'живу', 'в', 'Москве']);
  assert.ok(sameTokens(['Ещё', 'раз'], ['еще', 'раз']));
  assert.ok(!sameTokens(['раз', 'ещё'], ['ещё', 'раз']));
});

test('Для «Собери перевод» и «Скажи вслух» хватает фраз во всех языках', () => {
  for (const [id, list] of Object.entries({ EN, TR, DE, EL, AR, KRC })) {
    const ok = list.filter(p => p.en.split(' ').length <= 7 && ruTokens(p.ru).length >= 2 && ruTokens(p.ru).length <= 7);
    assert.ok(ok.length >= 8, `${id}: ${ok.length} фраз`);
    for (const p of ok) assert.ok(ruTokens(p.ru).every(Boolean), `${id}: ${p.ru}`);
  }
});

test('Фразы, где все слова выучены, не попадают в тренировки', async () => {
  const { phraseMastered } = await import('../public/js/stats.js');
  const { lemma } = await import('../public/js/data/dictionary.js');
  const lang = { tokenRe: /[A-Za-z’'-]+/, lemma, lower: s => s.toLowerCase() };
  const learned = { srs: { due: Date.now() + 864e5, ivl: 3, reps: 2 } };
  const words = { my: learned, mother: { known: 1 }, be: learned, a: learned, doctor: learned };
  assert.ok(phraseMastered('My mother is a doctor.', lang, words), 'is → be по начальной форме');
  assert.ok(!phraseMastered('My father is a doctor.', lang, words), 'father нет в словаре');
  assert.ok(!phraseMastered('My mother is a doctor.', lang, { ...words, doctor: { trained: { wt: true } } }), 'doctor ещё изучается');
  assert.ok(!phraseMastered('!!!', lang, words));
});

test('Фразы Кирпи: вперемешку, без повтора подряд, без грубостей', async () => {
  const { KIRPI_SAYS, pickSay } = await import('../public/js/kirpi-says.js');
  for (const k of ['perfect', 'streak', 'oops', 'done']) assert.ok(KIRPI_SAYS[k].length >= 2, k);
  assert.ok(KIRPI_SAYS.perfect.includes('Молодец!'));
  let prev = '';
  for (let n = 0; n < 50; n++) { const s = pickSay('perfect'); assert.notEqual(s, prev); assert.ok(KIRPI_SAYS.perfect.includes(s)); prev = s; }
  assert.equal(new Set(Array.from({ length: 200 }, () => pickSay('perfect'))).size, KIRPI_SAYS.perfect.length, 'звучат все фразы');
});
