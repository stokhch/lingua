import test from 'node:test';
import assert from 'node:assert/strict';
import { unmarkedWords } from '../public/js/text-known.js';
import * as en from '../public/js/data/dictionary.js';
import * as de from '../public/js/data/de/dictionary.js';

const EN = { letters: 'A-Za-z', lower: s => s.toLowerCase(), lookup: en.lookup };

test('После чтения: слова текста не из словаря, с переводом, без повторов', () => {
  const r = unmarkedWords('The cat sat. The cats were big and the dog was big.', EN, { cat: { w: 'cat' } });
  const ws = r.map(x => x.w);
  assert.ok(!ws.includes('cat'), 'слово из словаря (и его формы) не предлагаем');
  assert.ok(ws.includes('big') && ws.includes('dog'));
  assert.equal(ws.filter(w => w === 'big').length, 1);
  assert.equal(ws.filter(w => w === 'be').length, 1, 'were и was — одно слово be');
  assert.ok(r.every(x => x.t), 'у каждого есть перевод');
});

test('Имена и слова, которые открывали при чтении, не предлагаем', () => {
  const ws = unmarkedWords("Yesterday Tom went to London. Anna is happy. A dog.", EN, {}, new Set(['happy'])).map(x => x.w);
  assert.ok(ws.includes('yesterday'), 'с большой буквы в начале предложения — обычное слово');
  assert.ok(!ws.includes('tom') && !ws.includes('london') && !ws.includes('anna'));
  assert.ok(!ws.includes('happy'), 'открывал при чтении — значит, не уверен');
  assert.ok(!ws.includes('a'), 'однобуквенные пропускаем');
});

test('Немецкий: существительные с большой буквы — не имена', () => {
  const DE = { letters: 'A-Za-zÄÖÜäöüß', lower: de.lower, lookup: de.lookup, nounCaps: true };
  const ws = unmarkedWords('Ich habe einen Hund und ein Haus.', DE).map(x => x.w);
  assert.ok(ws.some(w => /hund/i.test(w)) || ws.some(w => /haus/i.test(w)), ws.join(','));
});

test('Текст, где ученик знает все слова, считается известным', async () => {
  const { textMastered } = await import('../public/js/text-known.js');
  const EL = { ...EN, lemma: en.lemma };
  const known = { known: 1 }, learned = { srs: { due: Date.now() + 864e5, ivl: 3, reps: 2 } };
  const body = 'Tom has a big dog. The dogs were happy.';
  const keys = new Set(unmarkedWords(body, EN).map(x => x.w));
  const words = Object.fromEntries([...keys].map((k, i) => [k, i % 2 ? known : learned]));
  assert.ok(textMastered(body, EL, words), 'все слова выучены или «знаю», имя Tom и однобуквенное a не мешают');
  const [first] = keys;
  assert.ok(!textMastered(body, EL, { ...words, [first]: { trained: { wt: true } } }), 'слово ещё изучается');
  const rest = { ...words }; delete rest[first];
  assert.ok(!textMastered(body, EL, rest), 'слова нет в словаре');
  assert.ok(!textMastered('', EL, words));
});
