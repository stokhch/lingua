import { newCard } from './srs.js';
import { sameMeaning } from './look-alike.js';

export const TRAININGS = ['wt', 'tw-choice', 'tw', 'au', 'co'];
const WORD_EXERCISES = [...TRAININGS, 'recall', 'ctx', 'lsel', 'speak', 'pairs', 'sprint', 'fall', 'cross', 'bricks'];
// 'cards' — убранная тренировка «Карточки»: её прежние зачёты у слов сохраняются.
const PRACTICE_MODES = [...TRAININGS, 'mix', 'storm', 'cards', 'trail', 'ctx', 'lsel', 'speak', 'pairs', 'sprint', 'fall', 'cross', 'bricks'];
export const MODE_LIMIT = 2;
export const MODES_TO_MASTER = 5;
// В греческом и арабском «Напиши слово» не обязательна: слово выучено после любых пяти разных тренировок.
// Языка у слова нет (правило считает и сервер), поэтому узнаём его по буквам.
const WRITING_OPTIONAL = { el: /\p{Script=Greek}/u, ar: /\p{Script=Arabic}/u };
export const writingRequiredIn = lang => !Object.hasOwn(WRITING_OPTIONAL, lang);
const writingRequired = word => !Object.values(WRITING_OPTIONAL).some(letters => letters.test(word?.w || ''));
export const TRAINING_WORD_TARGET = 10;
export const ACTIVE_WORD_LIMIT = 20;
export function wordReviewAt(word) {
  return word.known ? Infinity : word.srs?.due ?? Infinity;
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

export function activeWordBatch(words, eligible = () => true) {
  const started = [], fresh = [];
  for (const word of words) {
    if (word.known || word.srs) continue;
    (word.masteryPractice || practicedKinds(word).length ? started : fresh).push(word);
  }
  const byAdded = (a, b) => (a.added || 0) - (b.added || 0);
  const batch = [];
  for (const word of [...started.sort(byAdded), ...fresh.sort(byAdded)]) {
    if (!eligible(word)) continue;
    batch.push(word);
    if (batch.length === ACTIVE_WORD_LIMIT) break;
  }
  return batch;
}

const practiceModes = word => word?.masteryPractice?.modes || {};

// Старые версии сохраняли каждый верный ответ отдельной отметкой без даты.
function modeAnswerCount(word, mode) {
  const count = practiceModes(word)[mode]?.length || 0;
  if (!word?.trained || word.masteryPractice?.resetAt || word.masteryCheck?.retry) return count;
  const legacy = Number(word.trained[`pass:${mode}:1`] === true) + Number(word.trained[`pass:${mode}:2`] === true);
  return count + legacy;
}

const hasWritingPractice = word => modeAnswerCount(word, 'tw') > 0;
// Без «Напиши слово» это слово не станет изученным
export const needsWritingPractice = word => writingRequired(word) && !hasWritingPractice(word);

export function completedPracticeModes(word) {
  const others = PRACTICE_MODES.filter(mode => mode !== 'tw' && modeAnswerCount(word, mode) > 0).length;
  if (!writingRequired(word)) return Math.min(others + Number(hasWritingPractice(word)), MODES_TO_MASTER);
  return Math.min(others, MODES_TO_MASTER - 1) + Number(hasWritingPractice(word));
}

export function remainingInMode(word, mode) {
  return Math.max(0, MODE_LIMIT - modeAnswerCount(word, mode));
}

function validExercise(mode, question) {
  return PRACTICE_MODES.includes(mode) && WORD_EXERCISES.includes(question) && (mode !== 'tw' || question === 'recall');
}

export function canPracticeWord(word, mode, question) {
  return !!(word?.t && !word.known && !word.srs && validExercise(mode, question) && remainingInMode(word, mode) > 0);
}

export function practiceQuestions(word, mode) {
  const kinds = practicedKinds(word);
  const missing = ['wt', 'recall'].filter(question => !kinds.includes(question));
  const candidates = !missing.length || (kinds.length > 0 && missing.includes('recall')) ? ['recall'] : missing;
  return candidates.filter(question => canPracticeWord(word, mode, question)).slice(0, remainingInMode(word, mode));
}

function lastAttempt(modes) {
  return Math.max(0, ...PRACTICE_MODES.flatMap(mode => Array.isArray(modes?.[mode]) ? modes[mode] : [])
    .map(attempt => attempt?.at).filter(Number.isFinite));
}

export function countPracticeAnswer(word, mode, question, now = Date.now()) {
  if (!canPracticeWord(word, mode, question)) return false;
  const modes = practiceModes(word), resetAt = word.masteryPractice?.resetAt || 0;
  const at = Math.max(now, lastAttempt(modes) + 1, resetAt + 1);
  word.masteryPractice = {
    resetAt,
    modes: { ...modes, [mode]: [...(modes[mode] || []), { at, question }] }
  };
  word.trained = { ...word.trained, [question]: true };
  finishPractice(word, now);
  return true;
}

export function resetPractice(word, now = Date.now()) {
  if (!word || word.known || word.srs) return false;
  const previous = word.masteryPractice;
  const resetAt = Math.max(now, (previous?.resetAt || 0) + 1, lastAttempt(previous?.modes) + 1);
  word.masteryPractice = { resetAt, modes: {} };
  word.trained = {};
  delete word.masteryCheck;
  return true;
}

function finishPractice(word, now = Date.now()) {
  if (word.known || word.srs || completedPracticeModes(word) < MODES_TO_MASTER) return;
  word.learnedAt = lastAttempt(practiceModes(word)) || now;
  word.known = true;
  word.knownByTraining = true;
  word.srs = null;
  delete word.masteryCheck;
}

// Old snapshots can only contribute answers recorded after the latest reset.
export function mergeWordProgress(x, y) {
  const trained = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const latestReview = (previous, incoming) => (previous?.last || 0) > (incoming?.last || 0) ? previous : incoming || previous;
  const word = {
    ...x, ...y, trained: { ...trained(x.trained), ...trained(y.trained) }, known: !!(x.known || y.known),
    srs: latestReview(x.srs, y.srs),
    learnedAt: y.learnedAt || x.learnedAt
  };
  if (x.learnedReview || y.learnedReview) word.learnedReview = latestReview(x.learnedReview, y.learnedReview);
  const a = x.masteryPractice, b = y.masteryPractice;
  if (!a && !b) return word;
  const resetAt = Math.max(a?.resetAt || 0, b?.resetAt || 0);
  const modes = {};
  const records = [a, b].filter(Boolean);
  for (const mode of PRACTICE_MODES) {
    const attempts = records.flatMap(p => Array.isArray(p.modes?.[mode]) ? p.modes[mode] : [])
      .filter(q => q && Number.isFinite(q.at) && q.at > resetAt && validExercise(mode, q.question));
    const unique = new Map(attempts.map(q => [`${q.at}:${q.question}`, q]));
    if (unique.size) modes[mode] = [...unique.values()].sort((a, b) => a.at - b.at).slice(-MODE_LIMIT);
  }
  word.masteryPractice = { resetAt, modes };
  if ((a?.resetAt || 0) !== (b?.resetAt || 0)) {
    const latest = (a?.resetAt || 0) > (b?.resetAt || 0) ? x : y;
    word.trained = { ...latest.trained, ...Object.fromEntries(Object.values(modes).flat().map(q => [q.question, true])) };
  }
  const automatic = [x, y].filter(w => w.knownByTraining);
  if (!automatic.length) return word;
  const manual = (x.known && !x.knownByTraining) || (y.known && !y.knownByTraining);
  const mastered = automatic.find(w => w.learnedAt > resetAt
    && (w.masteryPractice?.resetAt || 0) >= resetAt);
  if (mastered) {
    word.known = true;
    word.knownByTraining = true;
    word.learnedAt = mastered.learnedAt;
    word.srs = null;
  } else {
    delete word.knownByTraining;
    word.known = !!manual;
    word.learnedAt = (!y.knownByTraining && y.learnedAt) || (!x.knownByTraining && x.learnedAt) || undefined;
  }
  return word;
}

export function restoreCompletedWords(words) {
  for (const word of Object.values(words || {})) {
    if (!word || typeof word !== 'object') continue;
    if (word.masteryCheck) {
      // Keep credit already given to this word on the Trail.
      word.trailPracticed = true;
      if (word.masteryCheck.retry && !word.masteryPractice) {
        word.masteryPractice = { resetAt: word.masteryCheck.at || 1, modes: {} };
      }
      delete word.masteryCheck;
    }
    if (!word.known && !word.srs && word.learnedAt) word.srs = newCard(word.learnedAt);
    else finishPractice(word);
  }
}
