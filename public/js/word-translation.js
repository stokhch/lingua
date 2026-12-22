const russian = /[а-яё]/iu;
const foreign = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Arabic}]/u;
const foreignRun = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Arabic}][\p{Script=Latin}\p{Script=Greek}\p{Script=Arabic}\p{M}]*(?:[\t '’\-]+[\p{Script=Latin}\p{Script=Greek}\p{Script=Arabic}\p{M}]+)*/gu;
const key = s => s.normalize('NFC').toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670]/g, '')
  .match(/[\p{L}\p{N}\p{M}]+/gu)?.join(' ') || '';

export function cleanWordTranslation(word, translation) {
  if (typeof word !== 'string' || typeof translation !== 'string' || !russian.test(translation)) return translation;
  const sameAlphabet = russian.test(word);
  if (sameAlphabet ? !translation.includes('(') : !foreign.test(translation)) return translation;
  const target = key(word);
  if (!target) return translation;
  const contains = text => ` ${key(text)} `.includes(` ${target} `);
  if (!contains(translation)) return translation;
  const removeForeign = text => text.replace(foreignRun, part => contains(part) ? '' : part);
  let result = translation.replace(/\s*\(([^()]*)\)/gu, (group, content) => {
    if (!contains(content)) return group;
    const parts = content.split(/\s+[—–=]\s+/u);
    const explanation = parts.slice(1).join(' — ').trim();
    if (contains(parts[0]) && explanation && russian.test(explanation) && !contains(explanation)) {
      return ` (${explanation})`;
    }
    const note = (sameAlphabet
      ? content.replace(/«([^»]*)»/gu, (quoted, text) => contains(text) ? '' : quoted)
      : removeForeign(content)).trim().replace(/[\s:—–;,]+[.?!…]*$/u, '').trim();
    if (sameAlphabet && note === content && key(note) !== target) return group;
    return russian.test(note) && key(note) !== target ? ` (${note})` : '';
  });
  if (!sameAlphabet) result = removeForeign(result);
  if (result === translation) return translation;
  result = result.replace(/\s*(?:\(\s*\)|\[\s*\])/gu, '').replace(/\s{2,}/g, ' ').replace(/\s+([,;.:!?])/g, '$1')
    .trim().replace(/^[,;:—–=-]+\s*|\s*[,;:—–=-]+$/gu, '').trim();
  return russian.test(result) ? result : translation;
}

export function cleanSavedTranslations(state) {
  let changed = false;
  for (const bucket of [state, ...Object.values(state?.byLang || {})]) {
    for (const entry of Object.values(bucket?.words || {})) {
      if (!entry || typeof entry !== 'object') continue;
      const translation = cleanWordTranslation(entry.w, entry.t);
      if (translation !== entry.t) {
        entry.t = translation;
        changed = true;
      }
    }
  }
  return changed;
}
