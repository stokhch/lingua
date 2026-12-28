// Познавательные факты для детей: на начальных уровнях английского после ошибки первым показывается
// предложение с этим словом, из которого можно узнать что-то новое.
// data/facts/en.json — [[предложение, перевод, [слова]], …]. Слова указаны явно: только в том значении, что в словаре
// (fly — «муха», а не «летать»). Файл не входит в офлайн-список (см. precache.js): его скачивают один раз
// только начинающие, когда открывают тренировку.
import { exampleWindow } from './ctx-pick.js';

export const FACT_LANGS = ['en'];
export const factsFile = id => `js/data/facts/${id}.json`;
/** Факты показываем до A2 включительно; без теста на уровень ученик считается начинающим. */
export const factsFor = (lang, level) => FACT_LANGS.includes(lang.id) && exampleWindow(level).r <= 2;

const facts = {}, loading = {}, shown = {};

/** Загружает факты, если они нужны ученику. Нет связи — попробуем в следующий раз. */
export async function loadFacts(lang, level, get = fetch) {
  const { id } = lang;
  if (!factsFor(lang, level) || facts[id]) return;
  await (loading[id] ||= (async () => {
    try {
      const res = await get(factsFile(id));
      if (!res.ok) return;
      const byWord = new Map();
      for (const [sentence, translation, words] of await res.json()) {
        for (const w of words) {
          if (!byWord.has(w)) byWord.set(w, []);
          byWord.get(w).push({ sentence, translation });
        }
      }
      facts[id] = byWord;
    } catch { /* без фактов остаются обычные примеры */ } finally { delete loading[id]; }
  })());
}

/** Факт с этим словом или null. При новой ошибке в том же слове — следующий факт. */
export function nextFact(word, lang, level, rnd = Math.random) {
  const list = factsFor(lang, level) && facts[lang.id]?.get(word.w);
  if (!list) return null;
  const key = `${lang.id}:${word.w}`;
  shown[key] = key in shown ? shown[key] + 1 : Math.floor(rnd() * list.length);
  return list[shown[key] % list.length];
}
