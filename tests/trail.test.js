import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTrail, chunkWords, migrateChests, evenGroups, trailPracticeSteps, wordStepProgress, TRAIL_STEP_EARNED, CHUNK, CHEST_EVERY, CHEST_XP, GOLD_EVERY } from '../public/js/trail.js';
import * as en from '../public/js/data/dictionary.js';
import { TEXTS } from '../public/js/data/texts.js';
import { ALL_LESSONS } from '../public/js/data/grammar.js';

const words = n => Array.from({ length: n }, (_, i) => `w${i}`);
const lang = {
  id: 'xx',
  SETS: { a: words(30), b: words(5).map(w => 'b' + w), empty: [] },
  SET_INFO: { a: { title: 'Альфа' }, b: { title: 'Бета' }, empty: { title: 'Пусто' } },
  TEXTS: [{ id: 't1', title: 'Т1' }, { id: 't2', title: 'Т2' }, { id: 't3', title: 'Т3' }],
  ALL_LESSONS: [{ id: 'l1', title: 'У1' }]
};
const learned = { srs: { due: 0 }, trained: {} };

test('Сундуки примерно через каждые шесть шагов всей Тропы, включая переходы между главами', () => {
  const t = buildTrail(lang, {});
  assert.deepEqual(t.chapters.map(c => c.title), ['Альфа', 'Бета', 'Дальние тропы']);
  const a = t.chapters[0].items;
  // Восьмишаговая тропа делится на две группы по четыре шага.
  assert.deepEqual(a.map(i => i.type), ['words', 'words', 'words', 'text', 'chest', 'lesson']);
  assert.equal(a[2].size, 30 - 2 * CHUNK);
  assert.deepEqual(t.chapters[1].items.map(i => i.type), ['words', 'text']);
  assert.deepEqual(t.chapters[2].items.map(i => i.type), ['text', 'chest']);
  assert.equal(t.current.id, 'w:a.0');
  assert.equal(t.chests, 2);
  assert.equal(t.chestsReady, 0);
  assert.equal(a[4].id, 'c2:xx:all:w:a.0~t:t1');
  assert.equal(t.nextChest.id, a[4].id);
  assert.deepEqual([t.nextChest.steps, t.nextChest.need], [4, 4]);
});

test('Шаги делятся на ровные группы', () => {
  const sizes = n => evenGroups(Array.from({ length: n }, (_, i) => i), CHEST_EVERY).map(g => g.length);
  assert.deepEqual(sizes(1), [1]);
  assert.deepEqual(sizes(3), [3]);
  assert.deepEqual(sizes(4), [4]);
  assert.deepEqual(sizes(6), [6]);
  assert.deepEqual(sizes(7), [4, 3]);
  assert.deepEqual(sizes(14), [5, 5, 4]);
});

test('Каждый третий сундук — золотой и даёт вдвое больше яблок', () => {
  const s = words(CHUNK * CHEST_EVERY * GOLD_EVERY);
  const t = buildTrail({ id: 'xx', SETS: { s } }, { words: Object.fromEntries(s.map(w => [w, learned])) });
  const chests = t.chapters.flatMap(c => c.items).filter(i => i.type === 'chest');
  assert.deepEqual(chests.map(c => c.gold), chests.map((_, k) => (k + 1) % GOLD_EVERY === 0));
  assert.ok(chests.every(c => c.ready && c.gift));
  assert.equal(chests[0].xp, CHEST_XP);
  assert.equal(chests[2].xp, CHEST_XP * 2);
  assert.equal(t.nextChest, null);
});

test('Открытые раньше сундуки (старые id по номеру) переносятся на новые и не открываются заново', () => {
  // старая раскладка: по сундуку в конце каждой главы, xx:0 — после главы «Альфа», xx:1 — после «Бета»
  const legacy = buildTrail(lang, {}, {}, null, { legacy: true });
  assert.deepEqual(legacy.chapters[0].items.map(i => i.type), ['words', 'words', 'words', 'text', 'lesson', 'chest']);
  assert.equal(legacy.chapters[0].items[5].id, 'xx:0');
  const moved = migrateChests(lang, { 'xx:0': 111, 'xx:1': 222, 'yy:0': 5 });
  assert.deepEqual(moved, { 'c:xx:all:l:l1': 111, 'c:xx:all:t:t2': 222, 'yy:0': 5 });
  assert.equal(migrateChests(lang, moved), null, 'второй раз переносить нечего');
  const t = buildTrail(lang, {}, moved);
  assert.equal(t.chestsOpened, 2);
  // старый id тропы уровня
  const tl = { ...lang, SET_INFO: { a: { title: 'Альфа', level: 'A2' }, b: { title: 'Бета', level: 'A2' } }, TEXTS: [], ALL_LESSONS: [] };
  assert.deepEqual(migrateChests(tl, { 'xx:A2:1': 7 }), { 'c:xx:A2:w:b.0': 7 });
});

test('Шаг пройден при 80% изученных слов; сундук готов, когда пройдено всё до него', () => {
  const ws = {};
  for (const w of lang.SETS.a) ws[w] = learned;
  const t0 = buildTrail(lang, { words: ws });
  assert.ok(t0.chapters[0].items.slice(0, 3).every(i => i.done));
  assert.equal(t0.current.type, 'text');
  assert.equal(t0.nextChest.ready, false);
  assert.equal(t0.nextChest.need, 1, 'нужно прочитать текст после первых трёх шагов');

  const t = buildTrail(lang, { words: ws, readTexts: { t1: 1 }, grammar: { l1: { passed: true } } }, { 'c2:xx:all:w:a.0~t:t1': 123 });
  const chest = t.chapters[0].items[4];
  assert.equal(chest.ready, true);
  assert.equal(chest.opened, true);
  assert.equal(t.chestsOpened, 1);
  assert.equal(t.current.id, 'w:b.0');

  // 9 из 12 — мало, 10 из 12 — достаточно
  const part = {};
  lang.SETS.a.slice(0, 9).forEach(w => (part[w] = learned));
  assert.equal(buildTrail(lang, { words: part }).chapters[0].items[0].done, false);
  part.w9 = learned;
  assert.equal(buildTrail(lang, { words: part }).chapters[0].items[0].done, true);
});

test('Длинная глава получает промежуточные сундуки', () => {
  const big = { id: 'yy', SETS: { s: words(CHUNK * (CHEST_EVERY * 2 + 1)) }, SET_INFO: { s: { title: 'S' } } };
  const items = buildTrail(big, {}).chapters[0].items;
  assert.equal(items.filter(i => i.type === 'chest').length, 3);
  assert.equal(items[5].type, 'chest');
});

test('Открытые участки прежней раскладки остаются на карте и не получают второй сундук', () => {
  const key = 'c:xx:all:w:a.2';
  const allChests = t => t.chapters.flatMap(ch => ch.items).filter(i => i.type === 'chest');
  const t = buildTrail(lang, {}, { [key]: 1 });
  const [past, next] = allChests(t);
  assert.equal(past.id, key);
  assert.equal(past.opened, true);
  assert.equal(next.id, 'c2:xx:all:t:t1~t:t3');
  assert.equal(next.steps, 5, 'первые три шага уже награждены');
  assert.deepEqual(allChests(buildTrail(lang, {}, { [key]: 1, [next.id]: 2 })).map(c => [c.id, c.opened]), [[key, true], [next.id, true]]);
});

test('На Тропе засчитываются два разных упражнения, а прогресс показывает долю от цели', () => {
  const course = { id: 'xx', lower: w => w.toLowerCase(), SETS: { s: ['W0', ...words(12).slice(1)] } };
  const list = course.SETS.s.map(course.lower);
  const ws = Object.fromEntries(list.map(w => [w, { w, t: w, trained: { wt: true, extra: true } }]));
  list.slice(0, 9).forEach(w => { ws[w].trained.tw = true; });
  const items = () => buildTrail(course, { words: ws }).chapters[0].items;
  assert.equal(items()[0].progress, 0.9);
  assert.equal(items()[0].remaining, 1);
  assert.equal(items()[1].ready, false);

  ws.w9.known = 1;
  assert.equal(items()[0].progress, 1);
  assert.equal(items()[1].xp, 0);
  assert.equal(items()[1].ready, true);

  ws.w9.known = null;
  ws.w9.trained.tw = true;
  assert.equal(items()[1].xp, CHEST_XP);
  assert.ok(Object.values(ws).every(w => !w.srs));
});

test('Тренировка шага задаёт по два вопроса на новое слово и подбирает только оставшиеся', () => {
  const fresh = words(12).map(w => ({ w, t: w, trained: {} }));
  assert.equal(trailPracticeSteps(fresh, 10).length, 20);
  const [unstarted, partial, marked, done, reviewed] = fresh;
  partial.trained.au = true;
  marked.known = 1;
  done.trained = { wt: true, tw: true };
  reviewed.srs = { due: 0 };

  const remaining = wordStepProgress(fresh.map(w => w.w), Object.fromEntries(fresh.map(w => [w.w, w]))).remaining;
  assert.equal(remaining, 7);
  assert.deepEqual(trailPracticeSteps([unstarted, partial, marked, done, reviewed], 1), [{ word: partial, q: 'recall' }]);
  assert.deepEqual(trailPracticeSteps([partial], 0), []);
});

test('Сохранённый шаг Тропы остаётся пройденным после изменения словаря', () => {
  const course = { id: 'xx', SETS: { s: ['w0'] } };
  const items = state => buildTrail(course, state).chapters[0].items;
  const saved = { 'xx|w:s.0': 1 };
  const [restored, pendingChest] = items({ trailDone: saved });
  assert.equal(restored.done, true);
  assert.equal(restored.progress, 1);
  assert.equal(restored.remaining, 0);
  assert.equal(pendingChest.ready, true);
  assert.equal(pendingChest.xp, 0, 'старой отметки достаточно для прохода, награда требует подтверждения тренировкой');

  const [, recoveredChest] = items({ trailDone: saved, words: { w0: { learnedAt: 1 } } });
  assert.equal(recoveredChest.xp, CHEST_XP);
  const [, earnedChest] = items({ trailDone: { 'xx|w:s.0': TRAIL_STEP_EARNED } });
  assert.equal(earnedChest.xp, CHEST_XP);
  assert.equal(items({ trailDone: { 'en|w:s.0': TRAIL_STEP_EARNED } })[0].done, false);
});

test('chunkWords возвращает слова шага, в том числе для набора с точкой в имени', () => {
  assert.deepEqual(chunkWords(lang, 'a.1'), lang.SETS.a.slice(CHUNK, 2 * CHUNK));
  assert.deepEqual(chunkWords({ SETS: { 'x.y': ['p', 'q'] } }, 'x.y.0'), ['p', 'q']);
  assert.deepEqual(chunkWords(lang, 'nope.0'), []);
});

test('Настоящий английский курс собирается в тропу', () => {
  const t = buildTrail({ id: 'en', SETS: en.SETS, SET_INFO: en.SET_INFO, TEXTS, ALL_LESSONS }, {});
  assert.ok(t.chapters.length >= 5);
  assert.ok(t.total > 20);
  const ids = t.chapters.flatMap(c => c.items.map(i => i.id));
  assert.equal(new Set(ids).size, ids.length, 'id шагов уникальны');
});

import { TRACKS, trackOf, setLevel, trackContent, availableTracks, pickTrack } from '../public/js/trail.js';
import * as de from '../public/js/data/de/dictionary.js';
import { TEXTS as deTexts } from '../public/js/data/de/texts.js';
import { COURSES as deCourses, ALL_LESSONS as deLessons } from '../public/js/data/de/grammar.js';
import { COURSES } from '../public/js/data/grammar.js';

test('Уровень ученика и материала превращается в тропу', () => {
  assert.equal(trackOf('A0'), 'A1');
  assert.equal(trackOf('A1'), 'A1');
  assert.equal(trackOf('A2–B1'), 'A2');
  assert.equal(trackOf('B1'), 'B1');
  assert.equal(trackOf('C1'), 'B2');
  assert.equal(trackOf(null), null);
  assert.deepEqual(TRACKS.map(t => t.label), ['A0–A1', 'A2', 'B1', 'B2–C1']);
});

test('Наборы слов получают уровень: базовые A1, продвинутые B2, явный уровень важнее', () => {
  const l = { SET_INFO: { core: {}, verbs2: {}, advVerbs: {}, society: {}, x: { level: 'C1' } } };
  assert.equal(setLevel(l, 'core'), 'A1');
  assert.equal(setLevel(l, 'verbs2'), 'A2');
  assert.equal(setLevel(l, 'society'), 'B1');
  assert.equal(setLevel(l, 'advVerbs'), 'B2');
  assert.equal(setLevel(l, 'x'), 'C1');
});

const enLang = { id: 'en', SETS: en.SETS, SET_INFO: en.SET_INFO, TEXTS, COURSES, ALL_LESSONS };

test('Тропа уровня содержит только материалы этого уровня', () => {
  const c = trackContent(enLang);
  for (const t of TRACKS) {
    const tr = buildTrail(enLang, {}, {}, t.id);
    assert.ok(tr.total > 0, t.id);
    for (const it of tr.chapters.flatMap(ch => ch.items)) {
      if (it.type === 'text') assert.equal(trackOf(it.level), t.id, it.title);
      if (it.type === 'words') assert.ok(c[t.id].sets.includes(it.set));
      if (it.type === 'chest') assert.ok(it.id.startsWith(`c2:en:${t.id}:`));
    }
  }
  assert.ok(c.A1.sets.includes('core') && c.B2.sets.includes('advVerbs'));
  // вместе тропы покрывают весь курс, без повторов
  const all = TRACKS.flatMap(t => c[t.id].sets);
  assert.equal(all.length, new Set(all).size);
  assert.equal(all.length, Object.values(en.SETS).filter(x => x.length).length);
  assert.equal(TRACKS.reduce((a, t) => a + c[t.id].texts.length, 0), TEXTS.length);
  assert.equal(TRACKS.reduce((a, t) => a + c[t.id].lessons.length, 0), ALL_LESSONS.length);
});

test('Тропа ученика: по тесту, ручной выбор после теста, ближайшая доступная', () => {
  assert.equal(pickTrack(enLang, null, null), 'A1');
  assert.equal(pickTrack(enLang, { level: 'B1', at: 10 }, null), 'B1');
  assert.equal(pickTrack(enLang, { level: 'C1', at: 10 }, null), 'B2');
  assert.equal(pickTrack(enLang, { level: 'B1', at: 10 }, { track: 'A2', at: 20 }), 'A2');
  // тест пройден заново после ручного выбора — снова тропа по уровню
  assert.equal(pickTrack(enLang, { level: 'B1', at: 30 }, { track: 'A2', at: 20 }), 'B1');
  // у языка нет продвинутой тропы — берём ближайшую ниже
  const small = { id: 's', SETS: { core: ['a'], verbs2: ['b'] }, SET_INFO: { core: {}, verbs2: {} } };
  assert.deepEqual(availableTracks(small), ['A1', 'A2']);
  assert.equal(pickTrack(small, { level: 'C1', at: 1 }, null), 'A2');
});

test('Немецкий: у каждой тропы свои шаги', () => {
  const lang = { id: 'de', SETS: de.SETS, SET_INFO: de.SET_INFO, TEXTS: deTexts, COURSES: deCourses, ALL_LESSONS: deLessons };
  assert.deepEqual(availableTracks(lang), ['A1', 'A2', 'B1', 'B2']);
  const ids = TRACKS.map(t => new Set(buildTrail(lang, {}, {}, t.id).chapters.flatMap(c => c.items.map(i => i.id))));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) assert.ok(![...ids[i]].some(x => ids[j].has(x)));
});

import { levelUp, LEVEL_UP_SHARE } from '../public/js/trail.js';

test('Почти все слова тропы известны — предлагаем следующий уровень', () => {
  const a1 = [...new Set(trackContent(enLang).A1.sets.flatMap(id => en.SETS[id]))];
  const upTo = share => Object.fromEntries(a1.slice(0, Math.ceil(a1.length * share)).map((w, i) => [w, i % 2 ? { known: 1 } : learned]));
  assert.equal(levelUp(enLang, upTo(0.5), null, null), null);
  const r = levelUp(enLang, upTo(LEVEL_UP_SHARE), null, null);
  assert.equal(r.track, 'A1');
  assert.equal(r.next, 'A2');
  assert.equal(r.level, 'A2');
  assert.ok(r.share >= LEVEL_UP_SHARE && r.known <= r.total);
  // на B2–C1 дальше идти некуда
  const b2 = Object.fromEntries(trackContent(enLang).B2.sets.flatMap(id => en.SETS[id]).map(w => [w, learned]));
  assert.equal(levelUp(enLang, b2, { level: 'C1', at: 1 }, null), null);
});

test('У каждой тропы есть пояснение уровня и примерный объём словаря', async () => {
  const { TRACKS, LEVEL_GUIDE } = await import('../public/js/trail.js');
  for (const t of TRACKS) {
    const g = LEVEL_GUIDE[t.id];
    assert.ok(g?.can && /\d/.test(g.words), t.id);
  }
});

test('Грамматика по уровню: у каждого урока уровень попадает в тропу, курсы идут от простого к сложному', async () => {
  const { grammarByLevel, lessonLevel, trackContent } = await import('../public/js/trail.js');
  const files = { en: 'grammar.js', de: 'de/grammar.js', el: 'el/grammar.js', tr: 'tr/grammar.js', krc: 'krc/grammar.js', ar: 'ar/grammar.js' };
  const LANGS = {};
  for (const [id, f] of Object.entries(files)) LANGS[id] = { id, SETS: {}, ...(await import(`../public/js/data/${f}`)) };
  const rank = lv => ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'].indexOf(String(lv).slice(0, 2));
  for (const lang of Object.values(LANGS)) {
    for (const c of lang.COURSES) for (const l of c.lessons) assert.ok(trackOf(lessonLevel(l, c)), `${l.id}: уровень «${lessonLevel(l, c)}»`);
    for (const l of lang.ALL_LESSONS) assert.ok(trackOf(l.level), `${l.id}: нет уровня в ALL_LESSONS`);
    const levels = grammarByLevel(lang.COURSES).map(x => rank(x.course.level));
    assert.deepEqual(levels, [...levels].sort((a, b) => a - b), `${lang.id}: курсы не по возрастанию уровня`);
    for (const t of TRACKS) {
      const shown = grammarByLevel(lang.COURSES, {}, t.id).flatMap(x => x.lessons.map(l => l.id));
      assert.deepEqual(shown.sort(), trackContent(lang)[t.id].lessons.map(l => l.id).sort(), `${lang.id} ${t.id}: страница и тропа расходятся`);
    }
  }
});

test('Грамматика по уровню: фильтр оставляет уроки своей тропы, пройденные курсы — в конце', async () => {
  const { grammarByLevel } = await import('../public/js/trail.js');
  const courses = [
    { id: 'hard', level: 'B2', lessons: [{ id: 'h1' }] },
    { id: 'mix', level: 'A2', lessons: [{ id: 'm1', level: 'A1' }, { id: 'm2' }] },
    { id: 'easy', level: 'A1', lessons: [{ id: 'e1' }] }
  ];
  assert.deepEqual(grammarByLevel(courses).map(x => x.course.id), ['easy', 'mix', 'hard']);
  assert.deepEqual(grammarByLevel(courses, { e1: { passed: true } }).map(x => x.course.id), ['mix', 'hard', 'easy']);
  const a1 = grammarByLevel(courses, {}, 'A1');
  assert.deepEqual(a1.map(x => [x.course.id, x.lessons.map(l => l.id)]), [['easy', ['e1']], ['mix', ['m1']]]);
  assert.deepEqual(grammarByLevel(courses, {}, 'B1'), []);
});

test('Уроки и тексты с start — первая глава тропы, до слов; кто уже шёл дальше, к ней не возвращается', () => {
  const l = {
    ...lang, START_TITLE: 'Буквы',
    TEXTS: [{ id: 't1', title: 'Т1' }, { id: 'song', title: 'Песня', start: true }],
    ALL_LESSONS: [{ id: 'l1', title: 'У1' }, { id: 'abc1', title: 'Буквы 1', start: true }, { id: 'abc2', title: 'Буквы 2', start: true }]
  };
  const t = buildTrail(l, {});
  assert.equal(t.chapters[0].title, 'Буквы');
  assert.deepEqual(t.chapters[0].items.filter(i => i.type !== 'chest').map(i => i.id), ['l:abc1', 'l:abc2', 't:song']);
  assert.deepEqual(t.chapters.map(c => c.n), t.chapters.map((_, i) => i + 1));
  assert.equal(t.chapters[1].title, 'Альфа');
  assert.ok(t.chapters[1].items.some(i => i.id === 'l:l1'), 'обычные уроки остаются на своих местах');
  assert.equal(t.current.id, 'l:abc1');
  const veteran = buildTrail(l, { trailDone: { [`xx|w:a.0`]: TRAIL_STEP_EARNED } });
  assert.equal(veteran.current.id, 'w:a.1');
  // в старой раскладке стартовой главы нет — номера старых сундуков не сдвигаются
  assert.equal(buildTrail(l, {}, {}, null, { legacy: true }).chapters[0].title, 'Альфа');
});

test('Немецкий: чтение русскими буквами по правилам из урока, только у слов начального уровня', async () => {
  const { translitRu, LETTER_NAMES } = await import('../public/js/data/de/reading.js');
  const cases = { Schule: 'шуле', 'Straße': 'штрасе', neu: 'ной', drei: 'драй', Bier: 'бир', Stadt: 'штат', spielen: 'шпилен', Vater: 'фатер', Wasser: 'вассер', Sonne: 'зонне', Tag: 'так', hallo: 'халло', tschüss: 'чюсс', 'Käse': 'кэзе', ja: 'я' };
  for (const [w, ru] of Object.entries(cases)) assert.equal(translitRu(w), ru, w);
  for (const ch of 'abcdefghijklmnopqrstuvwxyzäöüß') assert.ok(LETTER_NAMES[ch], ch);
});
