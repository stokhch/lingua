// Сказочная тропа: весь курс языка как дорожка из шагов с сундуками.
// Чистые функции без DOM — их проверяют тесты.
//  • Главы — тематические наборы слов в порядке SET_INFO.
//  • Шаг «слова» — порция из CHUNK слов набора. Пройден, когда изучено 80% порции.
//  • После слов главы — текст для чтения и урок грамматики (по порядку), пока они не кончатся.
//  • Сундук — в конце каждой главы и через каждые CHEST_EVERY шагов длинной главы.
//    Открывается, когда пройдены все шаги после предыдущего сундука, и даёт яблоки для Кирпи (XP).
//  • Шаг слов, пройденный только благодаря отметке «Уже знаю» (known), считается пропущенным (skipped):
//    сундук, перед которым все шаги пропущены, открывается пустым — без XP.
//  • Тропа по уровню (track): у каждого уровня своя тропа — наборы, тексты и уроки только этого уровня.
//    A0 и A1 идут одной тропой «A0–A1», B2 и C1 — тропой «B2–C1». Без track строится общая тропа на весь курс.
export const CHUNK = 12;
export const CHEST_EVERY = 6;
export const CHEST_XP = 15;
const DONE_SHARE = 0.8;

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

const wordScore = w => !w ? 0 : w.srs || w.known ? 1 : Object.keys(w.trained || {}).length ? 0.5 : 0.25;

export function chunkKey(setId, part) { return `${setId}.${part}`; }
export function chunkWords(lang, key) {
  const dot = key.lastIndexOf('.');
  const set = lang.SETS[key.slice(0, dot)], part = Number(key.slice(dot + 1));
  return set ? set.slice(part * CHUNK, (part + 1) * CHUNK) : [];
}

// data: { words, readTexts, grammar } текущего языка; opened: { [chestId]: время открытия }
// track: id тропы уровня (TRACKS) — тогда в тропу попадают только материалы этого уровня
export function buildTrail(lang, data, opened = {}, track = null) {
  const words = data.words || {}, read = data.readTexts || {}, grammar = data.grammar || {};
  const part = track ? trackContent(lang)[track] : null;
  const texts = [...(part ? part.texts : lang.TEXTS || [])], lessons = [...(part ? part.lessons : lang.ALL_LESSONS || [])];
  const chapters = [];
  let since = []; // шаги после последнего сундука
  let chestN = 0;

  const chest = (chapter) => {
    const id = track ? `${lang.id}:${track}:${chestN++}` : `${lang.id}:${chestN++}`;
    const ready = since.every(n => n.done);
    const xp = since.some(n => n.done && !n.skipped) ? CHEST_XP : 0;
    chapter.items.push({ type: 'chest', id, ready, xp, opened: !!opened[id], need: since.filter(n => !n.done).length });
    since = [];
  };
  const add = (chapter, node) => { chapter.items.push(node); since.push(node); };

  const setIds = part ? part.sets : Object.keys(lang.SET_INFO || lang.SETS).filter(id => lang.SETS[id]?.length);
  for (const [ci, setId] of setIds.entries()) {
    const title = lang.SET_INFO?.[setId]?.title || setId;
    const chapter = { key: setId, n: ci + 1, title, items: [] };
    const list = lang.SETS[setId], parts = Math.ceil(list.length / CHUNK);
    for (let p = 0; p < parts; p++) {
      const ws = list.slice(p * CHUNK, (p + 1) * CHUNK);
      const learned = ws.filter(w => words[w]?.srs || words[w]?.known).length, have = ws.filter(w => words[w]).length;
      const studied = ws.filter(w => words[w]?.srs && !words[w].known).length, need = Math.ceil(ws.length * DONE_SHARE);
      const progress = ws.reduce((a, w) => a + wordScore(words[w]), 0) / ws.length;
      add(chapter, {
        type: 'words', id: `w:${chunkKey(setId, p)}`, key: chunkKey(setId, p), set: setId,
        title: parts > 1 ? `${title} · ${p + 1}` : title, size: ws.length, learned, have,
        progress, done: learned >= need, skipped: learned >= need && studied < need
      });
      if ((p + 1) % CHEST_EVERY === 0 && p + 1 < parts) chest(chapter);
    }
    const t = texts.shift();
    if (t) add(chapter, { type: 'text', id: `t:${t.id}`, ref: t.id, title: t.title, level: t.level, progress: read[t.id] ? 1 : 0, done: !!read[t.id] });
    const l = lessons.shift();
    if (l) add(chapter, { type: 'lesson', id: `l:${l.id}`, ref: l.id, title: l.title, progress: grammar[l.id]?.passed ? 1 : grammar[l.id] ? 0.5 : 0, done: !!grammar[l.id]?.passed });
    chest(chapter);
    chapters.push(chapter);
  }
  // оставшиеся тексты и уроки — последняя глава «Дальние тропы»
  if (texts.length || lessons.length) {
    const chapter = { key: 'far', n: chapters.length + 1, title: chapters.length ? 'Дальние тропы' : 'Тексты и уроки', items: [] };
    while (texts.length || lessons.length) {
      const t = texts.shift();
      if (t) add(chapter, { type: 'text', id: `t:${t.id}`, ref: t.id, title: t.title, level: t.level, progress: read[t.id] ? 1 : 0, done: !!read[t.id] });
      const l = lessons.shift();
      if (l) add(chapter, { type: 'lesson', id: `l:${l.id}`, ref: l.id, title: l.title, progress: grammar[l.id]?.passed ? 1 : grammar[l.id] ? 0.5 : 0, done: !!grammar[l.id]?.passed });
      if (since.length >= CHEST_EVERY) chest(chapter);
    }
    if (since.length) chest(chapter);
    chapters.push(chapter);
  }

  // текущий шаг — первый непройденный
  const nodes = chapters.flatMap(c => c.items.filter(i => i.type !== 'chest'));
  const current = nodes.find(n => !n.done) || null;
  if (current) current.current = true;
  const chests = chapters.flatMap(c => c.items.filter(i => i.type === 'chest'));
  return {
    track, chapters, current,
    total: nodes.length, done: nodes.filter(n => n.done).length,
    chests: chests.length, chestsOpened: chests.filter(c => c.opened).length,
    chestsReady: chests.filter(c => c.ready && !c.opened).length
  };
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
