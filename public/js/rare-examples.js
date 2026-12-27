// Примеры употребления для слов из наборов B2–C1: data/examples/<язык>.json, { слово: [предложение, перевод] }.
// Файлы не входят в офлайн-список (см. precache.js): браузер берёт файл своего языка один раз, когда у ученика
// появились такие слова, а service worker оставляет его в кэше. Остальным ученикам он не скачивается.
import { ANSWER_EXAMPLES } from './data/answer-examples.js';
import { setLevel, trackOf } from './trail.js';

// Языки, у которых есть наборы B2–C1
export const RARE_LANGS = ['en', 'de'];

const advanced = {}, files = {}, ready = new Set();
const advancedWords = lang => (advanced[lang.id] ||= new Set(Object.entries(lang.SETS)
  .filter(([id]) => trackOf(setLevel(lang, id)) === 'B2').flatMap(([, words]) => words.map(lang.lower))));

/** Нужны ли примеры: они ещё не загружены, а среди слов ученика (кроме отмеченных «Знаю») есть слова B2–C1. */
export const needsRareExamples = (lang, words) => RARE_LANGS.includes(lang.id) && !ready.has(lang.id)
  && Object.entries(words || {}).some(([w, item]) => !item?.known && advancedWords(lang).has(w));

/** Загружает примеры, если они нужны. true — примеры только что добавлены; нет связи — попробуем в следующий раз. */
export async function loadRareExamples(lang, words, get = fetch) {
  const { id } = lang;
  if (files[id] || !needsRareExamples(lang, words)) return false;
  try {
    files[id] = get(`js/data/examples/${id}.json`);
    const res = await files[id];
    if (!res.ok) throw new Error(String(res.status));
    const examples = ANSWER_EXAMPLES.get(id);
    for (const [w, [sentence, translation]] of Object.entries(await res.json())) {
      if (!examples.has(w)) examples.set(w, { sentence, translation });
    }
    ready.add(id);
    return true;
  } catch { return false; } finally { delete files[id]; }
}
