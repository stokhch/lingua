import { mergeWordProgress, restoreCompletedWords } from './word-practice.js';

const practiceFields = ['masteryPractice', 'trained', 'known', 'knownByTraining', 'learnedAt', 'srs', 'learnedReview'];
const buckets = state => ({ ...state.byLang, [state.lang || 'en']: state });
const fieldsOf = word => Object.fromEntries(practiceFields.map(key => [key, word[key] ?? null]));

export function wordPracticeChanges(sent, saved) {
  const original = buckets(sent), changes = Object.create(null);
  for (const [lang, bucket] of Object.entries(buckets(saved))) {
    const previousWords = Object.hasOwn(original, lang) ? original[lang]?.words : null;
    for (const [key, word] of Object.entries(bucket?.words || {})) {
      const previous = Object.hasOwn(previousWords || {}, key) ? previousWords[key] : null;
      if (!previous || !word) continue;
      const newerReview = (word.srs?.last || 0) > (previous.srs?.last || 0);
      if (!word.masteryPractice && !word.knownByTraining && !newerReview) continue;
      const fields = fieldsOf(word);
      if (JSON.stringify(fields) !== JSON.stringify(fieldsOf(previous))) (changes[lang] ||= Object.create(null))[key] = fields;
    }
  }
  return changes;
}

export function applyWordPracticeChanges(state, changes) {
  const current = buckets(state);
  for (const [lang, updates] of Object.entries(changes)) {
    const words = current[lang]?.words;
    for (const [key, progress] of Object.entries(updates)) {
      if (!Object.hasOwn(words || {}, key) || !words[key]) continue;
      const merged = mergeWordProgress(words[key], progress);
      restoreCompletedWords({ [key]: merged });
      words[key] = merged;
    }
  }
}
