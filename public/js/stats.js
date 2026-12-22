// Статистика прогресса: чистые функции без DOM и хранилища — их можно проверять в Node.
// Источники данных в состоянии ученика:
//  • xpLog   — опыт по дням { 'YYYY-MM-DD': xp } (ведётся с самого начала);
//  • days    — подробный дневник { 'YYYY-MM-DD': { x: { en: xp }, t, a, c, r } }:
//              опыт по языкам, тренировки, ответы, верные ответы, повторения карточек;
//  • words   — у каждого слова есть added и learnedAt, из них строим историю слов.
import { isDue } from './srs.js';
import { learnedReviewCard, LONG_TERM } from './learned-word-review.js';
import { practicedKinds, resetPractice } from './word-practice.js';

export { TRAININGS } from './word-practice.js';
const DAY = 86400000;

export const dayKey = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

// Полдень нужного дня: так переход на летнее время не сдвигает даты
const noon = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return x; };

// ---------- слова ----------
export function wordStatus(w, now = Date.now()) {
  if (w.known) return w.knownByTraining ? 'learned' : 'known';
  if (w.srs) return isDue(w.srs, now) ? 'due' : 'learned';
  return practicedKinds(w).length ? 'learning' : 'new';
}

const hasTrainedWord = w => !!(w.srs || w.learnedAt || w.was?.srs);

// «Уже знаю»: слово получает статус known и совсем уходит из тренировок и повторений.
// Прежний прогресс (srs, trained) сохраняется в was, чтобы отметку можно было снять без потерь.
// learnedAt не ставим и XP не даём: отмеченные слова не засчитываются в план дня и в историю.
// Старый формат (known вместе с srs) тоже считается «знаю».
export function asKnown(w, now = Date.now()) {
  if (w.known) return w;
  return { ...w, known: now, srs: null, trained: {}, was: { srs: w.srs || null, trained: w.trained || {} } };
}
// Снять отметку «знаю»: слово возвращается туда, где было до отметки (новое — снова в изучение).
export function unKnown(w, now = Date.now()) {
  if (!w.known) return w;
  if (w.knownByTraining) {
    const { known, knownByTraining, learnedAt, learnedReview, ...rest } = w;
    resetPractice(rest, now);
    return rest;
  }
  const { known, was, ...rest } = w;
  return { ...rest, srs: was?.srs || null, trained: was?.trained || {} };
}

export function wordCounts(words, now = Date.now()) {
  const c = { total: 0, new: 0, learning: 0, mastery: 0, learned: 0, due: 0, marked: 0, trained: 0 };
  for (const w of Object.values(words || {})) {
    c.total++;
    const st = wordStatus(w, now);
    c[st === 'known' ? 'marked' : st]++;
    if (hasTrainedWord(w)) c.trained++;
  }
  return c;
}

// Прочность памяти — по текущему интервалу повторения изученных слов
export const STRENGTH = [
  { id: 'fresh', title: 'Только что выучены', hint: 'интервал до 3 дней', max: 3 },
  { id: 'growing', title: 'Закрепляются', hint: 'от 3 дней до 2 недель', max: 14 },
  { id: 'strong', title: 'Прочные', hint: 'от 2 недель до 2 месяцев', max: LONG_TERM },
  { id: 'solid', title: 'В долгой памяти', hint: 'больше 2 месяцев', max: Infinity }
];
export function strength(words) {
  const out = Object.fromEntries(STRENGTH.map(s => [s.id, 0]));
  for (const w of Object.values(words || {})) {
    const card = learnedReviewCard(w) || w.srs;
    if (!card) continue;
    out[STRENGTH.find(s => (card.ivl || 0) < s.max).id]++;
  }
  return out;
}

// Сколько слов добавлено и изучено в каждый из последних n дней (по всем переданным словарям)
export function wordTimeline(wordLists, n, now = new Date()) {
  const days = lastDays(n, now).map(d => ({ ...d, added: 0, learned: 0 }));
  const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
  for (const words of wordLists) for (const w of Object.values(words || {})) {
    if (w.added) { const i = idx[dayKey(new Date(w.added))]; if (i !== undefined) days[i].added++; }
    if (w.learnedAt) { const i = idx[dayKey(new Date(w.learnedAt))]; if (i !== undefined) days[i].learned++; }
  }
  return days;
}

// ---------- опыт и активность ----------
export function lastDays(n, now = new Date()) {
  return Array.from({ length: n }, (_, i) => { const date = addDays(now, i - n + 1); return { key: dayKey(date), date }; });
}
export const xpSeries = (xpLog, n, now = new Date()) => lastDays(n, now).map(d => ({ ...d, xp: xpLog?.[d.key] || 0 }));
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

// Итоги периода и сравнение с предыдущим таким же периодом
export function periodSummary(xpLog, n, goal, now = new Date()) {
  const cur = xpSeries(xpLog, n, now), prev = xpSeries(xpLog, n, addDays(now, -n));
  const xp = sum(cur, d => d.xp), before = sum(prev, d => d.xp);
  return {
    xp, before,
    change: before ? Math.round(((xp - before) / before) * 100) : null,
    active: cur.filter(d => d.xp > 0).length,
    goalDays: cur.filter(d => d.xp >= goal).length,
    avg: Math.round(xp / n),
    best: cur.reduce((b, d) => (d.xp > b.xp ? d : b), { xp: 0 })
  };
}

// Календарь активности: недели (столбцы) с понедельника по воскресенье, уровень цвета 0–4 относительно цели
export function heatmap(xpLog, weeks, goal, now = new Date()) {
  const end = noon(now);
  const monday = addDays(end, -((end.getDay() + 6) % 7));
  const start = addDays(monday, -(weeks - 1) * 7);
  const todayKey = dayKey(end);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => {
    const date = addDays(start, w * 7 + d), key = dayKey(date), xp = xpLog?.[key] || 0;
    const future = key > todayKey;
    const lvl = future || !xp ? 0 : xp >= goal * 2 ? 4 : xp >= goal ? 3 : xp >= goal / 2 ? 2 : 1;
    return { key, date, xp, lvl, future, today: key === todayKey };
  }));
}

// Все дни с занятиями и самая длинная серия по журналу опыта
export function activityTotals(xpLog) {
  const keys = Object.keys(xpLog || {}).filter(k => xpLog[k] > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const k of keys) {
    run = prev && dayKey(addDays(new Date(prev + 'T12:00:00'), 1)) === k ? run + 1 : 1;
    best = Math.max(best, run); prev = k;
  }
  return { activeDays: keys.length, longestRun: best, first: keys[0] || null };
}

// ---------- дневник ----------
// Пустая запись дня; поля короткие, чтобы состояние в аккаунте оставалось маленьким
export const emptyDay = () => ({ x: {}, t: 0, a: 0, c: 0, r: 0 });

export function sumDays(days, n, now = new Date()) {
  const out = { ...emptyDay(), x: {} };
  for (const { key } of lastDays(n, now)) {
    const d = days?.[key]; if (!d) continue;
    for (const f of ['t', 'a', 'c', 'r']) out[f] += d[f] || 0;
    for (const [l, v] of Object.entries(d.x || {})) out.x[l] = (out.x[l] || 0) + v;
  }
  return out;
}

// Убираем записи старше года, чтобы дневник не рос бесконечно
export function pruneDays(days, now = new Date(), keep = 400) {
  const cut = dayKey(addDays(now, -keep));
  for (const k of Object.keys(days)) if (k < cut) delete days[k];
  return days;
}

// ---------- языки ----------
// Слова, тексты и уроки языка: у текущего языка они лежат в корне состояния, у остальных — в byLang
export function langData(state, id) {
  const cur = (state.lang || 'en') === id;
  const src = cur ? state : state.byLang?.[id] || {};
  return { current: cur, words: src.words || {}, readTexts: src.readTexts || {}, grammar: src.grammar || {} };
}

export function langSummary(state, lang, now = new Date()) {
  const d = langData(state, lang.id);
  const c = wordCounts(d.words, now.getTime());
  const texts = lang.TEXTS?.length || 0, lessons = lang.ALL_LESSONS?.length || 0;
  return {
    id: lang.id, current: d.current, counts: c,
    textsRead: Object.keys(d.readTexts).length, texts,
    lessonsPassed: Object.values(d.grammar).filter(g => g?.passed).length, lessons,
    xp30: sumDays(state.days, 30, now).x[lang.id] || 0
  };
}

// Когда получено достижение: «29 ноября 2026, 14:05». В state.badges хранится время получения (мс);
// у очень старых записей времени может не быть — тогда пишем «раньше».
export function badgeTime(at, now = new Date()) {
  if (!Number.isFinite(at) || at <= 0) return 'получено раньше';
  const d = new Date(at), sameYear = d.getFullYear() === now.getFullYear();
  const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${date}, ${time}`;
}

// Фраза целиком выучена: каждое её слово (форма или начальная форма) есть в словаре со статусом
// «Изучено», «Пора повторить» или «Знаю». Такие фразы не предлагаем в тренировках с фразами.
const MASTERED = new Set(['learned', 'due', 'known']);
// Слово выучено или отмечено «знаю» (повторение по расписанию тоже считается выученным)
export const isMastered = (w, now = Date.now()) => !!w && MASTERED.has(wordStatus(w, now));
export function phraseMastered(text, { tokenRe, lemma, lower }, words, now = Date.now(), known = () => false) {
  const toks = String(text).match(new RegExp(tokenRe.source, 'g')) || [];
  if (!toks.length) return false;
  return toks.every(tok => {
    const w = words[lower(tok)] || words[lemma(tok)];
    return known(tok) || isMastered(w, now);
  });
}
