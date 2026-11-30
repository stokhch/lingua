import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, DICT, SETS, SET_INFO } from '../public/js/data/de/dictionary.js';
import { TEXTS } from '../public/js/data/de/texts.js';
import { PHRASES } from '../public/js/data/de/phrases.js';
import { ALL_LESSONS, COURSES } from '../public/js/data/de/grammar.js';

// Слова — как в lang.js (tokenRe немецкого): кириллица в пословицах (перевод) не кликается и не проверяется
const TOKEN = /[A-Za-zÄÖÜäöüßé’'-]+/g;
// Имена людей и клички в текстах — их в словаре нет
const NAMES = new Set(['Paul', 'Anna', 'Thomas', 'Maria', 'Bello', 'Weber', 'Lena', 'Jonas', 'Sara', 'Schulz', 'Mila', 'Tim', 'Julia', 'Novak', 'Anja',
  'Striezelmarkt', 'Hänsel', 'Gretel', 'Jacob', 'Wilhelm', 'Grimm', 'B']); // «B» — из «Niveau B eins»

test('Немецкий: окончания и формы сводятся к словарной форме', () => {
  const cases = {
    Kinder: 'kind', Kindern: 'kind', Häuser: 'haus', Städte: 'stadt', Frauen: 'frau', Mütter: 'mutter',
    arbeitet: 'arbeiten', wohnst: 'wohnen', spielte: 'spielen', gespielt: 'spielen', gegessen: 'essen',
    fährt: 'fahren', ging: 'gehen', bin: 'sein', hatte: 'haben', kann: 'können', möchte: 'mögen',
    aufgestanden: 'aufstehen', eingekauft: 'einkaufen', anzurufen: 'anrufen', verstanden: 'verstehen',
    größten: 'groß', älter: 'alt', besser: 'gut', großen: 'groß', meine: 'mein', keinen: 'kein', dem: 'der', mir: 'ich', "geht's": "wie geht's"
  };
  Object.assign(cases, { zurückbringt: 'zurückbringen', griff: 'greifen', gewöhnen: 'gewöhnen', wurden: 'werden', dachte: 'denken' });
  for (const [form, base] of Object.entries(cases)) assert.equal(lookup(form).word, base, form);
});

test('Немецкий: у существительных в переводе указан род', () => {
  assert.equal(DICT.get('haus'), 'дом (das)');
  assert.equal(DICT.get('stadt'), 'город (die)');
  assert.equal(DICT.get('hund'), 'собака (der)');
  assert.equal(DICT.get('eltern'), 'родители (мн. ч.)');
});

test('Немецкий: все слова в текстах и фразах (кроме имён) переводятся по клику', () => {
  const missing = new Set();
  for (const body of [...TEXTS.map(t => t.body), ...PHRASES.map(p => p.en)]) for (const tok of body.match(TOKEN)) {
    if (NAMES.has(tok) || !/\p{L}/u.test(tok)) continue;
    // составные через дефис (West-Berlin) переводятся по частям
    if (!lookup(tok).translation && tok.split('-').some(p => p && !NAMES.has(p) && !lookup(p).translation)) missing.add(tok);
  }
  assert.deepEqual([...missing], []);
});

test('Немецкий: наборы непустые, у каждого слова есть перевод', () => {
  assert.deepEqual(Object.keys(SETS).sort(), Object.keys(SET_INFO).sort());
  for (const [id, words] of Object.entries(SETS)) {
    assert.ok(words.length >= 20, id);
    for (const w of words) { assert.ok(DICT.get(w), w); assert.equal(w, w.toLowerCase(), w); }
  }
  assert.ok(DICT.size >= 600);
  for (const id of ['start', 'travel', 'verbs', 'work', 'emotions']) assert.ok(SETS[id], id); // наборы, которые советует тест на уровень
});

test('Немецкий: в упражнениях с выбором правильный ответ есть среди вариантов', () => {
  assert.ok(ALL_LESSONS.length >= 30);
  for (const lv of ['A0', 'A1', 'A2', 'B1']) assert.ok(COURSES.some(c => c.level === lv), lv);
  const ids = new Set();
  for (const l of ALL_LESSONS) {
    assert.ok(!ids.has(l.id)); ids.add(l.id);
    for (const ex of l.exercises) if (ex.type === 'choice') assert.ok(ex.options.includes(ex.a), `${l.id}: ${ex.q}`);
  }
});

test('Немецкий: тексты разных уровней с уникальными id', () => {
  assert.equal(new Set(TEXTS.map(t => t.id)).size, TEXTS.length);
  // до B1 включительно на каждом уровне есть что почитать
  for (const lv of ['A0', 'A1', 'A2', 'B1']) assert.ok(TEXTS.filter(t => t.level === lv).length >= 4, lv);
  assert.ok(PHRASES.length >= 60);
});

test('Немецкий: курс к тесту на гражданство (Einbürgerungstest) — в тропе B1, ссылки на официальные сайты', async () => {
  const { trackContent } = await import('../public/js/trail.js');
  const { EINB_LINKS } = await import('../public/js/data/de/grammar-einb.js');
  const course = COURSES.find(c => c.id === 'de-einb');
  assert.ok(course, 'курс de-einb');
  assert.equal(course.level, 'B1');
  const b1 = trackContent({ id: 'de', SETS, SET_INFO, TEXTS, COURSES, ALL_LESSONS }).B1;
  for (const id of ['format', 'democracy', 'history', 'society', 'laender', 'language']) {
    const l = course.lessons.find(x => x.id === `de-einb-${id}`);
    assert.ok(l, id);
    assert.ok(b1.lessons.some(x => x.id === l.id), l.id);
    assert.ok(l.exercises.length >= 8, l.id);
  }
  // все внешние ссылки — только на сайты BAMF и официальные тексты законов
  for (const l of course.lessons) for (const [, href] of l.theory.matchAll(/href="(https?:[^"]+)"/g)) {
    assert.match(href, /^https:\/\/(www\.bamf\.de|oet\.bamf\.de|www\.gesetze-im-internet\.de)\//, `${l.id}: ${href}`);
  }
  for (const key of ['catalog', 'practice', 'info']) assert.ok(course.lessons.some(l => l.theory.includes(EINB_LINKS[key])), key);
});

test('Немецкий: курс к австрийскому тесту на гражданство — в тропе B1, ссылки только на официальные сайты', async () => {
  const { trackContent } = await import('../public/js/trail.js');
  const { STB_AT_LINKS } = await import('../public/js/data/de/grammar-stb-at.js');
  const course = COURSES.find(c => c.id === 'de-stb-at');
  assert.ok(course, 'курс de-stb-at');
  assert.equal(course.level, 'B1');
  const b1 = trackContent({ id: 'de', SETS, SET_INFO, TEXTS, COURSES, ALL_LESSONS }).B1;
  for (const id of ['format', 'democracy', 'history-1', 'history-2', 'laender', 'wien', 'words']) {
    const l = course.lessons.find(x => x.id === `de-stb-at-${id}`);
    assert.ok(l, id);
    assert.ok(b1.lessons.some(x => x.id === l.id), l.id);
    assert.ok(l.exercises.length >= 8, l.id);
    for (const ex of l.exercises) if (ex.type === 'choice') {
      assert.ok(ex.options.includes(ex.a), `${l.id}: ${ex.q}`);
      assert.equal(new Set(ex.options).size, ex.options.length, `${l.id}: ${ex.q}`);
    }
  }
  // внешние ссылки — только на сайты австрийского государства и земель
  for (const l of course.lessons) for (const [, href] of l.theory.matchAll(/href="(https?:[^"]+)"/g)) {
    assert.match(href, /^https:\/\/([\w-]+\.)*(gv\.at|burgenland\.at)\//, `${l.id}: ${href}`);
  }
  for (const key of Object.keys(STB_AT_LINKS)) {
    assert.ok(course.lessons.some(l => l.theory.includes(STB_AT_LINKS[key])), key);
  }
});

test('Немецкий: новые наборы A2, B1 и B2 попадают в свои тропы и не повторяют старые темы', async () => {
  const { trackContent } = await import('../public/js/trail.js');
  const { LEVEL_INFO } = await import('../public/js/data/de/level-sets.js');
  const c = trackContent({ id: 'de', SETS, SET_INFO, TEXTS, COURSES, ALL_LESSONS });
  const want = { A2: ['jobsDe', 'officeDe', 'notfallDe', 'phoneDe'], B1: ['umweltDe', 'charakterDe', 'urlaubDe', 'ernaehrungDe'],
    B2: ['advHealthDe', 'advTechDe', 'advDebateDe', 'advMediaDe', 'advMedizinDe'] };
  for (const [track, ids] of Object.entries(want)) for (const id of ids) {
    assert.ok(c[track].sets.includes(id), `${id} в тропе ${track}`);
    assert.ok(SETS[id].length >= 30, id);
  }
  assert.deepEqual(Object.keys(LEVEL_INFO).sort(), Object.values(want).flat().sort());
  // слова новых наборов почти не пересекаются с прежними тематическими наборами
  const old = new Set(Object.entries(SETS).filter(([id]) => !LEVEL_INFO[id]).flatMap(([, ws]) => ws));
  for (const id of Object.keys(LEVEL_INFO)) {
    const dup = SETS[id].filter(w => old.has(w));
    assert.ok(dup.length <= 3, `${id}: ${dup.join(', ')}`);
  }
});
