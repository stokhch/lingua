// Перерыв: после часа занятий — 10 минут отдыха. Чистые функции без DOM — их можно проверять в Node.
// Состояние { study, last, until, snoozed }:
//   study — сколько миллисекунд уже позанимались подряд;
//   last  — когда в последний раз засчитали минуту занятий;
//   until — до какого момента идёт перерыв (0 — перерыва нет);
//   snoozed — когда в последний раз откладывали перерыв (0 — не откладывали).
// Время засчитывается, только пока ученик действительно занимается: открыт урок или тренировка,
// вкладка на экране и недавно было нажатие или ввод. Если 10 минут не занимались — это и есть перерыв,
// счётчик начинается заново.

export const STUDY_LIMIT = 60 * 60000; // час занятий
export const BREAK_MS = 10 * 60000;    // 10 минут перерыва
export const IDLE_MS = 2 * 60000;      // без нажатий дольше 2 минут — не занимаемся, время не идёт
export const TICK_MS = 15000;          // шаг учёта времени
export const SNOOZE_MS = 10 * 60000;   // перерыв можно отложить на 10 минут занятий,
export const SNOOZE_EVERY = 2 * 3600000; // но не чаще раза в два часа
// Разделы, которые считаются занятиями и закрываются на время перерыва
export const STUDY_VIEWS = new Set(['train', 'gtrain', 'lesson', 'read', 'exam', 'test', 'tower']);

export const emptyRest = () => ({ study: 0, last: 0, until: 0, snoozed: 0 });

export function normRest(r) {
  const n = k => (Number.isFinite(r?.[k]) && r[k] > 0 ? r[k] : 0);
  return { study: n('study'), last: n('last'), until: n('until'), snoozed: n('snoozed') };
}

export const onBreak = (r, now = Date.now()) => r.until > now;
export const breakLeft = (r, now = Date.now()) => Math.max(0, r.until - now);

// Засчитать шаг занятий длиной dt (если ученик занимается). Возвращает новое состояние;
// started = true, если именно сейчас час набрался и начался перерыв.
export function tick(r, { now = Date.now(), active = false, dt = TICK_MS } = {}) {
  r = normRest(r);
  const { snoozed } = r;
  if (onBreak(r, now)) return { ...r, started: false };
  // Перерыв закончился или ученик сам отдыхал 10 минут — начинаем отсчёт заново
  if (r.until || (r.last && now - r.last >= BREAK_MS)) r = { study: 0, last: r.last, until: 0, snoozed };
  if (!active) return { ...r, started: false };
  const study = r.study + Math.max(0, Math.min(dt, TICK_MS * 2));
  if (study >= STUDY_LIMIT) return { study: 0, last: now, until: now + BREAK_MS, snoozed, started: true };
  return { study, last: now, until: 0, snoozed, started: false };
}

// Можно ли сейчас отложить перерыв: идёт перерыв и за последние два часа его не откладывали
export const canSnooze = (r, now = Date.now()) => onBreak(r, now) && (!r.snoozed || now - r.snoozed >= SNOOZE_EVERY);
// Когда снова можно будет отложить (0 — уже можно)
export const snoozeAgainAt = (r, now = Date.now()) => (r.snoozed && now - r.snoozed < SNOOZE_EVERY ? r.snoozed + SNOOZE_EVERY : 0);

// Отложить перерыв: снимаем его и даём позаниматься ещё 10 минут, потом перерыв начнётся снова.
// Если отложить нельзя — состояние не меняется.
export function snooze(r, now = Date.now()) {
  r = normRest(r);
  if (!canSnooze(r, now)) return r;
  return { study: STUDY_LIMIT - SNOOZE_MS, last: now, until: 0, snoozed: now };
}

export function mmss(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
