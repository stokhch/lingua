import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, translit, plain, bare, fold, DICT, SETS, SET_INFO } from '../public/js/data/ar/dictionary.js';
import { TEXTS } from '../public/js/data/ar/texts.js';
import { LANDMARKS } from '../public/js/data/ar/landmarks.js';
import { PHRASES } from '../public/js/data/ar/phrases.js';
import { ALL_LESSONS, COURSES } from '../public/js/data/ar/grammar.js';
import { LETTERS } from '../public/js/data/ar/engine.js';
import { BANKS, PURPOSES } from '../public/js/data/leveltest.js';
import { ttsChunks } from '../public/js/tts-chunks.js';

// Слова — как в lang.js (tokenRe арабского): русский перевод в пословицах не кликается и не проверяется
const TOKEN = new RegExp(`[${LETTERS}]+`, 'g');
const HARAKAT = /[ً-ْ]/;

test('Арабский: огласовки снимаются, хамза и ى сводятся для поиска', () => {
  assert.equal(bare('كِتَابٌ'), 'كتاب');
  assert.equal(plain('أَصْدِقَاء'), 'اصدقاء');
  assert.equal(plain('إِلَى'), 'الي');
  assert.equal(fold('مَدْرَسَة'), fold('مدرسه'));
});

test('Арабский: транслитерация по огласовкам', () => {
  const cases = {
    'كِتَاب': 'kitāb', 'كَتَبَ': 'kataba', 'مَدْرَسَة': 'madrasa', 'الشَّمْس': 'ash-shams', 'القَمَر': 'al-qamar',
    'عَرَبِيّ': 'ʻarabī', 'شُكْرًا': 'shukran', 'اِسْم': 'ism', 'هٰذَا': 'hādhā', 'بَيْت': 'bayt', 'مُعَلِّم': 'muʻallim',
    'سُؤَال': 'suʼāl', 'عَلَى': 'ʻalā', 'ذَهَبُوا': 'dhahabū', 'صَبَاح الخَيْر': 'ṣabāḥ al-khayr', 'أُمّ': 'umm'
  };
  for (const [w, t] of Object.entries(cases)) assert.equal(translit(w), t, w);
});

test('Арабский: транскрипция русскими буквами', async () => {
  const { translitRu, LETTER_NAMES } = await import('../public/js/data/ar/engine.js');
  const cases = { 'كِتَاب': 'китаб', 'وَلَد': 'валяд', 'بَيْت': 'байт', 'يَد': 'яд', 'شَمْس': 'шамс', 'خُبْز': 'хубз', 'قَلَم': 'калям', 'يَوْم': 'яум', 'جَمَل': 'джамаль', 'رَأْس': 'ра’с', 'السَّلَامُ': 'ас-саляму' };
  for (const [w, ru] of Object.entries(cases)) assert.equal(translitRu(w), ru, w);
  for (const ch of 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي') assert.ok(LETTER_NAMES[ch], ch);
});

test('Арабский: слитные частицы, окончания и формы сводятся к словарной форме', () => {
  const cases = {
    يكتبون: 'كَتَبَ', كَتَبْتُ: 'كَتَبَ', سأذهب: 'ذَهَبَ', وذهبنا: 'ذَهَبَ', قلت: 'قَالَ', يقولون: 'قَالَ', نمت: 'نَامَ',
    يستخدمون: 'اِسْتَخْدَمَ', اجلسي: 'جَلَسَ', لم: 'لَمْ', يكن: 'كَانَ',
    مدرستي: 'مَدْرَسَة', سيارتها: 'سَيَّارَة', بالحافلة: 'حَافِلَة', للبيت: 'بَيْت', وبالبيت: 'بَيْت', بيوتنا: 'بَيْت',
    الكتب: 'كِتَاب', كتابان: 'كِتَاب', يومين: 'يَوْم', أصدقائي: 'صَدِيق', الأولاد: 'وَلَد', مدارس: 'مَدْرَسَة',
    المستشفى: 'مُسْتَشْفَى', العربية: 'العَرَبِيَّة', 'كِتَابٌ': 'كِتَاب', 'الكِتَابُ': 'كِتَاب'
  };
  for (const [form, base] of Object.entries(cases)) assert.equal(lookup(form).word, base, form);
});

test('Арабский: все слова в текстах и фразах переводятся по клику', () => {
  const missing = new Set();
  for (const body of [...[...TEXTS, ...LANDMARKS].map(t => t.body), ...PHRASES.map(p => p.en)]) for (const tok of body.match(TOKEN)) {
    if (!lookup(tok).translation) missing.add(tok);
  }
  assert.deepEqual([...missing], []);
});

test('Арабский: наборы непустые, слова арабскими буквами и с огласовками', () => {
  assert.deepEqual(Object.keys(SETS).sort(), Object.keys(SET_INFO).sort());
  for (const [id, words] of Object.entries(SETS)) {
    assert.ok(words.length >= 20, id);
    for (const w of words) {
      assert.ok(DICT.get(w), w);
      assert.ok(!/[a-zа-яё]/i.test(w), `латиница или кириллица в слове: ${w}`);
      assert.ok(HARAKAT.test(w), `нет огласовок: ${w}`);
      assert.ok(/^[a-zʼʻāīūḥṣḍṭẓ' -]+$/.test(translit(w)), `транслитерация ${w}: ${translit(w)}`);
    }
  }
  assert.ok(new Set(Object.values(SETS).flat()).size >= 2000);
  for (const p of PURPOSES) { const id = typeof p.set === 'string' ? p.set : p.set.ar; assert.ok(SETS[id], p.id); }
});

test('Арабский: уроки грамматики от алфавита до B1, в выборе правильный ответ среди вариантов', () => {
  assert.ok(ALL_LESSONS.length >= 20);
  for (const lv of ['A0', 'A1', 'A2', 'B1']) assert.ok(COURSES.some(c => c.level === lv), lv);
  const ids = new Set();
  for (const l of ALL_LESSONS) {
    assert.ok(!ids.has(l.id), l.id); ids.add(l.id);
    assert.ok(l.theory && l.exercises.length >= 5, l.id);
    for (const ex of l.exercises) if (ex.type === 'choice') assert.ok(ex.options.includes(ex.a), `${l.id}: ${ex.q}`);
  }
  for (const id of ['ar-alphabet', 'ar-vowels', 'ar-long', 'ar-article']) assert.ok(ids.has(id), id);
  // тропа начинается с букв: все 28 букв встречаются в стартовых уроках
  const start = ALL_LESSONS.filter(l => l.start);
  assert.equal(ALL_LESSONS[0].id, 'ar-letters-1');
  for (const ch of 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي') assert.ok(start.some(l => l.title.includes(ch)), ch);
  assert.ok(BANKS.ar);
  for (const lv of BANKS.ar.levels) for (const [w] of BANKS.ar.items[lv]) assert.ok(/[ء-ي]/.test(w), w);
});

test('Арабский: тексты разных уровней с переводом, уникальные id', () => {
  assert.equal(new Set(TEXTS.map(t => t.id)).size, TEXTS.length);
  for (const lv of ['A0', 'A1', 'A2', 'B1']) assert.ok(TEXTS.filter(t => t.level === lv).length >= 4, lv);
  for (const t of TEXTS) assert.ok(t.title && t.body && t.translation, t.id);
  // тексты для начинающих — с огласовками, B1 — без, как в газетах
  for (const t of TEXTS.filter(x => x.level === 'A0')) assert.ok(HARAKAT.test(t.body), t.id);
  for (const t of TEXTS.filter(x => x.level === 'B1')) assert.ok(!HARAKAT.test(t.body), t.id);
  assert.ok(PHRASES.length >= 60);
});

test('Арабский: озвучка делит длинный текст по предложениям, в том числе по «؟»', () => {
  const parts = ttsChunks('مَا اسْمُكَ؟ ' + 'أَنَا مِنْ رُوسِيَا وَأَتَعَلَّمُ العَرَبِيَّةَ؟ '.repeat(6), 60);
  assert.ok(parts.length > 1 && parts.every(p => p.length <= 60 && /؟$/.test(p)), parts.join(' | '));
});

test('Арабский: литература и тексты о науке — цитаты с переводом, русские заголовки', async () => {
  const { BOOKS } = await import('../public/js/data/ar/books.js');
  const { CULTURE } = await import('../public/js/data/ar/culture.js');
  assert.ok(BOOKS.length >= 10);
  assert.equal(new Set(BOOKS.map(b => b.id)).size, BOOKS.length);
  for (const b of BOOKS) {
    assert.ok(b.title && b.ru && b.author && b.desc && b.quote && b.quoteRu && b.note && b.links.length, b.id);
    assert.ok(HARAKAT.test(b.quote), `цитата без огласовок: ${b.id}`);
  }
  assert.ok(CULTURE.length >= 10);
  for (const t of CULTURE) {
    assert.ok(t.titleRu && t.translation && t.explain?.length, t.id);
    assert.ok(TEXTS.includes(t), `текст не попал в библиотеку: ${t.id}`);
  }
});
