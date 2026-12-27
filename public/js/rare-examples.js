// Примеры употребления для слов, которым не хватило предложений в материалах курса:
// data/examples/<язык>-<уровень>.json, { слово: [предложение, перевод] }. Слово из нескольких наборов лежит
// в файле самого простого из них. Файлы не входят в офлайн-список (см. precache.js): браузер берёт небольшой файл
// один раз, когда у ученика появились слова этого уровня, а service worker оставляет его в кэше.
import { ANSWER_EXAMPLES } from './data/answer-examples.js';
import { setLevel, trackOf } from './trail.js';

const TRACKS = ['A1', 'A2', 'B1', 'B2'];
// Уровни (тропы), для которых есть файлы
export const EXAMPLE_LEVELS = { en: ['A2', 'B1', 'B2'], de: ['A1', 'A2', 'B1', 'B2'], tr: ['A1', 'A2', 'B1'], el: ['A1', 'A2', 'B1'], ar: ['A1', 'A2', 'B1'], krc: ['A1', 'A2', 'B1'] };
export const exampleFile = (id, level) => `js/data/examples/${id}-${level}.json`;

const homes = {}, files = {}, ready = new Set();
/** Слово → уровень файла, где лежит его пример: самый простой из уровней его наборов, для которых есть файлы. */
export function exampleHomes(lang) {
  if (homes[lang.id]) return homes[lang.id];
  const have = EXAMPLE_LEVELS[lang.id] || [], out = new Map();
  const rank = level => TRACKS.indexOf(level);
  for (const [set, words] of Object.entries(lang.SETS)) {
    const level = trackOf(setLevel(lang, set));
    if (!have.includes(level)) continue;
    for (const w of words.map(lang.lower)) if (!out.has(w) || rank(level) < rank(out.get(w))) out.set(w, level);
  }
  return homes[lang.id] = out;
}

/** Уровни, примеры которых ещё не загружены, но нужны: в словаре ученика есть такие слова (кроме отмеченных «Знаю»). */
export function neededExamples(lang, words) {
  const left = (EXAMPLE_LEVELS[lang.id] || []).filter(level => !ready.has(exampleFile(lang.id, level)));
  if (!left.length) return [];
  const home = exampleHomes(lang), need = new Set();
  for (const [w, item] of Object.entries(words || {})) if (!item?.known && home.has(w)) need.add(home.get(w));
  return left.filter(level => need.has(level));
}

/** Загружает нужные примеры. true — примеры только что добавлены; нет связи — попробуем в следующий раз. */
export async function loadRareExamples(lang, words, get = fetch) {
  const added = await Promise.all(neededExamples(lang, words).map(async level => {
    const file = exampleFile(lang.id, level);
    if (files[file]) return false;
    try {
      files[file] = get(file);
      const res = await files[file];
      if (!res.ok) throw new Error(String(res.status));
      if (!ANSWER_EXAMPLES.has(lang.id)) ANSWER_EXAMPLES.set(lang.id, new Map());
      const examples = ANSWER_EXAMPLES.get(lang.id);
      for (const [w, [sentence, translation]] of Object.entries(await res.json())) {
        // прежний пример, если он был, длиннее нормы уровня — поэтому слово и попало в файл
        examples.set(w, { sentence, translation });
      }
      ready.add(file);
      return true;
    } catch { return false; } finally { delete files[file]; }
  }));
  return added.some(Boolean);
}
