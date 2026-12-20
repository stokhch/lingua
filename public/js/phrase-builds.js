import { phraseKey } from './phrase-pick.js';

const REQUIRED_BUILDS = 2;
const keyFor = (lang, phrase) => `${lang}:${phraseKey(phrase)}`;
const attemptIds = value => Array.isArray(value) ? value : [];

export function phraseBuildComplete(state, lang, phrase) {
  return attemptIds(state.phraseBuilds?.[keyFor(lang, phrase)]).length >= REQUIRED_BUILDS;
}

export function recordPhraseBuild(state, lang, phrase) {
  const key = keyFor(lang, phrase);
  const progress = (state.phraseBuilds ||= {});
  const ids = attemptIds(progress[key]);
  if (ids.length >= REQUIRED_BUILDS) return;
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  progress[key] = [...ids, id];
}

// Две успешные сборки с разных устройств учитываются, а повторная отправка снимка не добавляет зачёт.
export function mergePhraseBuilds(previous, incoming) {
  const merged = {};
  for (const source of [previous, incoming]) for (const [key, value] of Object.entries(source || {})) {
    if (!/^[a-z]{2,3}:.{1,512}$/u.test(key)) continue;
    const ids = new Set(merged[key] || []);
    for (const id of attemptIds(value)) {
      if (ids.size >= REQUIRED_BUILDS) break;
      if (typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id)) ids.add(id);
    }
    if (ids.size) merged[key] = [...ids];
  }
  return merged;
}
