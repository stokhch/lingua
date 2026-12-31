// Сад слов: каждое выученное в тренировках слово — растение. Чистые функции без DOM, их проверяют тесты.
// Сад ничего не хранит и не отправляет на сервер: всё считается из карточек повторения (learnedReview, srs).
//  • Растение растёт само, пока слово ждёт повторения, а в назначенный день просит воды (повторить слово).
//  • Без полива оно не гибнет, только перестаёт расти. Забытое слово снова становится ростком.
//  • Расцветает примерно через две недели памяти; тогда видно, обычный цветок вырос или редкий.
import { learnedReviewCard } from './learned-word-review.js';

const DAY = 86400000;

// Стадии: from — сколько дней слово держится в памяти
export const STAGES = [
  { id: 'sprout', name: 'Росток', from: 0 },
  { id: 'bush', name: 'Кустик', from: 2 },
  { id: 'bud', name: 'Бутон', from: 6 },
  { id: 'flower', name: 'Цветок', from: 14 }
];
export const COMMON = ['daisy', 'bluebell', 'sunflower', 'poppy'];
// Свой цветок у каждого языка: он вырастает чаще остальных
export const NATIVE = { en: 'rose', tr: 'tulip', el: 'anemone', de: 'edelweiss', ar: 'jasmine', krc: 'rhododendron' };
export const GOLD_ONE_IN = 25, RAINBOW_ONE_IN = 100;

// Постоянное число от 0 до 2^32 по строке (FNV-1a с перемешиванием): у слова всегда одно и то же растение
export function seedOf(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

const cardOf = word => learnedReviewCard(word) || (word?.srs && !word.known ? word.srs : null);

/** Сколько дней растёт растение: прочность до последнего ответа, а потом время до назначенного полива. */
export function growthDays(card, now = Date.now()) {
  if (!card.reps) return 0;
  const before = card.reps > 1 ? card.ivl / (card.ef || 2.5) : 0;
  const since = Math.max(0, Math.min(now, card.due) - card.last) / DAY;
  return Math.max(before, since);
}

export function plantOf(word, lang, now = Date.now(), thirsty = false) {
  const card = cardOf(word);
  if (!card) return null;
  const days = growthDays(card, now);
  const stage = STAGES.findLastIndex(s => days >= s.from);
  const seed = seedOf(`${lang}:${word.w}`), roll = seedOf(`${lang}:${word.w}:rare`);
  const kind = seed % 3 === 0 && NATIVE[lang] ? NATIVE[lang] : COMMON[(seed >>> 8) % COMMON.length];
  const rare = roll % RAINBOW_ONE_IN === 0 ? 'rainbow' : roll % GOLD_ONE_IN === 1 ? 'gold' : '';
  const flower = STAGES[stage].id === 'flower';
  return { w: word.w, t: word.t || '', stage, kind, rare: flower ? rare : '', flower, thirsty, due: card.due };
}

/** Весь сад языка. dueSet — слова, которые сегодня предложит тренировка: только они просят воды. */
export function garden(words, lang, dueSet = new Set(), now = Date.now()) {
  const plants = [];
  for (const word of words) {
    const plant = plantOf(word, lang, now, dueSet.has(word.w));
    if (plant) plants.push(plant);
  }
  // Сначала просят воды, потом редкие, потом те, что выросли выше
  return plants.sort((a, b) => b.thirsty - a.thirsty || !!b.rare - !!a.rare || b.stage - a.stage || a.due - b.due);
}

export function gardenSummary(plants) {
  const n = test => plants.filter(test).length;
  return { total: plants.length, thirsty: n(p => p.thirsty), flowers: n(p => p.flower), gold: n(p => p.rare === 'gold'), rainbow: n(p => p.rare === 'rainbow') };
}
