// Лента событий (серверная часть): какие события есть у ученика и запись новых уровней и серий при сохранении прогресса.
// Кто что видит и реакции — в messages.js (GET /api/feed), подписи событий — в public/js/feed-events.js.
import { BADGE_TITLES } from './public/js/kudos.js';
import { FEED_DAYS, FEED_KEEP, STREAK_MARKS, levelOf } from './public/js/feed-events.js';

const DAY = 86_400_000;

// Вызывается из PUT /api/state до замены прогресса: сравнивает старый и новый прогресс и дописывает в user.feed
// новый уровень (только самый высокий, если перескочили несколько) и отметку серии дней.
// Первое сохранение (прогресс перенесли из браузера) событий не создаёт: иначе в ленту попала бы вся прошлая история.
// Одно и то же событие (тот же уровень или та же отметка серии) не повторяется в течение FEED_DAYS — например, после сброса прогресса.
export function trackProgress(user, prev, next, now = Date.now()) {
  if (!prev || typeof prev !== 'object' || !next || typeof next !== 'object') return false;
  const add = [];
  const was = levelOf(Number(prev.xp) || 0).level, is = levelOf(Number(next.xp) || 0).level;
  if (is > was && is >= 2) add.push({ t: 'level', v: is });
  const s0 = Number(prev.streak) || 0, s1 = Number(next.streak) || 0;
  const mark = [...STREAK_MARKS].reverse().find(m => s1 >= m && s0 < m);
  if (mark) add.push({ t: 'streak', v: mark });
  const feed = (user.feed ||= []).filter(e => now - e.at < FEED_DAYS * DAY);
  let added = false;
  for (const e of add) {
    if (feed.some(x => x.t === e.t && x.v === e.v)) continue;
    feed.push({ k: `${e.t === 'level' ? 'lvl' : 'str'}:${e.v}:${now.toString(36)}`, ...e, at: now });
    added = true;
  }
  user.feed = feed.slice(-FEED_KEEP);
  return added;
}

// Все события ученика за FEED_DAYS: достижения из прогресса и записанные уровни и серии, новые сверху
export function eventsOf(user, now = Date.now()) {
  const out = [];
  for (const [id, at] of Object.entries(user?.state?.badges || {})) {
    if (BADGE_TITLES[id] && typeof at === 'number' && now - at < FEED_DAYS * DAY && at <= now + DAY) out.push({ k: id, t: 'badge', v: id, at });
  }
  for (const e of user?.feed || []) if (now - e.at < FEED_DAYS * DAY) out.push({ k: e.k, t: e.t, v: e.v, at: e.at });
  return out.sort((a, b) => b.at - a.at);
}

// Событие по ключу — для реакций. Достижение годится любое полученное (реакции на них были и до ленты), уровень и серия — только из записанных.
export function eventOf(user, key) {
  key = String(key || '');
  if (BADGE_TITLES[key]) return user?.state?.badges?.[key] ? { k: key, t: 'badge', v: key, at: user.state.badges[key] } : null;
  const e = (user?.feed || []).find(x => x.k === key);
  return e ? { k: e.k, t: e.t, v: e.v, at: e.at } : null;
}
