// Сказочная тропа: весь курс языка как дорожка из шагов с сундуками.
// Чистые функции без DOM — их проверяют тесты.
//  • Главы — тематические наборы слов в порядке SET_INFO.
//  • Шаг «слова» — порция из CHUNK слов набора. Пройден, когда засчитано 80% порции.
//  • После слов главы — текст для чтения и урок грамматики (по порядку), пока они не кончатся.
//  • Сундук — примерно через каждые CHEST_EVERY шагов всей тропы. Группа может продолжиться в следующей главе.
//    Открывается, когда пройдены все шаги группы, и даёт яблоки для Кирпи (XP) и подарок.
//    Каждый GOLD_EVERY-й сундук тропы — золотой: в нём вдвое больше яблок и редкий подарок.
//  • id сундука привязан к шагу перед ним. Открытые сундуки прежней раскладки остаются на карте.
//  • Шаг слов, пройденный только благодаря отметке «Уже знаю» (known), считается пропущенным (skipped):
//    сундук, перед которым все шаги пропущены, открывается пустым — без XP.
//  • Тропа по уровню (track): у каждого уровня своя тропа — наборы, тексты и уроки только этого уровня.
//    A0 и A1 идут одной тропой «A0–A1», B2 и C1 — тропой «B2–C1». Без track строится общая тропа на весь курс.
//  • Уроки и тексты с start: true (буквы алфавита) — первая глава тропы, до любых слов (заголовок — lang.START_TITLE).
//    Урок со start: 'intro' (обзор всего алфавита) стоит в ней первым.
import { knownWordMatcher, practiceQuestions, practicedKinds } from './word-practice.js';

export const CHUNK = 12;
export const CHEST_EVERY = 6;
export const CHEST_XP = 15;
export const GOLD_EVERY = 3;
const LEGACY_EVERY = 6; // раньше сундук стоял через 6 шагов — нужен только для переноса открытых сундуков
const PREVIOUS_CHEST_EVERY = 3;
const DONE_SHARE = 0.8;
export const TRAIL_DRILLS = 2;
export const TRAIL_STEP_EARNED = 2;

// Тропы по уровням: ключ — уровень тропы, cover — какие уровни ученика и материалов она охватывает
export const TRACKS = [
  { id: 'A1', label: 'A0–A1', name: 'для начинающих', cover: ['A0', 'A1'] },
  { id: 'A2', label: 'A2', name: 'базовая', cover: ['A2'] },
  { id: 'B1', label: 'B1', name: 'средняя', cover: ['B1'] },
  { id: 'B2', label: 'B2–C1', name: 'продвинутая', cover: ['B2', 'C1', 'C2'] }
];

// Что означает уровень каждой тропы (по шкале CEFR) и сколько слов примерно нужно знать.
// Цифры словаря — ориентировочные: CEFR не задаёт точного объёма, разные исследования дают разные оценки.
export const LEVEL_GUIDE = {
  A1: {
    can: 'Понимаете и произносите самые простые фразы: представиться, назвать числа и время, купить еду, спросить дорогу. A0 — старт с нуля.',
    words: 'до 1000', detail: 'A1 — около 500–1000 слов'
  },
  A2: {
    can: 'Справляетесь в бытовых ситуациях: магазин, транспорт, врач. Рассказываете о себе, семье и работе, пишете короткие сообщения.',
    words: '~1000–2000'
  },
  B1: {
    can: 'Понимаете главное в ясной речи и простых текстах на знакомые темы. Справляетесь в поездке, рассказываете о планах и впечатлениях, объясняете своё мнение.',
    words: '~2000–3500'
  },
  B2: {
    can: 'B2 — свободно общаетесь с носителями, читаете статьи и спорите по теме. C1 — понимаете сложные длинные тексты и говорите гибко и точно для учёбы и работы.',
    words: '~4000–8000', detail: 'B2 — около 4000–5000 слов, C1 — около 6000–8000 слов'
  }
};
// Уровень материала или ученика → id тропы. «A2–B1» относится к A2. Неизвестный уровень — null.
export function trackOf(level) {
  const lv = String(level || '').slice(0, 2).toUpperCase();
  return TRACKS.find(t => t.cover.includes(lv))?.id || null;
}

// Уровень набора слов: явный SET_INFO[id].level, иначе — по общему для всех языков списку тем.
const SET_LEVELS = {
  A1: 'start numbers core verbs family food travel home time adjectives emotions body work nature greetings numbers2 calendar phrasebook wishes feelings everyday',
  A2: 'verbs2 adjectives2 city clothes sport health animals kitchen food2 people car celebrations household school school2 market shopping jobs internet repairs geography body2 animals2 food3 home3 people2 feelings2 body3 nature3 verbs3 adjectives3 places lifewords travel2 phrases2 tools adverbs mountains',
  B1: 'money society society2 media law business science connectors abstract phrasal reading toponyms history culture crafts modern wordplus textwords wildlife rare_plants'
};
const SET_LEVEL = Object.fromEntries(Object.entries(SET_LEVELS).flatMap(([lv, ids]) => ids.split(' ').map(id => [id, lv])));
export function setLevel(lang, id) {
  const own = lang.SET_INFO?.[id]?.level;
  if (own) return own;
  if (SET_LEVEL[id]) return SET_LEVEL[id];
  if (/^adv/.test(id)) return 'B2';
  if (/^(song|tale|tales|myths|fables|riddles|stories|athos|turnala|wisdom)/.test(id)) return 'B1';
  return /3$/.test(id) ? 'B1' : 'A2';
}

// Материалы языка, разложенные по тропам: { A1: { sets, texts, lessons }, ... }
export function trackContent(lang) {
  const out = Object.fromEntries(TRACKS.map(t => [t.id, { sets: [], texts: [], lessons: [] }]));
  const setIds = Object.keys(lang.SET_INFO || lang.SETS).filter(id => lang.SETS[id]?.length);
  for (const id of setIds) out[trackOf(setLevel(lang, id)) || 'A2'].sets.push(id);
  for (const t of lang.TEXTS || []) out[trackOf(t.level) || 'A2'].texts.push(t);
  const courseLevel = Object.fromEntries((lang.COURSES || []).map(c => [c.id, c.level]));
  for (const l of lang.ALL_LESSONS || []) out[trackOf(l.level || courseLevel[l.course]) || 'A2'].lessons.push(l);
  return out;
}
// Уровень урока грамматики: свой (если урок проще или сложнее курса), иначе — уровень курса
export const lessonLevel = (l, course) => l.level || course?.level;
// Курсы грамматики для страницы «Грамматика» с фильтром по тропе lv ('all' или id тропы).
// Курсы — от простого к сложному (A0 → C1), внутри уровня — в исходном порядке.
// Без фильтра пройденные целиком курсы уходят в конец. С фильтром в курсе остаются только уроки этой тропы.
export function grammarByLevel(courses, grammar = {}, lv = 'all') {
  const rank = c => ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(String(c.level).slice(0, 2));
  const out = courses.map((c, i) => ({ course: c, i, lessons: c.lessons.filter(l => lv === 'all' || trackOf(lessonLevel(l, c)) === lv) }))
    .filter(x => x.lessons.length);
  const done = x => lv === 'all' && x.lessons.every(l => grammar[l.id]?.passed) ? 1 : 0;
  return out.sort((a, b) => done(a) - done(b) || rank(a.course) - rank(b.course) || a.i - b.i);
}
// Тропы, в которых есть хоть один шаг
export function availableTracks(lang) {
  const c = trackContent(lang);
  return TRACKS.filter(t => c[t.id].sets.length || c[t.id].texts.length || c[t.id].lessons.length).map(t => t.id);
}
// Тропа ученика: выбранная вручную (если выбрана позже теста), иначе по уровню из теста.
// Если на его уровне материалов нет — ближайшая ниже, затем выше; без уровня — первая.
export function pickTrack(lang, level, chosen) {
  const av = availableTracks(lang);
  if (chosen?.track && av.includes(chosen.track) && (!level?.at || chosen.at >= level.at)) return chosen.track;
  const want = trackOf(level?.level);
  if (!want) return av[0] || null;
  const i = TRACKS.findIndex(t => t.id === want);
  for (let d = 0; d < TRACKS.length; d++) for (const k of [i - d, i + d]) if (av.includes(TRACKS[k]?.id)) return TRACKS[k].id;
  return null;
}

const drillsDone = w => practicedKinds(w).length;
export const isTrailPracticed = w => !!w && !w.known && (!!(w.trailPracticed || w.learnedAt || w.srs || w.masteryCheck) || drillsDone(w) >= TRAIL_DRILLS);

export function wordStepProgress(keys, words, lower, knownWord = () => false) {
  const unique = new Set(Array.from(keys, lower));
  let practiced = 0, known = 0, have = 0;
  const size = unique.size;
  const need = Math.ceil(size * DONE_SHARE);
  for (const key of unique) {
    const w = words[key];
    const marked = w?.known || knownWord(key);
    if (!w && !marked) continue;
    have++;
    if (marked) known++;
    else if (isTrailPracticed(w)) practiced++;
  }
  const credited = practiced + known;
  const remaining = Math.max(0, need - credited);
  return {
    size, have, need, credited, remaining,
    progress: need ? Math.min(1, credited / need) : 0,
    done: remaining === 0, skipped: remaining === 0 && practiced < need
  };
}

// Сначала слова, которым осталось одно упражнение, затем остальные — по одному вопросу каждого вида.
export function trailPracticeSteps(words, remaining) {
  if (!remaining) return [];
  const pending = words.filter(w => !w.known && w.t && !isTrailPracticed(w)).map(word => ({
    word,
    missing: practiceQuestions(word, 'trail').slice(0, TRAIL_DRILLS - drillsDone(word))
  })).filter(p => p.missing.length).sort((a, b) => a.missing.length - b.missing.length).slice(0, remaining);
  return ['wt', 'recall'].flatMap(q => pending.filter(p => p.missing.includes(q)).map(({ word }) => ({ word, q })));
}

export function chunkKey(setId, part) { return `${setId}.${part}`; }
export function trailStepKey(langId, stepId) { return `${langId}|${stepId}`; }
export function chunkWords(lang, key) {
  const dot = key.lastIndexOf('.');
  const set = lang.SETS[key.slice(0, dot)], part = Number(key.slice(dot + 1));
  return set ? set.slice(part * CHUNK, (part + 1) * CHUNK) : [];
}

// data: words, readTexts, grammar текущего языка и сохранённые trailDone; opened: { [chestId]: время открытия }
// track: id тропы уровня (TRACKS) — тогда в тропу попадают только материалы этого уровня
export function buildTrail(lang, data, opened = {}, track = null, { legacy = false, previous = false } = {}) {
  const words = data.words || {}, read = data.readTexts || {}, grammar = data.grammar || {};
  const knownWord = knownWordMatcher(lang, Object.values(words));
  const part = track ? trackContent(lang)[track] : null;
  const texts = [...(part ? part.texts : lang.TEXTS || [])], lessons = [...(part ? part.lessons : lang.ALL_LESSONS || [])];
  const chapters = [];
  // brk — после этого шага стоял сундук в старой раскладке (через каждые LEGACY_EVERY шагов)
  const textNode = t => ({ type: 'text', id: `t:${t.id}`, ref: t.id, title: t.title, level: t.level, progress: read[t.id] ? 1 : 0, done: !!read[t.id] });
  const lessonNode = l => ({ type: 'lesson', id: `l:${l.id}`, ref: l.id, title: l.title, progress: grammar[l.id]?.passed ? 1 : grammar[l.id] ? 0.5 : 0, done: !!grammar[l.id]?.passed });

  // Стартовая глава: уроки и тексты с отметкой start (например, буквы алфавита) идут первыми, до любых слов.
  // В старой раскладке её нет — иначе сдвинулись бы номера старых сундуков, которые переносит migrateChests.
  if (!legacy) {
    // start: 'intro' — вводный урок (весь алфавит сразу) идёт самым первым
    const first = x => x.start === 'intro' ? 0 : 1;
    const start = [...lessons.filter(l => l.start).map(l => [l, lessonNode(l)]), ...texts.filter(t => t.start).map(t => [t, textNode(t)])]
      .sort((a, b) => first(a[0]) - first(b[0])).map(([, node]) => node);
    if (start.length) {
      chapters.push({ key: '@start', n: 1, title: lang.START_TITLE || 'С чего начать', nodes: start });
      for (const list of [lessons, texts]) for (let i = list.length - 1; i >= 0; i--) if (list[i].start) list.splice(i, 1);
    }
  }
  const setIds = part ? part.sets : Object.keys(lang.SET_INFO || lang.SETS).filter(id => lang.SETS[id]?.length);
  for (const setId of setIds) {
    const title = lang.SET_INFO?.[setId]?.title || setId;
    const nodes = [];
    const list = lang.SETS[setId], parts = Math.ceil(list.length / CHUNK);
    for (let p = 0; p < parts; p++) {
      const ws = list.slice(p * CHUNK, (p + 1) * CHUNK);
      nodes.push({
        type: 'words', id: `w:${chunkKey(setId, p)}`, key: chunkKey(setId, p), set: setId,
        title: parts > 1 ? `${title} · ${p + 1}` : title,
        ...wordStepProgress(ws, words, lang.lower, knownWord),
        brk: (p + 1) % LEGACY_EVERY === 0 && p + 1 < parts
      });
    }
    const t = texts.shift();
    if (t) nodes.push(textNode(t));
    const l = lessons.shift();
    if (l) nodes.push(lessonNode(l));
    chapters.push({ key: setId, n: chapters.length + 1, title, nodes });
  }
  // оставшиеся тексты и уроки — последняя глава «Дальние тропы»
  if (texts.length || lessons.length) {
    const nodes = [];
    let since = 0;
    while (texts.length || lessons.length) {
      const t = texts.shift();
      if (t) { nodes.push(textNode(t)); since++; }
      const l = lessons.shift();
      if (l) { nodes.push(lessonNode(l)); since++; }
      if (since >= LEGACY_EVERY) { nodes.at(-1).brk = true; since = 0; }
    }
    nodes.at(-1).brk = false;
    chapters.push({ key: 'far', n: chapters.length + 1, title: chapters.length ? 'Дальние тропы' : 'Тексты и уроки', nodes });
  }

  // Сохранённые шаги участвуют в проверке наград наравне с только что пройденными.
  for (const ch of chapters) {
    for (const node of ch.nodes) {
      const saved = data.trailDone?.[trailStepKey(lang.id, node.id)];
      if (!saved) continue;
      if (node.type === 'words') {
        // Старая отметка 1 не различала тренировку и «Уже знаю». Для награды ищем подтверждение в словаре.
        node.skipped = saved !== TRAIL_STEP_EARNED && (!node.done || node.skipped);
        node.remaining = 0;
      }
      node.done = true;
      node.progress = 1;
    }
  }
  const nodes = chapters.flatMap(c => c.nodes);
  const chests = placeChests(chapters, nodes, lang.id, track, opened, { legacy, previous });
  for (const ch of chapters) {
    ch.items = ch.nodes.flatMap(node => {
      delete node.brk;
      const chest = chests.get(node.id);
      return chest ? [node, chest] : [node];
    });
    delete ch.nodes;
  }

  // текущий шаг — первый непройденный. Кто уже шёл по тропе до появления стартовой главы, того не возвращаем к буквам:
  // если дальше по тропе есть пройденные шаги, текущий ищем после стартовой главы.
  const later = chapters.filter(c => c.key !== '@start').flatMap(c => c.items.filter(i => i.type !== 'chest'));
  const current = (later.some(n => n.done) ? later : nodes).find(n => !n.done) || null;
  if (current) current.current = true;
  const orderedChests = chapters.flatMap(c => c.items.filter(i => i.type === 'chest'));
  return {
    track, chapters, current,
    total: nodes.length, done: nodes.filter(n => n.done).length,
    chests: orderedChests.length, chestsOpened: orderedChests.filter(c => c.opened).length,
    chestsReady: orderedChests.filter(c => c.ready && !c.opened).length,
    // ближайший ещё запертый сундук — для шкалы «до сундука»
    nextChest: orderedChests.find(c => !c.ready && !c.opened) || null
  };
}

function placeChests(chapters, nodes, lang, track, opened, { legacy, previous }) {
  const placed = new Map(), route = `${lang}:${track || 'all'}`;
  const add = (group, id, n) => {
    const after = group.at(-1).id, gold = (n + 1) % GOLD_EVERY === 0;
    const need = group.filter(step => !step.done).length;
    const earned = group.some(step => step.done && !step.skipped);
    placed.set(after, {
      type: 'chest', id, n, gold, ready: need === 0, xp: earned ? CHEST_XP * (gold ? 2 : 1) : 0, gift: earned,
      opened: !!opened[id], steps: group.length, need, after
    });
  };
  if (legacy) {
    chapters.flatMap(ch => legacyGroups(ch.nodes)).forEach((group, n) => add(group, track ? `${route}:${n}` : `${lang}:${n}`, n));
    return placed;
  }

  const paid = new Set(), oldPrefix = `c:${route}:`;
  if (previous || Object.keys(opened).some(id => id.startsWith(oldPrefix))) {
    chapters.flatMap(ch => evenGroups(ch.nodes, PREVIOUS_CHEST_EVERY)).forEach((group, n) => {
      const id = oldPrefix + group.at(-1).id;
      if (previous || opened[id]) add(group, id, n);
      if (opened[id]) for (const step of group) paid.add(step.id);
    });
  }
  if (previous) return placed;

  // Границы открытого участка сохраняются в id, даже если на тропе появятся дополнительные шаги.
  const remaining = nodes.filter(step => !paid.has(step.id));
  const position = new Map(remaining.map((step, index) => [step.id, index]));
  const prefix = `c2:${route}:`, modern = [];
  for (const id of Object.keys(opened)) {
    if (!opened[id] || !id.startsWith(prefix)) continue;
    const [first, last] = id.slice(prefix.length).split('~');
    const from = position.get(first), to = position.get(last);
    if (from === undefined || to === undefined || from > to) continue;
    const group = remaining.slice(from, to + 1);
    for (const step of group) paid.add(step.id);
    modern.push({ id, group });
  }
  for (const group of evenGroups(remaining.filter(step => !paid.has(step.id)), CHEST_EVERY)) {
    modern.push({ id: `${prefix}${group[0].id}~${group.at(-1).id}`, group });
  }
  modern.sort((a, b) => position.get(a.group.at(-1).id) - position.get(b.group.at(-1).id));
  modern.forEach(({ group, id }, n) => add(group, id, n));
  return placed;
}

// Делит шаги на ровные группы примерно по every шагов.
export function evenGroups(nodes, every) {
  const k = Math.ceil(nodes.length / every), out = [];
  for (let i = 0, at = 0; i < k; i++) {
    const size = Math.floor(nodes.length / k) + (i < nodes.length % k ? 1 : 0);
    out.push(nodes.slice(at, at + size)); at += size;
  }
  return out;
}
function legacyGroups(nodes) {
  const out = [[]];
  for (const n of nodes) { out.at(-1).push(n); if (n.brk) out.push([]); }
  return out.filter(g => g.length);
}

// Переносит открытые сундуки со старых id по номеру (<язык>:<n> и <язык>:<тропа>:<n>) на новые id.
// Старый сундук засчитывается в предыдущей раскладке, чтобы сохранить его место и покрытые им шаги.
// Возвращает новый объект opened или null, если переносить нечего.
export function migrateChests(lang, opened = {}) {
  const re = new RegExp(`^${lang.id.replace(/[^\w-]/g, '\\$&')}:(?:([A-Z]\\d):)?(\\d+)$`);
  const old = Object.keys(opened).filter(k => re.test(k));
  if (!old.length) return null;
  const out = { ...opened }, cache = {};
  const trails = track => (cache[track ?? ''] ||= {
    legacy: buildTrail(lang, {}, {}, track, { legacy: true }),
    fresh: buildTrail(lang, {}, {}, track, { previous: true })
  });
  for (const k of old) {
    const track = k.match(re)[1] || null;
    const { legacy, fresh } = trails(track);
    const was = legacy.chapters.flatMap(c => c.items).find(i => i.id === k);
    delete out[k];
    if (!was) continue;
    // новый сундук, который закрывает тот же шаг
    let seen = false;
    for (const it of fresh.chapters.flatMap(c => c.items)) {
      if (it.id === was.after) seen = true;
      if (seen && it.type === 'chest') { out[it.id] ||= opened[k]; break; }
    }
  }
  return out;
}

// Пора на следующий уровень? Ученик знает (выучил или отметил «Уже знаю») почти все слова своей тропы.
// Возвращает { track, next, level, known, total, share } или null.
export const LEVEL_UP_SHARE = 0.9;
export function levelUp(lang, words, placed, chosen) {
  const track = pickTrack(lang, placed, chosen);
  const av = availableTracks(lang), next = av[av.indexOf(track) + 1];
  if (!track || !next) return null;
  const list = [...new Set(trackContent(lang)[track].sets.flatMap(id => lang.SETS[id]))];
  if (!list.length) return null;
  const known = list.filter(w => words?.[w]?.srs || words?.[w]?.known).length;
  const share = known / list.length;
  if (share < LEVEL_UP_SHARE) return null;
  return { track, next, level: TRACKS.find(t => t.id === next).cover[0], known, total: list.length, share };
}
