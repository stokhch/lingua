// Сколько раз слово сегодня показали в каждой тренировке. Храним только текущий день, чтобы не раздувать прогресс.
export const DAILY_SHOWS = 2;
const keyFor = (lang, kind, word) => `${lang}:${kind}:${word}`;
const validKey = key => /^[a-z]{2,3}:[a-z-]{1,20}:.{1,200}$/u.test(key);

export function showsToday(state, lang, kind, word, day) {
  return state.shown?.day === day ? state.shown.n?.[keyFor(lang, kind, word)] || 0 : 0;
}

export function recordShow(state, lang, kind, word, day) {
  if (state.shown?.day !== day) state.shown = { day, n: {} };
  const key = keyFor(lang, kind, word);
  state.shown.n[key] = Math.min(DAILY_SHOWS, (state.shown.n[key] || 0) + 1);
}

/** Снимки с разных устройств: берём более поздний день, а в один день — большее число показов. */
export function mergeShows(previous, incoming, latest = '9999-12-31') {
  const valid = [previous, incoming].filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s?.day) && s.day <= latest && s.n && typeof s.n === 'object');
  if (!valid.length) return undefined;
  const day = valid.map(s => s.day).sort().at(-1), n = {};
  for (const source of valid) if (source.day === day) for (const [key, count] of Object.entries(source.n)) {
    if (validKey(key) && Number.isInteger(count) && count > 0) n[key] = Math.min(DAILY_SHOWS, Math.max(n[key] || 0, count));
  }
  return { day, n };
}
