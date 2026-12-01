// Краткая сводка достижений для главной: сколько получено, последние полученные и следующее на очереди.
// Без зависимостей: на вход список достижений (BADGES из game.js) и state.badges ({ id: время получения }).
export function badgeSummary(list, got = {}, limit = 4) {
  const has = b => Object.hasOwn(got, b.id) && !!got[b.id];
  const at = b => (Number.isFinite(got[b.id]) ? got[b.id] : 0);
  const earned = list.filter(has);
  // Новые сначала; у старых записей без времени — порядок списка
  const recent = earned.map((b, i) => ({ b, i })).sort((x, y) => at(y.b) - at(x.b) || x.i - y.i).slice(0, limit).map(x => x.b);
  return { got: earned.length, total: list.length, recent, next: list.find(b => !has(b)) || null };
}
