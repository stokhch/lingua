// «Конкурсы»: кто сколько слов выучил за сегодня и за неделю в каждом языке. Страница только для владельца сайта.
//   GET /api/contests?day=<мс>&week=<мс> -> { people: [{ name, avatar, hidden, langs: { en: [за день, за неделю] } }], total }
// day и week — начало сегодняшнего дня и начало недели (6 дней назад) по часам того, кто смотрит.
// Считаем слова с отметкой learnedAt, то есть выученные в тренировках; отмеченные кнопкой «Знаю» сюда не входят.
import { avatarView } from './avatar.js';
import { langData } from './public/js/stats.js';

const DAY = 86400000;

// Владелец — LINGVA_OWNER, а если он не задан — единственный модератор из LINGVA_ADMINS
export function ownerEmail(env = process.env) {
  const list = v => String(v || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const owner = list(env.LINGVA_OWNER), admins = list(env.LINGVA_ADMINS);
  return owner.length ? owner[0] : admins.length === 1 ? admins[0] : '';
}
export const isOwner = (user, email) => !!email && String(user?.email || '').toLowerCase() === email;

// Границы периода из запроса; непонятные или слишком далёкие от часов сервера заменяем на сутки и неделю по UTC
export function contestBounds(params, now = Date.now()) {
  const day = Number(params.get('day')), week = Number(params.get('week'));
  if (day > now - 2 * DAY && day <= now + DAY && week <= day && week > day - 8 * DAY) return { day, week };
  const utc = Math.floor(now / DAY) * DAY;
  return { day: utc, week: utc - 6 * DAY };
}

export function learnedByLang(state, { day, week }, now = Date.now()) {
  const out = {};
  if (!state) return out;
  for (const id of new Set([state.lang || 'en', ...Object.keys(state.byLang || {})])) {
    let d = 0, w = 0;
    for (const word of Object.values(langData(state, id).words)) {
      const at = word?.learnedAt;
      if (!(at >= week && at <= now + DAY)) continue;
      w++;
      if (at >= day) d++;
    }
    if (w) out[id] = [d, w];
  }
  return out;
}

// В ответ попадают только те, кто выучил хотя бы одно слово: так он остаётся маленьким
export function contestsReport(users, bounds, now = Date.now()) {
  const all = Object.values(users || {});
  const people = all.map(u => ({ name: u.name, avatar: avatarView(u.state), hidden: !!u.state?.hideFromAll, langs: learnedByLang(u.state, bounds, now) }))
    .filter(p => Object.keys(p.langs).length);
  return { people, total: all.length };
}
