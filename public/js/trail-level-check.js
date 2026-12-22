import { TRAIL_CHECKS } from './data/trail-level-checks.js';
import { levelUp, trackContent, trackOf } from './trail.js';
import { shuffle } from './ui.js';

export const CHECK_SIZE = 12;
export const CHECK_PASS = 10;
const GROUP_SIZE = CHECK_SIZE / 3;
const SECTIONS = ['vocabulary', 'grammar', 'reading'];

export function trailPromotion(lang, state) {
  const placed = state.placement?.[lang.id];
  const chosen = trackOf(placed?.level) ? null : state.trailTrack?.[lang.id];
  const promotion = levelUp(lang, state.words, placed, chosen);
  return promotion && TRAIL_CHECKS[lang.id]?.[promotion.track] ? promotion : null;
}

function normalize(lang, value) {
  return lang.lower(value.normalize('NFC')).replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
}

function matches(lang, answers, value) {
  const given = normalize(lang, value);
  return answers.some(answer => {
    const expected = normalize(lang, answer);
    return given === expected || !!lang.same?.(given, expected);
  });
}

function grammarOptions(lang, track) {
  return trackContent(lang)[track].lessons.filter(lesson => !lesson.start).flatMap(lesson =>
    (lesson.exercises || []).flatMap(ex => {
      if (ex.audio || !ex.a || ex.q?.match(/_{3,}/g)?.length !== 1) return [];
      const answers = ex.a.split('/').map(s => s.trim()).filter(Boolean);
      if (!answers.length) return [];
      const item = { section: 'grammar', prompt: ex.q, answers, lesson: lesson.title };
      if (ex.type === 'input') return [item];
      if (ex.type !== 'choice' || ex.options?.length < 3 || !ex.options) return [];
      const options = [...new Set(ex.options)];
      return options.length >= 3 && options.filter(option => matches(lang, answers, option)).length === 1
        ? [{ ...item, options }] : [];
    }));
}

function takeGrammar(pool, count, used) {
  const picked = [];
  for (const uniqueLessons of [true, false]) {
    for (const item of pool) {
      if (picked.length === count) return picked;
      if (used.some(x => x.prompt === item.prompt || (uniqueLessons && x.lesson === item.lesson))) continue;
      used.push(item);
      picked.push(item);
    }
  }
  return picked;
}

export function buildTrailCheck(lang, track) {
  const bank = TRAIL_CHECKS[lang.id]?.[track];
  if (!bank) return null;
  const passage = typeof bank.passage === 'string' ? bank.passage : lang.TEXTS.find(text => text.id === bank.passage.id)?.body;
  const extra = bank.grammar.map(item => ({ ...item, section: 'grammar' }));
  const pool = shuffle([...grammarOptions(lang, track), ...extra]), used = [];
  const written = takeGrammar(pool.filter(item => !item.options), 2, used);
  const grammar = [...written, ...takeGrammar(pool.filter(item => item.options), GROUP_SIZE - written.length, used)];
  if (written.length < 2 || grammar.length !== GROUP_SIZE || !passage || bank.vocabulary.length < GROUP_SIZE || bank.reading.length < GROUP_SIZE) return null;
  const vocabulary = shuffle(bank.vocabulary).slice(0, GROUP_SIZE).map(item => ({ ...item, section: 'vocabulary' }));
  const reading = bank.reading.slice(0, GROUP_SIZE).map(item => ({ ...item, section: 'reading', passage }));
  return [...vocabulary, ...shuffle(grammar), ...reading].map(item => item.options ? { ...item, options: shuffle(item.options) } : item);
}

export function gradeTrailCheck(lang, items, answers) {
  const sections = Object.fromEntries(SECTIONS.map(section => [section, { right: 0, total: 0 }]));
  const results = items.map((item, index) => {
    const given = answers[index] || '';
    const ok = matches(lang, item.answers, given);
    sections[item.section].total++;
    if (ok) sections[item.section].right++;
    return { item, given, ok };
  });
  const right = results.filter(result => result.ok).length;
  return { results, sections, right, passed: items.length === CHECK_SIZE && answers.length === CHECK_SIZE && right >= CHECK_PASS };
}
