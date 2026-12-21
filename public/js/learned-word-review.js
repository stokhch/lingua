import { newCard, review } from './srs.js';

const DAY = 86_400_000;
const MIN_FIRST_REVIEW = 14;
const MAX_FIRST_REVIEW = 35;
const DAILY_LIMIT = 2;

function score(text) {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619);
  return value >>> 0;
}

const isLearned = word => word?.known && word.knownByTraining && Number.isFinite(word.learnedAt) && word.learnedAt > 0;
const savedReview = word => word.learnedReview?.last >= word.learnedAt ? word.learnedReview : null;

export function learnedReviewCard(word) {
  if (!isLearned(word)) return null;
  const days = MIN_FIRST_REVIEW + score(`${word.w}:${word.learnedAt}`) % (MAX_FIRST_REVIEW - MIN_FIRST_REVIEW + 1);
  return savedReview(word) || { ...newCard(word.learnedAt), due: word.learnedAt + days * DAY, ivl: days, reps: 2 };
}

export function reviewLearnedWord(word, grade, now = Date.now()) {
  const card = learnedReviewCard(word);
  if (!card || card.due > now) return false;
  const next = review(card, grade, now);
  word.learnedReview = grade === 0 ? { ...next, due: now + DAY, ivl: 1 } : next;
  return true;
}

export function sampleLearnedWords(words, now, eligible = () => true) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  const from = date.getTime();
  let checked = 0;
  const due = [];
  for (const word of words) {
    if (!isLearned(word)) continue;
    const saved = savedReview(word);
    if (saved && saved.last >= from) checked++;
    else if (eligible(word) && learnedReviewCard(word).due <= now) {
      due.push({ word, retry: saved?.reps === 0, rank: score(`${word.w}:${from}`) });
    }
  }
  due.sort((a, b) => Number(b.retry) - Number(a.retry) || a.rank - b.rank);
  return due.slice(0, Math.max(0, DAILY_LIMIT - checked)).map(item => item.word);
}
