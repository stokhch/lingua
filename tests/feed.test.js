import test from 'node:test';
import assert from 'node:assert/strict';
import { createSocial } from '../social.js';
import { createMessages } from '../messages.js';
import { trackProgress, eventsOf, eventOf } from '../feed.js';
import { levelOf, feedText, feedTitle, FEED_DAYS, FEED_KEEP } from '../public/js/feed-events.js';

const DAY = 86_400_000;

function world() {
  const db = { users: {}, sessions: {}, classes: {} };
  const add = id => (db.users[id] = { id, name: id.toUpperCase(), email: id + '@x.ru', code: 'C' + id.toUpperCase(), friends: [], state: { badges: {}, xp: 0, streak: 0 } });
  ['ann', 'bob', 'cat', 'dan', 'eve'].forEach(add);
  db.users.ann.friends = ['bob']; db.users.bob.friends = ['ann'];
  db.classes.k1 = { id: 'k1', owner: 'eve', students: ['ann', 'cat'], contests: [] };
  let out, body = {};
  const pings = [];
  const send = (res, status, data) => (out = { status, data });
  const social = createSocial({ getDb: () => db, persist() {}, send, readJson: async () => body, weekXp: () => 0 });
  const m = createMessages({ getDb: () => db, persist() {}, send, readJson: async () => body, codeOf: social.codeOf, byCode: social.byCode, notify: (u, msg) => pings.push([u.id, msg]) });
  const go = async (who, route, b = {}) => {
    body = b; out = null;
    const [method, path] = route.split(' ');
    const url = new URL('http://x' + path);
    await m.handle(`${method} ${url.pathname}`, {}, {}, { user: db.users[who] }, url);
    return out;
  };
  return { db, go, pings };
}

test('Лента: уровень считается так же, как в игре', () => {
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(99).level, 1);
  assert.equal(levelOf(100).level, 2);
  assert.equal(levelOf(250).level, 3);
  assert.equal(feedText({ t: 'streak', v: 7 }), 'занимается 7 дней подряд');
  assert.equal(feedText({ t: 'streak', v: 3 }, true), 'занимаетесь 3 дня подряд');
  assert.equal(feedText({ t: 'level', v: 5 }), 'достиг(ла) 5 уровня');
  assert.equal(feedTitle({ t: 'badge', v: 'streak-3' }), 'Разгон');
});

test('Лента: новый уровень и серия дней записываются при сохранении прогресса', () => {
  const u = { id: 'u', state: null };
  const now = 1e12;
  // первое сохранение (перенос из браузера) событий не создаёт
  assert.equal(trackProgress(u, null, { xp: 5000, streak: 40 }, now), false);
  assert.equal(u.feed, undefined);
  // перескок через несколько уровней — одно событие с самым высоким
  assert.equal(trackProgress(u, { xp: 90, streak: 2 }, { xp: 260, streak: 3 }, now), true);
  assert.deepEqual(u.feed.map(e => [e.t, e.v]), [['level', 3], ['streak', 3]]);
  assert.match(u.feed[0].k, /^lvl:3:/); assert.match(u.feed[1].k, /^str:3:/);
  // без перехода границы — ничего
  assert.equal(trackProgress(u, { xp: 260, streak: 3 }, { xp: 270, streak: 3 }, now + 1), false);
  // тот же уровень после сброса прогресса не повторяется
  assert.equal(trackProgress(u, { xp: 0, streak: 1 }, { xp: 260, streak: 1 }, now + 2), false);
  // уменьшение опыта событий не создаёт
  assert.equal(trackProgress(u, { xp: 5000 }, { xp: 0 }, now + 3), false);
  // старые события уходят из ленты, но реакции на достижения по-прежнему ищутся
  assert.equal(eventsOf(u, now + (FEED_DAYS + 1) * DAY).length, 0);
  // хранится не больше FEED_KEEP событий
  const v = { id: 'v', feed: [] };
  for (let i = 0; i < FEED_KEEP + 10; i++) trackProgress(v, { xp: levelOf(0).need * 0 + i * 100000 }, { xp: (i + 1) * 100000 }, now + i);
  assert.ok(v.feed.length <= FEED_KEEP);
});

test('Лента: события друзей и одноклассников, реакции на уровень, блокировка', async () => {
  const { db, go, pings } = world(), u = db.users;
  const now = Date.now();
  u.bob.state.badges = { reader: now - 5000, 'first-word': now - 40 * DAY }; // второе — старше месяца
  trackProgress(u.bob, { xp: 90, streak: 6 }, { xp: 120, streak: 7 }, now - 3000);
  trackProgress(u.cat, { xp: 240 }, { xp: 260 }, now - 2000);
  trackProgress(u.dan, { xp: 90 }, { xp: 120 }, now - 1000); // незнакомец
  u.ann.state.badges = { grammar: now - 100 };

  const all = (await go('ann', 'GET /api/feed')).data;
  const rows = all.items.map(i => [i.name, i.t, i.v, i.mine]);
  assert.deepEqual(rows, [['ANN', 'badge', 'grammar', true], ['CAT', 'level', 3, false], ['BOB', 'level', 2, false], ['BOB', 'streak', 7, false], ['BOB', 'badge', 'reader', false]]);
  assert.equal(all.more, false);
  const bobLevel = all.items.find(i => i.name === 'BOB' && i.t === 'level');
  assert.equal(bobLevel.text, 'достиг(ла) 2 уровня');
  assert.equal(all.items.find(i => i.t === 'badge' && !i.mine).can, true);

  // учитель видит класс, но не друзей ученика
  assert.deepEqual((await go('eve', 'GET /api/feed')).data.items.map(i => i.name), ['ANN', 'CAT']);
  // незнакомец видит только себя
  assert.deepEqual((await go('dan', 'GET /api/feed')).data.items.map(i => i.name), ['DAN']);

  // реакция на новый уровень: push с подписью уровня, ведёт в «Мои события»
  const r = await go('ann', 'POST /api/messages/react', { code: 'CBOB', badge: bobLevel.key, r: 'fire' });
  assert.equal(r.status, 200); assert.equal(r.data.reactions.total, 1);
  assert.equal(pings.length, 1); assert.match(pings[0][1].title, /уровень/); assert.match(pings[0][1].body, /Уровень 2/); assert.equal(pings[0][1].url, '/#feed-mine');
  // выдуманное событие и чужое событие под чужим кодом — отказ
  assert.equal((await go('ann', 'POST /api/messages/react', { code: 'CBOB', badge: 'lvl:99:x', r: 'fire' })).status, 400);
  assert.equal((await go('ann', 'POST /api/messages/react', { code: 'CBOB', badge: u.cat.feed[0].k, r: 'fire' })).status, 400);
  assert.equal((await go('ann', 'POST /api/messages/react', { code: 'CDAN', badge: u.dan.feed[0].k, r: 'fire' })).status, 403);

  // у bob: новые реакции и новые события, «Мои события» показывают, кто отреагировал, и сбрасывают счётчик реакций
  let un = (await go('bob', 'GET /api/messages/unread')).data;
  assert.equal(un.reacts, 1); assert.equal(un.feed, 1); // grammar у ann
  const mine = (await go('bob', 'GET /api/feed?mine=1')).data.items;
  assert.ok(mine.every(i => i.mine));
  assert.deepEqual(mine.find(i => i.key === bobLevel.key).who, [{ name: 'ANN', r: 'fire' }]);
  un = (await go('bob', 'GET /api/messages/unread')).data;
  assert.equal(un.reacts, 0); assert.equal(un.feed, 1); // своя лента не отмечает чужие события
  await go('bob', 'GET /api/feed');
  assert.equal((await go('bob', 'GET /api/messages/unread')).data.feed, 0);

  // блокировка в любую сторону убирает человека из ленты и его реакции
  u.bob.blocked = ['ann'];
  assert.deepEqual((await go('ann', 'GET /api/feed')).data.items.filter(i => i.name === 'BOB'), []);
  assert.deepEqual((await go('bob', 'GET /api/feed?mine=1')).data.items.find(i => i.key === bobLevel.key).who, []);
  assert.equal((await go('bob', 'GET /api/feed?mine=1')).data.items.find(i => i.key === bobLevel.key).reactions.total, 0);
  assert.equal((await go('ann', 'POST /api/messages/react', { code: 'CBOB', badge: bobLevel.key, r: 'heart' })).status, 403);
});

test('Лента: страницы по 40 событий', async () => {
  const { db, go } = world(), u = db.users;
  const now = Date.now();
  u.bob.feed = Array.from({ length: 50 }, (_, i) => ({ k: `lvl:${i + 2}:t${i}`, t: 'level', v: i + 2, at: now - (i + 1) * 60000 }));
  const p1 = (await go('ann', 'GET /api/feed')).data;
  assert.equal(p1.items.length, 40); assert.equal(p1.more, true);
  const p2 = (await go('ann', `GET /api/feed?before=${p1.items.at(-1).at}`)).data;
  assert.equal(p2.items.length, 10); assert.equal(p2.more, false);
  assert.ok(eventOf(u.bob, 'lvl:5:t3'));
  assert.equal(eventOf(u.bob, 'reader'), null);
});
