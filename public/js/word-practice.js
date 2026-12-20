import { newCard } from './srs.js';
import { sameMeaning } from './look-alike.js';

export const TRAININGS = ['wt', 'tw-choice', 'tw', 'au', 'co'];
const WORD_EXERCISES = [...TRAININGS, 'recall', 'ctx', 'lsel', 'speak', 'pairs', 'sprint', 'fall', 'cross'];
const PRACTICE_MODES = [...TRAININGS, 'mix', 'storm', 'cards', 'trail', 'ctx', 'lsel', 'speak', 'pairs', 'sprint', 'fall', 'cross'];
export const MODE_LIMIT = 2;
export const MODES_TO_MASTER = 3;
export const TRAINING_WORD_TARGET = 10;
export const ACTIVE_WORD_LIMIT = 20;
const MASTERY_DELAY = 86_400_000;

export function wordReviewAt(word) {
  if (word.known) return Infinity;
  if (word.srs) return word.srs.due;
  const check = word.masteryCheck;
  return check && !check.retry ? check.at + MASTERY_DELAY : Infinity;
}

export function canCheckMastery(word, stage, now = Date.now()) {
  const check = word?.masteryCheck;
  if (!check || word.known || word.srs) return false;
  return stage === 'retry' ? check.retry === true : stage === 'check' && wordReviewAt(word) <= now;
}

export function answerMasteryCheck(word, stage, ok, now = Date.now()) {
  if (!canCheckMastery(word, stage, now)) return false;
  if (stage === 'retry') {
    if (ok) word.masteryCheck = { at: Math.max(now, word.masteryCheck.at + 1) };
  } else if (ok) {
    word.learnedAt = now;
    word.srs = newCard(now);
    delete word.masteryCheck;
  } else word.masteryCheck = { at: now, retry: true };
  return true;
}

const dictionaryKnownKeys = new WeakMap();
function knownWordKey(lang, word) {
  const text = String(word ?? '').normalize('NFC');
  const form = (lang.lower?.(text) ?? text.toLowerCase()).replace(/[’‘]/g, "'").replace(/\s+/g, ' ')
    .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
  if (!lang.DICT || /\p{N}/u.test(form)) return form;
  const lemma = lang.lemma?.(form);
  // Отдельное слово и выражение с ним — разные задания.
  if (lemma === form || !lang.DICT.has(lemma) || form.includes(' ') !== lemma.includes(' ')) return form;
  // Словарь может хранить и форму (муну → бу), и омоним (saw — пила).
  return lang.DICT.has(form) && !sameMeaning(lang.DICT.get(form), lang.DICT.get(lemma)) ? form : lemma;
}

export function knownWordMatcher(lang, entries) {
  let keys = dictionaryKnownKeys.get(lang);
  if (!keys) dictionaryKnownKeys.set(lang, keys = new Map());
  const keyFor = word => {
    if (keys.has(word)) return keys.get(word);
    const key = knownWordKey(lang, word);
    if (lang.DICT?.has(word)) keys.set(word, key);
    return key;
  };
  const known = new Set(entries.filter(entry => entry?.known && entry.w).map(entry => keyFor(entry.w)).filter(Boolean));
  return word => known.size > 0 && known.has(keyFor(word));
}

export const practicedKinds = word => WORD_EXERCISES.filter(question => word?.trained?.[question] === true);

export function activeWordBatch(words) {
  const started = [], fresh = [];
  for (const word of words) {
    if (word.srs || word.masteryCheck) continue;
    (practicedKinds(word).length ? started : fresh).push(word);
  }
  const byAdded = (a, b) => (a.added || 0) - (b.added || 0);
  return [...started.sort(byAdded), ...fresh.sort(byAdded)].slice(0, ACTIVE_WORD_LIMIT);
}

export function completedPracticeModes(word) {
  const trained = word?.trained;
  return trained ? PRACTICE_MODES.filter(mode => trained[`pass:${mode}:1`] === true && trained[`pass:${mode}:2`] === true).length : 0;
}

// Store each completed slot in trained so old clients and cross-device merging preserve it.
function completedSlots(word) {
  const slots = Object.keys(word.trained || {}).filter(key => key.startsWith('pass:') && word.trained[key] === true);
  return slots.length ? slots : practicedKinds(word).map(question => `pass:${question}:1`);
}

export function remainingInMode(word, mode) {
  const slots = completedSlots(word);
  const used = Number(slots.includes(`pass:${mode}:1`)) + Number(slots.includes(`pass:${mode}:2`));
  return MODE_LIMIT - used;
}

export function canPracticeWord(word, mode, question) {
  return !!(word?.t && !word.known && !word.srs && !word.masteryCheck && PRACTICE_MODES.includes(mode) && WORD_EXERCISES.includes(question) && remainingInMode(word, mode));
}

export function practiceQuestions(word, mode) {
  const kinds = practicedKinds(word);
  const missing = ['wt', 'recall'].filter(question => !kinds.includes(question));
  const candidates = !missing.length || (kinds.length > 0 && missing.includes('recall')) ? ['recall'] : missing;
  return candidates.filter(question => canPracticeWord(word, mode, question)).slice(0, remainingInMode(word, mode));
}

export function countPracticeAnswer(word, mode, question, now = Date.now()) {
  if (!canPracticeWord(word, mode, question)) return false;
  const slots = completedSlots(word);
  const ordinal = slots.includes(`pass:${mode}:1`) ? 2 : 1;
  word.trained = { ...word.trained, ...Object.fromEntries(slots.map(key => [key, true])), [question]: true, [`pass:${mode}:${ordinal}`]: true };
  finishPractice(word, now);
  return true;
}

function finishPractice(word, now) {
  if (word.learnedAt) word.srs = newCard(word.learnedAt);
  else if (!word.masteryCheck && completedPracticeModes(word) >= MODES_TO_MASTER) word.masteryCheck = { at: now };
}

export function restoreCompletedWords(words, now = Date.now()) {
  for (const word of Object.values(words || {})) {
    if (!word) continue;
    if (word.srs || word.learnedAt) delete word.masteryCheck;
    if (!word.known && !word.srs) finishPractice(word, now);
  }
}
