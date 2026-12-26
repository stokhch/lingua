import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, DICT, SETS, SET_INFO } from '../public/js/data/de/dictionary.js';
import { TEXTS } from '../public/js/data/de/texts.js';
import { COURSES, ALL_LESSONS } from '../public/js/data/de/grammar.js';
import { ADV_RAW } from '../public/js/data/de/advanced-sets.js';
import { shelfOf, SHELVES } from '../public/js/materials.js';
import { textTerms, termLookup } from '../public/js/text-terms.js';

// Слова — как в lang.js (tokenRe немецкого): кириллица в пословицах (перевод) не кликается и не проверяется
const TOKEN = /[A-Za-zÄÖÜäöüßé’'-]+/g;
// Имена людей в текстах библиотеки — их в словаре нет
const NAMES = new Set(['Mila', 'Anna', 'Jonas', 'Novak', 'Sara', 'Schulz', 'Julia', 'Weber', 'Tim', 'Lena', 'Anja', 'Grimm', 'Paul', 'Thomas']);
const lib = TEXTS.filter(t => t.id.startsWith('de-l-'));

test('Немецкая библиотека: материалы от A0 до C1 на всех полках', () => {
  assert.ok(lib.length >= 35, `всего ${lib.length}`);
  assert.equal(new Set(TEXTS.map(t => t.id)).size, TEXTS.length);
  const ids = new Set(SHELVES.map(s => s.id));
  for (const t of lib) {
    assert.ok(t.title && t.body && ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(t.level), t.id);
    assert.ok(ids.has(shelfOf(t)) && t.shelf === shelfOf(t), t.id);
  }
  for (const lv of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']) assert.ok(TEXTS.filter(t => t.level === lv).length >= 6, lv);
  for (const lv of ['B2', 'C1']) assert.ok(lib.filter(t => t.level === lv).length >= 6, lv);
  const used = new Set(lib.map(shelfOf));
  for (const sh of ['reading', 'dialogs', 'phrasebook', 'tales', 'wisdom', 'culture']) assert.ok(used.has(sh), sh);
});

test('Немецкая библиотека: каждое слово переводится по клику', () => {
  for (const t of lib) {
    const miss = t.body.match(TOKEN).filter(w => !NAMES.has(w) && !lookup(w).translation && w.split('-').some(p => p && !lookup(p).translation));
    assert.deepEqual(miss, [], t.id);
  }
  // трудные формы находят словарную форму
  const cases = { spann: 'spinnen', gesponnen: 'spinnen', riss: 'reißen', galt: 'gelten', übernimmt: 'übernehmen', abgeholzt: 'abholzen', Fingern: 'finger', Boten: 'bote', lösten: 'auflösen', Wiederhören: 'auf wiederhören' };
  for (const [form, base] of Object.entries(cases)) assert.equal(lookup(form).word, base, form);
});

test('Немецкий B2–C1: продвинутые наборы слов с переводом', () => {
  const ids = Object.keys(ADV_RAW);
  assert.ok(ids.length >= 6);
  const words = new Set();
  for (const id of ids) {
    assert.ok(SET_INFO[id]?.title.startsWith('B2–C1'), id);
    assert.ok(SETS[id].length >= 38, id);
    for (const w of SETS[id]) { assert.ok(DICT.get(w), `${id}: ${w}`); assert.equal(w, w.toLowerCase(), w); assert.ok(!w.includes(' '), w); words.add(w); }
  }
  assert.ok(words.size >= 220, `всего ${words.size}`);
});

test('Немецкий B2–C1: грамматика до C1, ответ есть среди вариантов', () => {
  for (const lv of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']) assert.ok(COURSES.some(c => c.level === lv), lv);
  assert.equal(new Set(ALL_LESSONS.map(l => l.id)).size, ALL_LESSONS.length);
  const adv = ALL_LESSONS.filter(l => /^de-(b2|c1)-/.test(l.id));
  assert.ok(adv.length >= 10);
  for (const l of adv) {
    assert.ok(l.theory && l.exercises.length >= 6, l.id);
    for (const ex of l.exercises) if (ex.type === 'choice') assert.ok(ex.options.includes(ex.a) && new Set(ex.options).size === ex.options.length, `${l.id}: ${ex.q}`);
  }
});

test('Немецкий: тексты о 10 самых красивых городах Германии A2–B2, все слова переводятся по клику', () => {
  const cities = TEXTS.filter(t => t.id.startsWith('de-l-city-'));
  assert.equal(cities.length, 10);
  for (const lv of ['A2', 'B1', 'B2']) assert.ok(cities.some(t => t.level === lv), lv);
  for (const t of cities) {
    assert.equal(shelfOf(t), 'culture', t.id);
    const miss = t.body.match(TOKEN).filter(w => !NAMES.has(w) && !lookup(w).translation && w.split('-').some(p => p && !lookup(p).translation));
    assert.deepEqual(miss, [], t.id);
  }
  for (const [form, base] of Object.entries({ Schloss: 'schloss', Franken: 'franken', stürzte: 'einstürzen', Kaufleute: 'kaufmann' })) assert.equal(lookup(form).word, base, form);
});

test('Немецкий A1: бытовые тексты с полным переводом попадают в тропу A0–A1', async () => {
  const { trackContent } = await import('../public/js/trail.js');
  const de = await import('../public/js/data/de/dictionary.js');
  const { COURSES } = await import('../public/js/data/de/grammar.js');
  const ids = ['de-l-baeckerei', 'de-l-bus', 'de-l-kleidung', 'de-l-telefon', 'de-l-nachbarn', 'de-l-freund', 'de-l-park', 'de-l-fruehstueck', 'de-l-krank', 'de-l-fr-uhrzeit'];
  const a1 = trackContent({ ...de, TEXTS, COURSES, ALL_LESSONS }).A1.texts.map(t => t.id);
  for (const id of ids) {
    const t = TEXTS.find(x => x.id === id);
    assert.ok(t && t.level === 'A1', id);
    assert.ok(a1.includes(id), id);
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, `${id}: абзацы перевода`);
  }
  assert.ok(TEXTS.filter(t => t.level === 'A1').length >= 25);
});

test('Немецкий: тексты по темам Deutsche Welle — A2 и B1, перевод целиком, все слова переводятся по клику', () => {
  const dw = TEXTS.filter(t => t.id.startsWith('de-l-dw-'));
  assert.equal(dw.filter(t => t.level === 'A2').length, 8);
  assert.equal(dw.filter(t => t.level === 'B1').length, 5);
  for (const t of dw) {
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, `${t.id}: абзацы перевода`);
    const words = new Set(t.body.match(TOKEN).map(w => w.toLowerCase()));
    for (const w of Object.keys(t.terms || {})) assert.ok(words.has(w) || [...words].some(x => lookup(x).word === w), `${t.id}: ${w}`);
  }
  // значение по контексту текста важнее общего словаря
  const de = { lookup, lower: s => s.toLowerCase() };
  const tr = (id, w) => termLookup(w, textTerms(dw.find(t => t.id === id), de), de)?.translation;
  assert.match(tr('de-l-dw-stadttour', 'Laden'), /магазин/);
  assert.match(tr('de-l-dw-konzert', 'Rock'), /музыка/);
  assert.match(tr('de-l-dw-schwimmen', 'Seite'), /сторона/);
  assert.equal(lookup('reicht').word, 'reichen');
});
