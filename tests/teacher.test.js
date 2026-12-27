import test from 'node:test';
import assert from 'node:assert/strict';
import { contestScore, contestStatus, cleanContest, studentSummary, studentDetail, liveStreak, rank, createTeacher } from '../teacher.js';
import { dayKey } from '../public/js/stats.js';

const now = new Date('2026-11-26T15:00:00');
const key = off => dayKey(new Date(now.getTime() + off * 86400000));
const at = off => new Date(now.getTime() + off * 86400000).getTime();

const state = () => ({
  xp: 300, lang: 'en', streak: 4, bestStreak: 9, lastActive: key(-1), goal: 50,
  xpLog: { [key(0)]: 40, [key(-1)]: 30, [key(-3)]: 20, [key(-10)]: 100 },
  days: { [key(0)]: { x: { en: 30, tr: 10 }, t: 2, a: 20, c: 15, r: 3 }, [key(-1)]: { x: { tr: 30 }, t: 1, a: 10, c: 9, r: 0 } },
  words: {
    cat: { w: 'cat', t: 'кошка', added: at(-5), learnedAt: at(-1), srs: { ivl: 3, due: at(3) }, trained: {} },
    dog: { w: 'dog', t: 'собака', added: at(-2), trained: { wt: true } }
  },
  grammar: { l1: { passed: true, best: 90, at: at(-2) } }, readTexts: { t1: 1 },
  byLang: { tr: { words: { ev: { w: 'ev', t: 'дом', added: at(-8), learnedAt: at(0), srs: { ivl: 1, due: at(1) } } }, grammar: {}, readTexts: {} } },
  stats: { answers: 40, correct: 30 }
});

test('Учитель: сводка по ученику по всем языкам', () => {
  const s = studentSummary(state(), now);
  assert.equal(s.week, 90);
  assert.equal(s.streak, 4);
  assert.equal(s.known, 2);
  assert.equal(s.words, 3);
  assert.equal(s.lessons, 1);
  assert.equal(s.accuracy, 75);
  assert.deepEqual(s.langs.map(l => l.id), ['en', 'tr']);
  assert.equal(s.langs.find(l => l.id === 'tr').xp7, 40);
});

test('Оба поля сводки учителя показывают изученные в тренировках слова без добавленных через «Знаю»', () => {
  const student = state();
  student.words.sugar = { w: 'sugar', t: 'сахар', known: 1 };
  const summary = studentSummary(student, now);
  const words = summary.langs.find(l => l.id === 'en').words;
  assert.equal(words.marked, 1);
  assert.equal(words.trained, 1);
  assert.equal(words.known, 1);
  assert.equal(summary.known, 2);
});

test('Учитель: прерванная серия показывается нулём', () => {
  assert.equal(liveStreak({ streak: 5, lastActive: key(-2) }, now), 0);
  assert.equal(liveStreak({ streak: 5, lastActive: key(0) }, now), 5);
  assert.equal(studentSummary(null, now).xp, 0);
});

test('Учитель: подробности — 14 дней и последние слова', () => {
  const d = studentDetail(state(), now);
  assert.equal(d.days.length, 14);
  assert.equal(d.days.at(-1).xp, 40);
  assert.equal(d.recentWords[0].w, 'ev');
  assert.equal(d.recentWords[0].kind, 'learned');
  assert.equal(d.recentLessons[0].id, 'l1');
});

test('Соревнование: очки по показателю и языку', () => {
  const c = { start: key(-2), end: key(4), lang: 'all', metric: 'xp' };
  assert.equal(contestScore(state(), c, now), 70);
  assert.equal(contestScore(state(), { ...c, lang: 'tr' }, now), 40);
  assert.equal(contestScore(state(), { ...c, metric: 'days' }, now), 2);
  assert.equal(contestScore(state(), { ...c, metric: 'answers' }, now), 24);
  assert.equal(contestScore(state(), { ...c, metric: 'words' }, now), 2);
  assert.equal(contestScore(state(), { ...c, metric: 'words', lang: 'en' }, now), 1);
  assert.equal(contestScore(state(), { ...c, start: key(1) }, now), 0);
  assert.equal(contestStatus({ start: key(1), end: key(3) }, now), 'soon');
  assert.equal(contestStatus({ start: key(-1), end: key(0) }, now), 'live');
  assert.equal(contestStatus({ start: key(-5), end: key(-1) }, now), 'done');
});

test('Соревнование: проверка того, что задаёт учитель', () => {
  const ok = { title: ' Марафон ', metric: 'words', lang: 'tr', start: key(0), end: key(6), goal: '30' };
  assert.deepEqual(cleanContest(ok, now), { title: 'Марафон', metric: 'words', lang: 'tr', start: key(0), end: key(6), goal: 30 });
  assert.equal(cleanContest({ ...ok, metric: 'hack' }, now), null);
  assert.equal(cleanContest({ ...ok, lang: 'fr' }, now), null);
  assert.equal(cleanContest({ ...ok, end: key(-1), start: key(-3) }, now), null); // уже закончилось
  assert.equal(cleanContest({ ...ok, end: key(200) }, now), null); // слишком долго
  assert.equal(cleanContest({ ...ok, title: '' }, now), null);
});

test('Рейтинг: равные очки делят место', () => {
  const r = rank([{ name: 'Б', score: 5 }, { name: 'А', score: 5 }, { name: 'В', score: 9 }]);
  assert.deepEqual(r.map(x => [x.name, x.pos]), [['В', 1], ['А', 2], ['Б', 2]]);
});

// Мини-сервер в памяти: проверяем согласие и приватность
function harness() {
  const db = { users: {}, sessions: {} };
  const out = {};
  const t = createTeacher({ getDb: () => db, persist() {}, send: (res, status, data) => { out.status = status; out.data = data; }, readJson: async req => req.body });
  const call = async (user, route, body = {}, query = '') => {
    await t.handle(route, { body }, {}, { user }, new URL('http://x/' + query));
    return { ...out };
  };
  const mk = (id, name) => (db.users[id] = { id, name, state: state() });
  return { db, call, mk };
}

test('Классы: вступление только с согласием, учитель видит только своих учеников', async () => {
  const { call, mk } = harness();
  const teach = mk('t', 'Учитель'), ann = mk('a', 'Аня'), bob = mk('b', 'Боря'), eve = mk('e', 'Ева');
  assert.equal((await call(teach, 'POST /api/classes', { name: '7Б' })).status, 403);
  await call(teach, 'POST /api/teacher/enable');
  const k = (await call(teach, 'POST /api/classes', { name: '7Б' })).data.class;
  assert.equal((await call(ann, 'POST /api/join', { code: k.code })).status, 400); // без согласия
  assert.equal((await call(ann, 'POST /api/join', { code: k.code.toLowerCase(), consent: true })).status, 201);
  assert.equal((await call(bob, 'POST /api/join', { code: k.code, consent: true })).status, 201);
  assert.equal((await call(teach, 'POST /api/join', { code: k.code, consent: true })).status, 400);

  const one = (await call(teach, 'GET /api/classes/one', {}, '?id=' + k.id)).data;
  assert.deepEqual(one.students.map(s => s.name).sort(), ['Аня', 'Боря']);
  assert.equal((await call(teach, 'GET /api/classes/student', {}, `?id=${k.id}&uid=e`)).status, 404); // Ева не в классе
  assert.equal((await call(eve, 'GET /api/classes/one', {}, '?id=' + k.id)).status, 404); // чужой класс
  assert.equal((await call(ann, 'GET /api/classes/student', {}, `?id=${k.id}&uid=b`)).status, 404); // ученик не видит одноклассника

  // ученик видит рейтинг класса без подробностей
  const mine = (await call(ann, 'GET /api/classes')).data.joined[0];
  assert.equal(mine.week.length, 2);
  assert.equal(mine.week[0].uid, undefined);
  assert.equal(mine.week[0].known, undefined);

  // соревнование
  const today = dayKey(new Date());
  const c = await call(teach, 'POST /api/classes/contest', { id: k.id, title: 'Неделя слов', metric: 'xp', lang: 'all', start: today, end: today, goal: 10 });
  assert.equal(c.status, 201);
  const sv = (await call(ann, 'GET /api/classes')).data.joined[0].contests[0];
  assert.equal(sv.rows.length, 2);
  assert.ok(sv.rows.every(r => r.uid === undefined));

  // выход из класса: учитель больше не видит прогресс
  await call(ann, 'POST /api/classes/leave', { id: k.id });
  assert.equal((await call(teach, 'GET /api/classes/student', {}, `?id=${k.id}&uid=a`)).status, 404);
  // новый код: старый больше не работает
  await call(teach, 'POST /api/classes/code', { id: k.id });
  assert.equal((await call(eve, 'POST /api/join', { code: k.code, consent: true })).status, 404);
});

test('Сводка и подробности по одному языку', () => {
  const s = studentSummary(state(), now, 'tr'), d = studentDetail(state(), now, 'tr');
  assert.deepEqual(s.langs.map(l => l.id), ['tr']);
  assert.deepEqual([s.week, s.known, s.words, s.lessons, s.xp], [40, 1, 1, 0, 300]);
  assert.deepEqual(d.recentWords.map(w => w.lang), ['tr', 'tr']);
  assert.equal(d.recentLessons.length, 0);
  assert.equal(d.days.at(-1).xp, 10);
  const none = studentSummary(state(), now, 'de');
  assert.deepEqual([none.week, none.words, none.langs.length], [0, 0, 1]);
});

test('Класс с языком: выбор при создании и смена, рейтинг и соревнования по нему', async () => {
  const { db, call, mk } = harness();
  const teacher = mk('t', 'Учитель'), ann = mk('a', 'Аня'), other = mk('o', 'Чужой');
  for (const u of [ann, other]) { const k = dayKey(new Date()); u.state.days = { [k]: { x: { en: 30, tr: 10 } } }; u.state.xpLog = { [k]: 40 }; }
  await call(teacher, 'POST /api/teacher/enable');
  const { id, code, lang } = (await call(teacher, 'POST /api/classes', { name: 'Турецкий', lang: 'tr' })).data.class;
  assert.equal(lang, 'tr');
  await call(ann, 'POST /api/join', { code, consent: true });
  const one = async () => (await call(teacher, 'GET /api/classes/one', {}, `?id=${id}`)).data;
  assert.deepEqual([(await one()).students[0].week, (await one()).week[0].score], [10, 10]);
  assert.equal((await call(ann, 'GET /api/classes')).data.joined[0].week[0].score, 10);
  const today = dayKey(new Date());
  assert.equal((await call(teacher, 'POST /api/classes/contest', { id, title: 'x', metric: 'xp', lang: 'en', start: today, end: today })).data.contest.lang, 'tr');
  assert.equal((await call(other, 'POST /api/classes/language', { id, lang: 'en' })).status, 404);
  assert.equal((await call(teacher, 'POST /api/classes/language', { id, lang: 'xx' })).status, 400);
  assert.equal((await call(teacher, 'POST /api/classes/language', { id, lang: 'all' })).data.class.lang, null);
  assert.equal('lang' in db.classes[id], false);
  assert.equal((await one()).students[0].week, 40);
});

test('Сводка: выучено слов за день, неделю и месяц, по всем языкам и по одному', () => {
  const s = state();
  s.words.old = { w: 'old', learnedAt: at(-20), known: true, knownByTraining: true };
  s.words.manual = { w: 'manual', known: at(0) };
  assert.deepEqual(studentSummary(s, now).learned, [1, 2, 3]);
  assert.deepEqual(studentSummary(s, now, 'en').learned, [0, 1, 2]);
  assert.deepEqual(studentSummary(null, now).learned, [0, 0, 0]);
});
