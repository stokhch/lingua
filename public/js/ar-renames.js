// Арабские слова, в написании которых была опечатка в огласовке. Ученик мог сохранить слово до правки —
// тогда в «Моих словах» и в своих наборах осталось старое написание. fixArState переносит такие слова
// на верное написание вместе с прогрессом. Модуль общий для сервера и браузера.
import { mergeWordProgress, restoreCompletedWords } from './word-practice.js';

export const AR_RENAMES = {
  'ثُعْلَب': 'ثَعْلَب',
  'رَحْلَة جَوِّيَّة': 'رِحْلَة جَوِّيَّة'
};

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

function fixBucket(bucket) {
  if (!isObject(bucket)) return 0;
  let n = 0;
  const { words, mySets } = bucket;
  for (const [from, to] of Object.entries(AR_RENAMES)) {
    if (isObject(words) && Object.hasOwn(words, from)) {
      const old = words[from];
      delete words[from];
      if (isObject(old)) {
        // Сохранены оба написания — складываем прогресс, чтобы ничего не потерять
        words[to] = { ...(isObject(words[to]) ? mergeWordProgress(old, words[to]) : old), w: to };
        restoreCompletedWords({ [to]: words[to] });
      }
      n++;
    }
    for (const set of Object.values(isObject(mySets) ? mySets : {})) {
      if (!Array.isArray(set?.words) || !set.words.includes(from)) continue;
      set.words = [...new Set(set.words.map(w => w === from ? to : w))];
      n++;
    }
  }
  return n;
}

// Весь прогресс: арабский словарь лежит либо в корне (текущий язык), либо в byLang.ar.
// Возвращает число исправленных мест.
export function fixArState(state) {
  if (!isObject(state)) return 0;
  return (state.lang === 'ar' ? fixBucket(state) : 0) + fixBucket(state.byLang?.ar);
}
