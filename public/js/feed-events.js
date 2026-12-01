// Лента событий друзей и одноклассников: общие данные клиента и сервера (без зависимостей).
// В ленте три вида событий:
//   badge  — достижение (ключ = id достижения из BADGE_TITLES, время — из state.badges);
//   level  — новый уровень (ключ lvl:N:время), сервер записывает его, когда опыт в сохранённом прогрессе переходит границу уровня;
//   streak — серия дней (ключ str:N:время) на отметках STREAK_MARKS.
// Реакции на любое событие хранятся там же, где реакции на достижения: db.reactions[владелец][ключ события].
import { BADGE_TITLES } from './kudos.js';

export const FEED_DAYS = 30;           // сколько дней событие держится в ленте
export const FEED_KEEP = 60;           // сколько своих событий (уровни, серии) хранится у ученика
export const STREAK_MARKS = [3, 7, 14, 30, 50, 100, 150, 200, 365];

// Уровень по опыту: те же правила, что в levelInfo (game.js)
export function levelOf(xp = 0) {
  let level = 1, need = 100, start = 0;
  while (xp >= start + need) { start += need; level++; need = 100 + (level - 1) * 50; }
  return { level, start, need };
}

const days = n => {
  const a = n % 10, b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? 'день' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'дня' : 'дней'}`;
};

// Подпись события: «получил(а) достижение «Разгон»», «достиг(ла) 5 уровня», «занимается 7 дней подряд»;
// you — о себе: «получили…», «достигли…», «занимаетесь…» (после «Вы»)
export function feedText(e, you = false) {
  if (e.t === 'badge') return `${you ? 'получили' : 'получил(а)'} достижение «${BADGE_TITLES[e.v] || e.v}»`;
  if (e.t === 'level') return `${you ? 'достигли' : 'достиг(ла)'} ${e.v} уровня`;
  if (e.t === 'streak') return `${you ? 'занимаетесь' : 'занимается'} ${days(e.v)} подряд`;
  return '';
}
// Короткое название для push и профиля: «Разгон», «Уровень 5», «7 дней подряд»
export function feedTitle(e) {
  if (e.t === 'badge') return BADGE_TITLES[e.v] || e.v;
  if (e.t === 'level') return `Уровень ${e.v}`;
  if (e.t === 'streak') return `${days(e.v)} подряд`;
  return '';
}
