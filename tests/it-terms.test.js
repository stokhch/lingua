import test from 'node:test';
import assert from 'node:assert/strict';
import { textTerms, termLookup } from '../public/js/text-terms.js';
import { unmarkedWords } from '../public/js/text-known.js';
import { IT_TERMS, IT_TERMS_MAP, IT_MARKERS, IT_MIN } from '../public/js/data/en/it-terms.js';
import { TEXTS as IT_TEXTS } from '../public/js/data/en/library/it-team.js';
import * as en from '../public/js/data/dictionary.js';

const EN = {
  letters: 'A-Za-z', tokenRe: /[A-Za-z’'-]+/g, lower: s => s.toLowerCase(), lookup: en.lookup,
  TOPIC_TERMS: [{ topics: ['IT и команда'], terms: IT_TERMS_MAP, markers: IT_MARKERS, min: IT_MIN }]
};
const tr = (raw, t) => (termLookup(raw, textTerms(t, EN), EN) || en.lookup(raw)).translation;

test('IT: stream — «поток», а не «ручей»', () => {
  const t = { topic: 'IT и команда', body: 'We read a stream of events.' };
  assert.match(tr('stream', t), /поток/);
  assert.doesNotMatch(tr('stream', t), /ручей/);
  assert.match(tr('streams', t), /поток/, 'и во множественном числе');
});

test('IT: другие слова с бытовым значением в общем словаре', () => {
  const t = { topic: 'IT и команда', body: '' };
  assert.match(tr('button', t), /кнопка/);
  assert.match(tr('release', t), /релиз/);
  assert.match(tr('feature', t), /функция/);
  assert.match(tr('crashed', t), /падать|сбой/);
  assert.match(tr('branch', t), /ветка/);
  assert.match(tr('deployed', t), /развернуть/, 'слово, которого нет в общем словаре, с окончанием');
});

test('Вне IT-контекста общий словарь не меняется', () => {
  const t = { topic: 'Природа', body: 'Two friends played in a stream near the hills.' };
  assert.equal(tr('stream', t), en.lookup('stream').translation);
  assert.match(tr('stream', t), /ручей/);
});

test('Свой текст про программирование тоже получает IT-значения', () => {
  const body = 'Our backend developer wrote code that reads a stream from the server and logs every bug.';
  assert.match(tr('stream', { body }), /поток/);
  assert.match(tr('stream', { body: 'A small stream runs past our house.' }), /ручей/);
});

test('Тексты «IT и команда»: свои значения слов (minutes — минуты, plant — растение)', () => {
  const t = IT_TEXTS[0];
  assert.ok(IT_TEXTS.every(x => x.terms), 'у каждого текста серии есть свои значения');
  assert.match(tr('minutes', t), /минуты/);
  assert.match(tr('plants', t), /растение/);
  assert.match(tr('button', t), /кнопка/);
});

test('После чтения IT-текста слова предлагаются с IT-переводом', () => {
  const t = { topic: 'IT и команда', body: 'Press the button. The stream is fast.' };
  const list = unmarkedWords(t.body, EN, {}, new Set(), textTerms(t, EN));
  const get = w => list.find(x => x.w === w)?.t || '';
  assert.match(get('button'), /кнопка/);
  assert.match(get('stream'), /поток/);
});

test('В IT-словаре нет пустых строк и повторов', () => {
  const lines = IT_TERMS.trim().split('\n').map(l => l.split('|'));
  assert.ok(lines.length > 50);
  for (const [w, t] of lines) assert.ok(w && t && w === w.toLowerCase(), w);
  assert.equal(new Set(lines.map(([w]) => w)).size, lines.length, 'слова не повторяются');
});

test('Не путать: building — не build, тексты про такси и интернет — не IT', () => {
  const t = { topic: 'IT и команда', body: '' };
  assert.doesNotMatch(tr('building', t), /сборка/);
  assert.equal(textTerms({ topic: 'Работа', body: 'Drivers use apps; the app and its algorithm decide.' }, EN).length, 0);
});
