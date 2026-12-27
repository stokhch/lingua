// Все ученики: открытый список прогресса зарегистрированных пользователей.
//   GET /api/students?date=YYYY-MM-DD&day=<мс> -> { students: [...], me: id-строки или null, total }
// Показываем только имя и учебные цифры (никаких e-mail). Кто включил в профиле «скрыть меня»
// (state.hideFromAll), в списке не виден другим; себя ученик видит всегда, с пометкой.
import { levelOf } from './social.js';
import { avatarView } from './avatar.js';

const DAY = 86400000;
const LIMIT = 500;

// Стрик считается текущим, если ученик занимался сегодня или вчера (с запасом на часовые пояса)
export function currentStreak(state, now = Date.now()) {
  const d = state?.lastActive;
  if (!d || !state.streak) return 0;
  const diff = (now - Date.parse(d + 'T00:00:00Z')) / DAY;
  return diff < 2.5 ? state.streak : 0;
}

// Периоды списка: сегодня, 7 и 30 дней (вместе с сегодняшним) по часам того, кто смотрит.
// date — его сегодняшняя дата, start — начало его дня в миллисекундах; без них или с неверными считаем по UTC.
const SPANS = [1, 7, 30];
export function viewerDay(params, now = Date.now()) {
  const date = params?.get('date') || '', start = Number(params?.get('day'));
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Math.abs(Date.parse(date + 'T12:00:00Z') - now) < 2 * DAY && start > now - 2 * DAY && start <= now + DAY) return { date, start };
  const utc = new Date(now).toISOString().slice(0, 10);
  return { date: utc, start: Date.parse(utc + 'T00:00:00Z') };
}
// Сумма дневника { 'YYYY-MM-DD': число } за каждый период и за всё время
function sumLog(log, date) {
  const from = SPANS.map(n => new Date(Date.parse(date + 'T12:00:00Z') - (n - 1) * DAY).toISOString().slice(0, 10));
  const out = [0, 0, 0, 0];
  for (const [k, v] of Object.entries(log || {})) {
    const n = Number(v) || 0;
    out[3] += n;
    from.forEach((d, i) => { if (k >= d) out[i] += n; });
  }
  return out;
}
export const countSince = (words, field, start) => SPANS.map(n => words.filter(w => w?.[field] >= start - (n - 1) * DAY).length);

// Языки ученика: текущий хранится в корне состояния, остальные — в byLang.
// known — выученные слова. По периодам [день, неделя, месяц]: k — выучено, a — добавлено в словарь,
// x — опыт (четвёртое число — за всё время, что ведётся дневник). Нулевые списки не передаём, чтобы ответ был меньше.
export function languagesOf(state, now = Date.now(), when = viewerDay(null, now)) {
  if (!state) return [];
  const cur = state.lang || 'en';
  const parts = { [cur]: state, ...Object.fromEntries(Object.entries(state.byLang || {}).filter(([id]) => id !== cur)) };
  const some = (key, list) => (list.some(Boolean) ? { [key]: list } : {});
  return Object.entries(parts).map(([id, s]) => {
    const words = Object.values(s?.words || {});
    const xp = Object.fromEntries(Object.entries(state.days || {}).map(([k, d]) => [k, d?.x?.[id]]));
    return { id, words: words.length, known: words.filter(w => w?.srs || w?.learnedAt || w?.knownByTraining).length, texts: Object.keys(s?.readTexts || {}).length, level: state.placement?.[id]?.level || null,
      ...some('x', sumLog(xp, when.date)), ...some('k', countSince(words, 'learnedAt', when.start)), ...some('a', countSince(words, 'added', when.start)) };
  }).filter(l => l.id === cur || l.words || l.texts || l.level)
    .sort((a, b) => (b.id === cur) - (a.id === cur) || b.words - a.words);
}

export function studentRow(u, weekXp, now = Date.now(), when = viewerDay(null, now)) {
  const s = u.state || {};
  const xp = s.xp || 0;
  return {
    id: u.id, name: u.name, avatar: avatarView(s), xp, level: levelOf(xp), week: weekXp(s), streak: currentStreak(s, now), best: s.bestStreak || 0,
    active: s.lastActive || null, since: u.createdAt || s.createdAt || null, hidden: !!s.hideFromAll,
    x: sumLog(s.xpLog, when.date).slice(0, 3), langs: languagesOf(s, now, when)
  };
}

// extra(u) — дополнительные поля для чужих строк (pid и состояние дружбы, если смотрит ученик с аккаунтом)
export function studentsList(users, meId, weekXp, now = Date.now(), extra = null, when = viewerDay(null, now)) {
  const rows = Object.values(users || {})
    .filter(u => u.id === meId || !u.state?.hideFromAll)
    .map(u => ({ ...studentRow(u, weekXp, now, when), ...(extra && u.id !== meId ? extra(u) : {}) }))
    .sort((a, b) => b.week - a.week || b.xp - a.xp);
  // id наружу не отдаём: вместо него — пометка «это вы»
  return { total: rows.length, students: rows.slice(0, LIMIT).map(({ id, ...r }) => ({ ...r, me: id === meId })) };
}
