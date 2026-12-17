import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCorpus, indexCorpus, findContext, gapParts, pickDistractors, ruKind, letterHint, spansIn, basicWords, wordParts } from '../public/js/ctx-pick.js';
import * as en from '../public/js/data/dictionary.js';
import * as de from '../public/js/data/de/dictionary.js';
import { TEXTS as DE_TEXTS } from '../public/js/data/de/texts.js';
import { PHRASES as DE_PHRASES } from '../public/js/data/de/phrases.js';

const lang = {
  tokenRe: /[A-Za-z’'-]+/g, lemma: en.lemma, lookup: en.lookup, SETS: en.SETS,
  PHRASES: [{ en: 'I go to school every day.', ru: 'Я хожу в школу каждый день.' }, { en: 'Can you look after my dog?', ru: 'Присмотришь за моей собакой?' }],
  TEXTS: [{ title: 'Morning', body: 'Go! Yesterday I went to the old park with my friend Tom. We go there and go back. She looks after her little brother every evening.' }]
};
const idx = indexCorpus(buildCorpus(lang), lang);
const fixed = () => 0.5;

test('«Слово в контексте»: корпус из фраз и предложений текстов (с названием)', () => {
  const c = buildCorpus(lang);
  assert.equal(c[0].s, 'I go to school every day.');
  assert.equal(c[0].ru, undefined, 'перевод предложения целиком больше не показываем');
  assert.ok(c.some(x => x.src === 'Morning' && x.s.startsWith('Yesterday')));
});

test('«Слово в контексте»: выбирает предложение средней длины и с одним вхождением', () => {
  const advanced = { ...lang, SETS: {} };
  const f = findContext({ w: 'go', t: 'идти' }, idx, advanced, { rnd: fixed });
  assert.equal(f.sent, 'I go to school every day.');
  const g = findContext({ w: 'go', t: 'идти' }, idx, advanced, { rnd: fixed, exclude: f.sent });
  assert.equal(g.sent, 'Yesterday I went to the old park with my friend Tom.', 'короткое «Go!» и предложение с тремя go хуже');
  assert.equal(g.form, 'went');
  assert.equal(g.src, 'Morning');
  const used = findContext({ w: 'go', t: 'идти' }, idx, advanced, { rnd: fixed, used: new Set([f.sent]) });
  assert.notEqual(used.sent, f.sent, 'не повторяет предложение, которое уже было в тренировке');
});

test('«Слово в контексте»: своё предложение ученика — в приоритете', () => {
  const f = findContext({ w: 'go', t: 'идти', ctx: 'We go there and go back.' }, idx, { ...lang, SETS: {} }, { rnd: fixed });
  assert.equal(f.sent, 'We go there and go back.');
  assert.equal(f.spans.length, 2);
});

test('«Слово в контексте»: все вхождения слова скрыты пропусками', () => {
  const s = 'We go there and go back.';
  const parts = gapParts(s, spansIn(s, 'go', idx, lang));
  assert.deepEqual(parts, [{ text: 'We ' }, { gap: 'go' }, { text: ' there and ' }, { gap: 'go' }, { text: ' back.' }]);
  assert.ok(!parts.filter(p => p.text).some(p => /\bgo\b/.test(p.text)));
});

test('«Слово в контексте»: выражения из нескольких слов тоже тренируются', () => {
  const f = findContext({ w: 'look after', t: 'присматривать' }, idx, lang, { rnd: fixed });
  assert.equal(f.sent, 'Can you look after my dog?');
  assert.equal(f.form, 'look after');
  const s = 'Please look after my cat.';
  assert.deepEqual(spansIn(s, 'look after', idx, lang), [{ at: 7, form: 'look after' }]);
});

test('«Слово в контексте»: варианты ответа — та же часть речи, без слов из предложения', () => {
  assert.equal(ruKind('идти; ходить'), 'verb');
  assert.equal(ruKind('красивый'), 'adj');
  assert.equal(ruKind('дом'), 'other');
  const pool = [{ w: 'house', t: 'дом' }, { w: 'friend', t: 'друг' }, { w: 'run', t: 'бежать' }, { w: 'eat', t: 'есть' }, { w: 'swim', t: 'плавать' }, { w: 'park', t: 'парк' }, { w: 'go', t: 'идти' }];
  const d = pickDistractors({ w: 'go', t: 'идти' }, pool, 'Yesterday I went to the old park with my friend Tom.', idx, 3, fixed);
  assert.equal(d.length, 3);
  assert.deepEqual([...d].sort(), ['eat', 'run', 'swim'], 'глаголы; park и friend уже стоят в предложении');
});

test('«Слово в контексте»: подсказка по буквам', () => {
  assert.equal(letterHint('went'), 'w _ _ _');
  assert.equal(letterHint("don't"), "d _ _ ' _");
});

test('«Слово в контексте»: немецкий корпус строится быстро и находит формы', () => {
  const L = { tokenRe: /[A-Za-zÄÖÜäöüß’'-]+/g, lemma: de.lemma, TEXTS: DE_TEXTS, PHRASES: DE_PHRASES };
  const t0 = Date.now();
  const di = indexCorpus(buildCorpus(L), L);
  assert.ok(Date.now() - t0 < 1500);
  const f = findContext({ w: 'gehen', t: 'идти' }, di, L, { rnd: fixed });
  assert.ok(f && f.spans.length >= 1);
});

test('«Слово в контексте»: перевод по клику — только у неэлементарных и незнакомых слов', () => {
  const basic = basicWords(lang);
  assert.ok(basic.has('the') && basic.has('and'));
  const parts = wordParts('Yesterday I went to the old park with my friend Tom.', lang, idx, { basic, skip: new Set(['friend']) });
  const words = parts.filter(p => p.word).map(p => p.word);
  assert.ok(words.includes('park'), 'park — не базовое слово');
  for (const w of ['I', 'to', 'the', 'my', 'with', 'friend', 'Tom']) assert.ok(!words.includes(w), `${w} без перевода по клику`);
  assert.equal(parts.map(p => p.word || p.text).join(''), 'Yesterday I went to the old park with my friend Tom.', 'текст не теряется');
  assert.ok(parts.find(p => p.word === 'park').t);
});

// ---------- «Мозговой штурм»: пример употребления под уровень ----------
import { pickExample, exampleWindow, answerExample, answerExampleTranslation, buildAnswerCorpus, bilingualExamples } from '../public/js/ctx-pick.js';

const exLang = {
  tokenRe: /[A-Za-z’'-]+/g, lemma: en.lemma, lookup: en.lookup, SETS: en.SETS, SET_INFO: en.SET_INFO, DICT: en.DICT,
  PHRASES: [{ en: 'I like my dog.', ru: 'Я люблю свою собаку.' }],
  TEXTS: [{ title: 'Park', body: 'Although the weather was unexpectedly miserable, the ecologist insisted on walking her elderly dog around the enormous park twice. The dog is big.' }]
};
const exIdx = indexCorpus(buildCorpus(exLang), exLang);
const exBasic = basicWords(exLang);
const longCtx = 'Despite considerable reluctance, the committee eventually acknowledged that the dog had behaved remarkably well throughout the ceremony.';

test('«Мозговой штурм»: новичку — короткий простой пример, а не длинное предложение из текста', () => {
  for (const lv of ['A1', 'A2', null]) {
    const ex = pickExample({ w: 'dog', t: 'собака', ctx: longCtx }, exIdx, exLang, lv, { basic: exBasic, rnd: fixed });
    assert.ok(ex, lv);
    assert.ok(ex.sent.split(' ').length <= exampleWindow(lv).hi, `${lv}: ${ex.sent}`);
    assert.notEqual(ex.sent, longCtx);
  }
});

test('«Мозговой штурм»: нет простого примера — новичку пример не показываем', () => {
  const ex = pickExample({ w: 'ecologist', t: 'эколог' }, exIdx, exLang, 'A1', { basic: exBasic, rnd: fixed });
  assert.equal(ex, null);
});

test('«Мозговой штурм»: на высоком уровне годятся и длинные предложения, своё — в приоритете', () => {
  const ex = pickExample({ w: 'ecologist', t: 'эколог' }, exIdx, exLang, 'C1', { basic: exBasic, rnd: fixed });
  assert.match(ex.sent, /^Although/);
  const ctx = 'My friend works as an ecologist in the national park.';
  const own = pickExample({ w: 'ecologist', t: 'эколог', ctx }, exIdx, exLang, 'B2', { basic: exBasic, rnd: fixed });
  assert.equal(own.sent, ctx);
});

test('Для базового слова даже на C1 у примера простая лексика и короткое предложение', () => {
  const word = { w: 'dog', ctx: longCtx };
  const simple = 'My dog likes milk.';
  const index = indexCorpus([{ s: 'Her dog detests cacophony.' }, { s: simple }], exLang);
  assert.equal(pickExample(word, index, exLang, 'C1', { rnd: fixed }).sent, simple);
  assert.equal(findContext(word, index, exLang, { level: 'C1', rnd: fixed }).form, 'dog');
  assert.equal(answerExample(word, index, exLang, 'C1'), simple);
  assert.equal(answerExample({ w: 'apple' }, index, { ...exLang, id: 'en' }, 'C1'), 'I want an apple.');
});

test('«Мозговой штурм»: окно длины растёт с уровнем', () => {
  assert.ok(exampleWindow('A1').hi < exampleWindow('B1').hi);
  assert.ok(exampleWindow('B1').hi < exampleWindow('C1').hi);
  assert.deepEqual(exampleWindow(null), exampleWindow('A2'));
});

test('Пример после ошибки до B1 остаётся коротким, на продвинутом уровне доступны длинные примеры', () => {
  assert.match(answerExample({ w: 'dog' }, exIdx, exLang, 'A1', exBasic), /\bdog\b/i);
  for (const level of ['A0', 'A1', 'A2', 'B1']) assert.equal(answerExample({ w: 'ecologist' }, exIdx, exLang, level, exBasic), '');
  assert.match(answerExample({ w: 'ecologist' }, exIdx, exLang, 'C1', exBasic), /^Although/);
  assert.equal(answerExample({ w: 'zeppelin' }, exIdx, exLang, 'A1', exBasic), '');
  assert.equal(answerExample({ w: 'zeppelin', ctx: 'The zeppelin is here.' }, exIdx, exLang, 'A1', exBasic), 'The zeppelin is here.');
});

test('Задание на контекст до B1 выбирает короткое предложение и сохраняет места пропусков', () => {
  for (const level of ['A0', 'A1', 'A2', 'B1']) {
    const example = findContext({ w: 'dog', ctx: longCtx }, exIdx, exLang, { level, basic: exBasic, rnd: fixed });
    assert.ok(example.sent.split(' ').length <= exampleWindow(level).hi, level);
    assert.equal(example.form, 'dog');
    assert.equal(example.sent.slice(example.spans[0].at, example.spans[0].at + 3), 'dog');
  }
  assert.equal(findContext({ w: 'ecologist' }, exIdx, exLang, { level: 'B1' }), null);
});

test('После ошибки на приветствии показывается реплика с контекстом', () => {
  assert.match(answerExample({ w: 'merhaba' }, exIdx, { ...exLang, id: 'tr' }, 'A1', exBasic), /^Merhaba, .+/);
});

test('Пример находит предложение с выражением без огласовок и сохраняет исходное написание', () => {
  const ar = {
    tokenRe: /[\p{Script=Arabic}\p{M}]+/u,
    lower: s => s,
    lemma: s => s.replace(/\p{M}/gu, ''),
    plain: s => s.replace(/\p{M}/gu, ''),
    PHRASES: [{ en: 'أَنَا مِنْ رُوسِيَا.', ru: 'Я из России.' }]
  };
  const idx = indexCorpus(buildCorpus(ar), ar);
  const reply = findContext({ w: 'أنا من', t: 'я из' }, idx, ar);
  assert.equal(reply.form, 'أَنَا مِنْ');
  assert.equal(answerExampleTranslation({ w: 'أنا من' }, reply.sent, ar), 'Я из России.');
});

test('Примеры из грамматики используют заполненное предложение на изучаемом языке', () => {
  const extended = { ...exLang, ALL_LESSONS: [{ exercises: [
    { q: 'I showed my ___ at the airport.', a: 'passport' },
    { q: 'Я показал ___ в аэропорту.', a: 'passport' },
    { q: 'I took my ___ and ___.', a: 'passport' }
  ] }] };
  assert.deepEqual(buildAnswerCorpus(extended), [{ s: 'I showed my passport at the airport.' }]);
});

test('Добавленный пример на обычное слово имеет локальный перевод', () => {
  const en = { ...exLang, id: 'en' };
  const word = { w: 'banana' };
  const example = answerExample(word, exIdx, en, 'A1', exBasic);
  assert.equal(example, 'I eat a banana.');
  assert.equal(answerExampleTranslation(word, example, en), 'Я ем банан.');
});

test('Локальные переводы предложений берутся из параллельных абзацев с совпадающей разметкой', () => {
  const lang = { TEXTS: [{
    body: 'It is cold. Take a coat.\n\nIt rained. We stayed at home.',
    translation: 'Холодно. Возьми пальто.\n\nИз-за дождя мы остались дома.'
  }] };
  assert.deepEqual([...bilingualExamples(lang)], [['It is cold.', 'Холодно.'], ['Take a coat.', 'Возьми пальто.']]);
});
