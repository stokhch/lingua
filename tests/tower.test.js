import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window ||= { addEventListener() {} };
const { TOP, LIVES, FALL, climbOf, climbToday, answerClimb, saveClimb, mergeTower, towerPlan, towerQuestion, towerShape } = await import('../public/js/tower.js');
const { LANGS } = await import('../public/js/lang.js');
const { setIndex, sameMeaning } = await import('../public/js/look-alike.js');
const { sanitizeState } = await import('../security.js');
const { createSocial } = await import('../social.js');

const DAY = '2026-12-31';
const climb = marks => [...marks].reduce((e, m) => answerClimb(e, m === '+'), { i: 0, x: [] });

test('Башня: верный ответ поднимает на этаж, ошибка сбрасывает на два, третья заканчивает подъём', () => {
  assert.deepEqual(climbOf(climb('+++++-')), { i: 6, floor: 3, height: 5, misses: 1, lives: 2, done: false });
  assert.equal(climbOf(climb('-')).floor, 0);
  assert.deepEqual(climbOf(climb('++-+-+-')), { i: 7, floor: 0, height: 2, misses: 3, lives: 0, done: true });
  const top = climbOf(climb('+'.repeat(TOP)));
  assert.equal(top.height, TOP); assert.ok(top.done);
});

test('Башня: в один день у всех одинаковая, на другой день — новая; вопросов хватает, варианты честные', () => {
  for (const lang of Object.values(LANGS)) {
    const plan = towerPlan(lang, DAY), sets = setIndex(lang.SETS);
    assert.deepEqual(plan, towerPlan(lang, DAY));
    assert.notDeepEqual(plan, towerPlan(lang, '2027-01-01'));
    assert.ok(plan.length >= TOP + (LIVES - 1) * FALL, `${lang.id}: ${plan.length}`);
    assert.equal(new Set(plan.map(p => p.w)).size, plan.length);
    for (let i = 0; i < plan.length; i += 5) {
      const q = towerQuestion(lang, plan, DAY, i, sets);
      assert.equal(new Set(q.opts).size, 4, `${lang.id}: ${q.w}`);
      assert.ok(q.opts.includes(q.right));
      if (q.field === 't') for (const o of q.opts) assert.ok(o === q.right || !sameMeaning(o, q.right), `${q.w}: ${o}`);
      if (i === 5) assert.deepEqual(q, towerQuestion(lang, plan, DAY, i, sets));
    }
  }
  assert.deepEqual(towerShape(DAY, 'en'), towerShape(DAY, 'en'));
});

test('Башня: хранится один день, в новый день прежний подъём не считается', () => {
  const s = {};
  saveClimb(s, DAY, 'en', climb('++'));
  saveClimb(s, DAY, 'tr', climb('+'));
  assert.equal(climbToday(s, DAY, 'en').i, 2);
  assert.equal(climbToday(s, '2027-01-01', 'en').i, 0);
  saveClimb(s, '2027-01-01', 'en', climb('+'));
  assert.deepEqual(Object.keys(s.tower.n), ['en']);
  saveClimb(s, DAY, 'en', climb('+++'));
  assert.equal(s.tower.day, '2027-01-01');
});

test('Башня: сервер не даёт переиграть законченный подъём и отбрасывает мусор', () => {
  const now = Date.parse('2026-12-31T12:00:00Z'), of = n => ({ tower: { day: DAY, n } });
  const done = { en: climb('+---') }, next = of({ en: climb('+'.repeat(20)) });
  sanitizeState(next, of(done), now);
  assert.deepEqual(next.tower.n, done);
  const more = of({ en: climb('+++') });
  sanitizeState(more, of({ en: climb('+') }), now);
  assert.equal(more.tower.n.en.i, 3);
  const old = {};
  sanitizeState(old, of(done), now); // старый снимок без башни её не стирает
  assert.deepEqual(old.tower.n, done);
  const bad = of({ en: { i: 9999, x: ['<b>', -1, 2, 2] }, '<img>': { i: 3, x: [] }, tr: 'x' });
  sanitizeState(bad, null, now);
  assert.deepEqual(Object.keys(bad.tower.n), ['en']);
  assert.ok(climbOf(bad.tower.n.en).height <= TOP); assert.deepEqual(bad.tower.n.en.x, [2]);
  assert.equal(mergeTower({ day: '2099-01-01', n: {} }, null, DAY), undefined);
});

test('Башня: видны только друзья, которые поднимались сегодня на этом языке; без фото и почты', async () => {
  const user = (id, marks, extra = {}) => ({ id, name: id, email: `${id}@x.ru`, state: marks ? { tower: { day: DAY, n: { en: climb(marks) } } } : {}, ...extra });
  const users = Object.fromEntries([user('me', '+', { friends: ['a', 'b', 'c'] }), user('a', '++'), user('b', '+++-'), user('c', ''), user('stranger', '++++')].map(u => [u.id, u]));
  let out;
  const social = createSocial({ getDb: () => ({ users }), persist() {}, send: (res, status, body) => (out = { status, body }), readJson: async () => ({}), weekXp: () => 0 });
  const get = q => social.handle('GET /api/friends/tower', { url: `/api/friends/tower?${q}` }, {}, { user: users.me });
  await get(`day=${DAY}&lang=en`);
  assert.deepEqual(out, { status: 200, body: { friends: [{ name: 'b', h: 3 }, { name: 'a', h: 2 }] } });
  await get(`day=2027-01-01&lang=en`);
  assert.deepEqual(out.body.friends, []);
  await get(`day=${DAY}&lang=xx`);
  assert.equal(out.status, 400);
});
