import { newCard } from './srs.js';

export const TRAININGS = ['wt', 'tw', 'au', 'co'];
const WORD_EXERCISES = [...TRAININGS, 'recall', 'ctx', 'lsel', 'speak', 'pairs', 'sprint', 'fall', 'cross'];
export const MODE_LIMIT = 2;
export const WORD_LIMIT = 4;
export const TRAINING_WORD_TARGET = 10;
export const ACTIVE_WORD_LIMIT = 20;

export function knownWordMatcher(lang, entries) {
  const keyFor = word => {
    const text = String(word ?? '').normalize('NFC');
    const form = (lang.lower?.(text) ?? text.toLowerCase()).replace(/[’‘]/g, "'").replace(/\s+/g, ' ')
      .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
    if (lang.DICT?.has(form) || /\p{N}/u.test(form)) return form;
    const lemma = lang.lemma?.(form);
    // A phrase and one of its constituent words are distinct entries.
    return lang.DICT?.has(lemma) && form.includes(' ') === lemma.includes(' ') ? lemma : form;
  };
  const known = new Set(entries.filter(entry => entry?.known && entry.w).map(entry => keyFor(entry.w)).filter(Boolean));
  return word => known.size > 0 && known.has(keyFor(word));
}

export const practicedKinds = word => WORD_EXERCISES.filter(question => word?.trained?.[question] === true);

export function activeWordBatch(words) {
  const started = [], fresh = [];
  for (const word of words) {
    if (word.srs) continue;
    (practicedKinds(word).length ? started : fresh).push(word);
  }
  const byAdded = (a, b) => (a.added || 0) - (b.added || 0);
  return [...started.sort(byAdded), ...fresh.sort(byAdded)].slice(0, ACTIVE_WORD_LIMIT);
}

const isPass = key => key.startsWith('pass:');

export function limitMergedPractice(trained) {
  // Two devices can both answer while offline. Keep room for the recall check on merge.
  const slots = Object.keys(trained).filter(isPass);
  const max = trained.recall ? WORD_LIMIT : WORD_LIMIT - 1;
  if (slots.length <= max) return trained;
  const kept = { ...trained };
  for (const key of slots.slice(max)) delete kept[key];
  return kept;
}

// Store each completed slot in trained so old clients and cross-device merging preserve it.
function completedSlots(word) {
  const slots = Object.keys(word.trained || {}).filter(key => isPass(key) && word.trained[key] === true);
  return slots.length ? slots : practicedKinds(word).map(question => `pass:${question}:1`);
}

export function remainingInMode(word, mode) {
  const used = completedSlots(word).filter(key => key.startsWith(`pass:${mode}:`)).length;
  return Math.max(0, MODE_LIMIT - used);
}

export function canPracticeWord(word, mode, question) {
  if (!word?.t || word.known || word.srs || !WORD_EXERCISES.includes(question) || !remainingInMode(word, mode)) return false;
  const count = completedSlots(word).length;
  if (count >= WORD_LIMIT) return false;
  if (count < WORD_LIMIT - 1) return true;
  // Leave the last answer for whichever skill is still missing.
  return word.trained?.recall ? !word.trained[question] : question === 'recall';
}

export function practiceQuestions(word, mode) {
  const kinds = practicedKinds(word);
  const missing = ['wt', 'recall'].filter(question => !kinds.includes(question));
  const candidates = kinds.length && missing.includes('recall') ? ['recall'] : missing;
  return candidates.filter(question => canPracticeWord(word, mode, question)).slice(0, remainingInMode(word, mode));
}

export function countPracticeAnswer(word, mode, question, now = Date.now()) {
  if (!canPracticeWord(word, mode, question)) return false;
  const slots = completedSlots(word);
  const ordinal = MODE_LIMIT - remainingInMode(word, mode) + 1;
  word.trained = { ...word.trained, ...Object.fromEntries(slots.map(key => [key, true])), [question]: true, [`pass:${mode}:${ordinal}`]: true };
  if (word.trained.recall && practicedKinds(word).length >= 2) {
    word.srs = newCard(now);
    word.learnedAt ||= now;
  }
  return true;
}

export function restoreCompletedWords(words, now = Date.now()) {
  for (const word of Object.values(words || {})) {
    if (!word || word.known || word.srs) continue;
    const kinds = practicedKinds(word);
    if (kinds.includes('recall') ? kinds.length >= 2 : TRAININGS.every(question => kinds.includes(question))) {
      word.learnedAt ||= now;
      word.srs = newCard(word.learnedAt);
    }
  }
}
