// Повторение выученных слов: первый раз на следующий день, дальше с растущими интервалами (SM-2) —
// при ответах «Помню» примерно через 1, 3, 8, 19 и 47 дней. Слово всё это время остаётся «изученным».
import { review } from './srs.js';

const DAY = 86_400_000;
export const DAILY_LIMIT = 40; // выученных слов на повторение в день для одного языка
export const LONG_TERM = 60;   // интервал в днях, с которого слово считается запомненным надолго

const isLearned = word => !!word?.known && !!word.knownByTraining && Number.isFinite(word.learnedAt) && word.learnedAt > 0;
const savedReview = word => word.learnedReview?.last >= word.learnedAt ? word.learnedReview : null;

const dayStart = at => new Date(at).setHours(0, 0, 0, 0);
// Слово доступно с начала нужного дня, а не с того же часа, в который отвечали в прошлый раз.
function dueDay(from, days) {
  const date = new Date(dayStart(from));
  date.setDate(date.getDate() + Math.max(1, Math.round(days)));
  return date.getTime();
}

export function learnedReviewCard(word) {
  if (!isLearned(word)) return null;
  return savedReview(word) || { due: dueDay(word.learnedAt, 1), ivl: 1, ef: 2.5, reps: 1, lapses: 0, last: word.learnedAt };
}

export const rememberedLong = word => (learnedReviewCard(word)?.ivl || 0) >= LONG_TERM;

/** Карточка после ответа. null — слово забыто второй раз подряд, его нужно учить заново. */
export function nextLearnedReview(word, grade, now = Date.now()) {
  const card = learnedReviewCard(word);
  if (grade === 0) {
    if (card.reps === 0 && card.lapses > 0) return null;
    return { ...review(card, 0, now), due: dueDay(now, 1), ivl: 1 };
  }
  // Повторение опоздало, а слово всё равно вспомнили: считаем от настоящего перерыва.
  const held = Math.floor((now - card.last) / DAY);
  const late = grade >= 2 && held > Math.max(2, card.ivl + 1);
  const next = review(late ? { ...card, ivl: held, reps: Math.max(2, card.reps) } : card, grade, now);
  return { ...next, due: dueDay(now, next.ivl) };
}

/** Выученные слова на сегодня. Сначала забытые, потом с самым коротким интервалом: они забываются быстрее. */
export function dueLearnedWords(words, now = Date.now(), eligible = () => true) {
  const today = dayStart(now);
  let checked = 0;
  const due = [];
  for (const word of words) {
    const card = learnedReviewCard(word);
    if (!card) continue;
    if (savedReview(word) && card.last >= today) checked++;
    else if (card.due <= now && eligible(word)) due.push({ word, card });
  }
  due.sort((a, b) => Number(b.card.reps === 0) - Number(a.card.reps === 0) || a.card.ivl - b.card.ivl || b.card.due - a.card.due);
  return due.slice(0, Math.max(0, DAILY_LIMIT - checked)).map(item => item.word);
}
