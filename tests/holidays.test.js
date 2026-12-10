import test from 'node:test';
import assert from 'node:assert/strict';
import { HOLIDAYS, westernEaster, orthodoxEaster, firstAdvent, nthWeekday, hijriInYear, hijriAllInYear, tabularHijriToDate, nextHoliday, upcoming, whenText, dateText } from '../public/js/holidays.js';

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const LANG_IDS = ['en', 'tr', 'de', 'el', 'ar', 'krc'];

test('Пасха: западная и православная', () => {
  assert.equal(iso(westernEaster(2025)), '2025-04-20');
  assert.equal(iso(westernEaster(2026)), '2026-04-05');
  assert.equal(iso(westernEaster(2027)), '2027-03-28');
  assert.equal(iso(orthodoxEaster(2025)), '2025-04-20');
  assert.equal(iso(orthodoxEaster(2026)), '2026-04-12');
  assert.equal(iso(orthodoxEaster(2027)), '2027-05-02');
  assert.equal(iso(orthodoxEaster(2028)), '2028-04-16');
});

test('Адвент и День благодарения', () => {
  assert.equal(iso(firstAdvent(2026)), '2026-11-29');
  assert.equal(iso(firstAdvent(2028)), '2028-12-03');
  assert.equal(iso(firstAdvent(2027)), '2027-11-28');
  assert.equal(iso(nthWeekday(2026, 11, 4, 4)), '2026-11-26');
  assert.equal(iso(nthWeekday(2027, 11, 4, 4)), '2027-11-25');
  assert.equal(iso(nthWeekday(2026, 5, 1, -1)), '2026-05-25'); // последний понедельник мая
});

test('исламские праздники по хиджре', () => {
  assert.equal(iso(hijriInYear(2025, 10, 1)), '2025-03-30'); // Ураза-байрам
  assert.equal(iso(hijriInYear(2025, 12, 10)), '2025-06-06'); // Курбан-байрам
  assert.equal(iso(hijriInYear(2026, 9, 1)), '2026-02-18'); // Рамадан
  assert.equal(iso(hijriInYear(2026, 10, 1)), '2026-03-20');
  assert.equal(iso(hijriInYear(2026, 12, 10)), '2026-05-27');
  // в 2030 году Рамадан начинается дважды: в январе и в декабре
  assert.equal(hijriAllInYear(2030, 9, 1).length, 2);
});

test('табличный календарь хиджры (запасной вариант) ошибается не больше чем на 2 дня', () => {
  const diff = (a, b) => Math.abs(Math.round((a - b) / 864e5));
  assert.ok(diff(tabularHijriToDate(1447, 10, 1), new Date(2026, 2, 20)) <= 2);
  assert.ok(diff(tabularHijriToDate(1447, 12, 10), new Date(2026, 4, 27)) <= 2);
  assert.ok(diff(tabularHijriToDate(1446, 10, 1), new Date(2025, 2, 30)) <= 2);
});

test('у каждого изучаемого языка есть праздники с поздравлением и переводом', () => {
  for (const id of LANG_IDS) {
    assert.ok(HOLIDAYS[id]?.length >= 4, id);
    const ids = new Set();
    for (const h of HOLIDAYS[id]) {
      assert.ok(!ids.has(h.id), `${id}: повтор ${h.id}`); ids.add(h.id);
      for (const k of ['name', 'ru', 'greet', 'greetRu', 'note', 'fx']) assert.ok(h[k], `${id}/${h.id}: нет ${k}`);
      assert.equal(h.bg.length, 2); assert.ok(h.deco.length >= 3);
      for (const y of [2026, 2027, 2028]) assert.ok([].concat(h.date(y)).every(d => d instanceof Date && d.getFullYear() === y), `${id}/${h.id} ${y}`);
    }
  }
  for (const h of HOLIDAYS.ar) assert.ok(h.greetTr, `ar/${h.id}: нет транслитерации`);
});

test('ближайший праздник: на 30 ноября 2026', () => {
  const now = new Date(2026, 10, 30, 18, 30);
  assert.equal(nextHoliday('de', now).h.id, 'nikolaus');
  assert.equal(nextHoliday('el', now).h.id, 'agios-nikolaos');
  assert.equal(nextHoliday('en', now).h.id, 'christmas');
  assert.equal(nextHoliday('tr', now).h.id, 'yilbasi');
  assert.equal(nextHoliday('krc', now).h.id, 'dzhangy-dzhyl');
  const ar = nextHoliday('ar', now);
  assert.equal(ar.h.id, 'ramadan'); assert.equal(iso(ar.start), '2027-02-08');
  for (const id of LANG_IDS) assert.ok(nextHoliday(id, now), id);
});

test('праздник в несколько дней показывается всё это время', () => {
  const n = nextHoliday('tr', new Date(2026, 4, 29, 12)); // Курбан-байрам 27–30 мая 2026
  assert.equal(n.h.id, 'kurban-bayrami');
  assert.ok(n.today); assert.equal(n.day, 3);
  assert.equal(whenText(n), 'Праздник идёт — 3-й день из 4');
  assert.equal(nextHoliday('tr', new Date(2026, 4, 31)).h.id, '30-agustos');
});

test('английские зимние открытки идут по календарю даже на границе года', () => {
  const [christmas, newYear] = upcoming('en', new Date(2026, 11, 10, 12));
  assert.equal(christmas.h.id, 'christmas');
  assert.equal(iso(christmas.start), '2026-12-25');
  assert.equal(newYear.h.id, 'new-year');
  assert.equal(iso(newYear.start), '2027-01-01');
  assert.equal(nextHoliday('en', new Date(2026, 11, 26, 12)).h.id, 'christmas');
  assert.equal(nextHoliday('en', new Date(2026, 11, 27, 12)).h.id, 'new-year');
});

test('подписи: когда и какого числа', () => {
  const now = new Date(2026, 11, 5, 9);
  const n = nextHoliday('de', now);
  assert.equal(whenText(n), 'Завтра');
  assert.equal(dateText(n.start), '6 декабря');
  assert.equal(whenText(nextHoliday('de', new Date(2026, 11, 6))), 'Сегодня праздник!');
  assert.equal(whenText(nextHoliday('en', new Date(2026, 11, 4))), 'Через 21 день');
  assert.equal(whenText(nextHoliday('en', new Date(2026, 11, 3))), 'Через 22 дня');
  assert.equal(whenText(nextHoliday('en', new Date(2026, 10, 30))), 'Через 25 дней');
  // список отсортирован и без прошедших
  const list = upcoming('el', now);
  assert.ok(list.every((x, i) => !i || list[i - 1].start <= x.start));
  assert.ok(list.every(x => x.end >= new Date(2026, 11, 5)));
});

test('у каждого праздника есть музыка, мелодии и аккорды сходятся по длине', async () => {
  const { TUNES, HOLIDAY_TUNE, tuneFor, tuneEighths, tuneLength, parse, chordNotes, midi } = await import('../public/js/holiday-music.js');
  assert.equal(midi('A4'), 69); assert.equal(midi('C#5'), 73); assert.equal(midi('Bb3'), 58);
  for (const id of LANG_IDS) for (const h of HOLIDAYS[id]) {
    const t = tuneFor(h.id);
    assert.ok(t, `${id}/${h.id}: нет музыки`);
    assert.ok(t.title && t.by && t.license, `${id}/${h.id}: у мелодии нет подписи`);
  }
  for (const key of Object.values(HOLIDAY_TUNE)) assert.ok(TUNES[key], key);
  for (const [k, t] of Object.entries(TUNES)) {
    assert.ok(parse(t.melody).every(([n, d]) => (n === null || (n > 40 && n < 100)) && d > 0), k);
    if (t.chords) {
      assert.equal(t.chords.reduce((s, [, l]) => s + l, 0), tuneEighths(t), `${k}: аккорды не совпадают с мелодией`);
      t.chords.forEach(([c]) => chordNotes(c));
    }
    const len = tuneLength(t);
    assert.ok(len > 8 && len < 45, `${k}: ${len.toFixed(1)} с`);
  }
});
