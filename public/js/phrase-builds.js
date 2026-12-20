import { phraseKey } from './phrase-pick.js';

const REQUIRED_BUILDS = 2;
const keyFor = (lang, phrase) => `${lang}:${phraseKey(phrase)}`;
const attemptIds = value => Array.isArray(value) ? value : [];
const validKey = key => /^[a-z]{2,3}:.{1,512}$/u.test(key);

export function phraseBuildComplete(state, lang, phrase) {
  return attemptIds(state.phraseBuilds?.[keyFor(lang, phrase)]).length >= REQUIRED_BUILDS;
}

export function recordPhraseBuild(state, lang, phrase) {
  const key = keyFor(lang, phrase);
  const progress = (state.phraseBuilds ||= {});
  const ids = attemptIds(progress[key]);
  if (ids.length >= REQUIRED_BUILDS) return REQUIRED_BUILDS;
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  progress[key] = [...ids, id];
  return progress[key].length;
}

export function lastPhraseAttempt(state, lang, phrase) {
  const key = keyFor(lang, phrase);
  return state.phraseSeen?.[key] || Number(attemptIds(state.phraseBuilds?.[key]).length > 0);
}

export function recordPhraseAttempt(state, lang, phrase, now = Date.now()) {
  const seen = (state.phraseSeen ||= {}), key = keyFor(lang, phrase);
  seen[key] = Math.max(seen[key] || 0, now);
}

export function mergePhraseSeen(previous, incoming) {
  const merged = {};
  for (const source of [previous, incoming]) for (const [key, at] of Object.entries(source || {})) {
    if (validKey(key) && Number.isSafeInteger(at) && at > (merged[key] || 0)) merged[key] = at;
  }
  return merged;
}

// Две успешные сборки с разных устройств учитываются, а повторная отправка снимка не добавляет зачёт.
export function mergePhraseBuilds(previous, incoming) {
  const merged = {};
  for (const source of [previous, incoming]) for (const [key, value] of Object.entries(source || {})) {
    if (!validKey(key)) continue;
    const ids = new Set(merged[key] || []);
    for (const id of attemptIds(value)) {
      if (ids.size >= REQUIRED_BUILDS) break;
      if (typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id)) ids.add(id);
    }
    if (ids.size) merged[key] = [...ids];
  }
  return merged;
}

// Возвращаем клиенту только зачёты и время показа, которых ещё не было в его снимке.
export function phraseProgressChanges(sent, saved) {
  const changes = {};
  for (const field of ['phraseBuilds', 'phraseSeen']) {
    const updated = Object.entries(saved[field] || {}).filter(([key, value]) => {
      const before = sent[field]?.[key];
      if (Array.isArray(value) && Array.isArray(before)) {
        return value.length !== before.length || value.some(id => !before.includes(id));
      }
      return value !== before;
    });
    if (updated.length) changes[field] = Object.fromEntries(updated);
  }
  return changes;
}
