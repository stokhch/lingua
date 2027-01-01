// Игровая логика: личный словарь, статусы слов, опыт (XP), уровни, ударный режим (стрик), достижения.
import { store } from './store.js';
import { review, isDue, daysLabel } from './srs.js';
import { dueLearnedWords, learnedReviewCard, nextLearnedReview, rememberedLong } from './learned-word-review.js';
import { shuffle, toast } from './ui.js';
import { isRareBadge } from './kudos.js';
import { badgeArt } from './badge-art.js';
import { lower, L } from './lang.js';
import { cleanWordTranslation } from './word-translation.js';
import { isRetiredMedicalEntry } from './data/krc/retired-medical.js';
import { TRAININGS, wordStatus, wordCounts, phraseMastered, asKnown, unKnown, dayKey, emptyDay, pruneDays, badgeTime } from './stats.js';
import { chunkWords } from './trail.js';
import { DAILY_SHOWS, recordShow, showsToday } from './daily-shows.js';
import { activeWordBatch, canPracticeWord, completedPracticeModes, countPracticeAnswer, knownWordMatcher, MODES_TO_MASTER, needsWritingPractice, resetPractice, TRAINING_WORD_TARGET, wordReviewAt } from './word-practice.js';
import { textMastered } from './text-known.js';
import { bump } from './dayplan.js';
import { fanfare, kirpiSay } from './sfx.js';
import { levelOf } from './feed-events.js';
import { celebrate, trainingPraise } from './fx.js';
import { giftOffer } from './gifts.js';
import { APPLE_PRICE } from './pim.js';

export { TRAININGS, wordStatus, badgeTime };
const S = () => store.state;

export const today = dayKey;
const yesterday = () => today(new Date(Date.now() - 86400000));

// ---------- слова ----------
export const STATUS_LABEL = { new: 'Новое', learning: 'Изучается', learned: 'Изучено', due: 'Пора повторить', known: 'Знаю' };

export function getWord(w) {
  const entry = S().words[lower(w)];
  return isRetiredMedicalEntry(S().lang, entry) ? undefined : entry;
}
export function hasWord(w) { return !!getWord(w); }

function newWord(w, t, ctx, src) {
  return { w, t, ctx: ctx.slice(0, 240), src, added: Date.now(), trained: {}, srs: null };
}

export function addWord(word, translation, ctx = '', src = '') {
  const key = lower(word.trim()), t = cleanWordTranslation(key, translation.trim());
  if (!key || !t || hasWord(key)) return false;
  const saved = S().words[key];
  if (saved) Object.assign(saved, { t, ctx: ctx.slice(0, 240), src });
  else S().words[key] = newWord(key, t, ctx, src);
  store.save();
  checkBadges();
  return true;
}

export function setWordsToAdd(words, dictionary) {
  const pending = new Map();
  const known = knownForTraining();
  for (const word of words) {
    const key = lower(word.trim());
    const saved = S().words[key];
    const translation = cleanWordTranslation(key, dictionary.get(word)?.trim());
    if (key && translation && !saved?.known && !known(key) && !saved?.t?.trim()) pending.set(key, translation);
  }
  return pending;
}

export function addSetWords(words, dictionary, source) {
  const pending = setWordsToAdd(words, dictionary);
  if (!pending.size) return 0;
  for (const [word, translation] of pending) {
    const saved = S().words[word];
    if (saved) saved.t = translation;
    else S().words[word] = newWord(word, translation, '', source);
  }
  store.save();
  checkBadges();
  return pending.size;
}
// Отметить слово как уже известное. Если слова нет в словаре, но есть перевод — сначала добавить.
// Возвращает true, если слово стало «изученным» (было новым или изучалось).
export function markKnown(word, translation = '', ctx = '', src = '') {
  const key = lower(String(word).trim());
  if (!hasWord(key) && !addWord(key, translation, ctx, src)) return false;
  const w = S().words[key];
  if (w.known) return false;
  S().words[key] = asKnown(w);
  store.save();
  return true;
}
// Снять отметку «знаю»: слово возвращается в тренировки с прежним прогрессом.
export function unmarkKnown(word) {
  const key = lower(String(word).trim()), w = S().words[key];
  if (!w?.known) return false;
  S().words[key] = unKnown(w);
  store.save();
  return true;
}
// Фразы текущего языка без тех, где все слова уже выучены
export function freshPhrases(list = L().PHRASES) {
  const known = knownForTraining(), lang = L(), now = Date.now();
  return list.filter(p => !known(p.en) && !phraseMastered(p.en, lang, S().words, now, known));
}
// Тексты текущего языка без тех, где ученик заведомо знает все слова (свои материалы ученика не прячем)
export const knowsWholeText = t => !t.own && textMastered(t.body, L(), S().words);
export const freshTexts = (list = L().TEXTS) => list.filter(t => !knowsWholeText(t));
export const isKnown = word => !!getWord(String(word).trim())?.known;
export function removeWord(word) { delete S().words[word]; store.save(); }
export function updateWord(word, patch) {
  if (typeof patch.t === 'string') patch = { ...patch, t: cleanWordTranslation(word, patch.t) };
  Object.assign(S().words[word], patch);
  store.save();
}
export const allWords = () => Object.values(S().words).filter(entry => !isRetiredMedicalEntry(S().lang, entry));
export const knownForTraining = () => knownWordMatcher(L(), allWords());

// Фокус тренировок: все слова словаря или только один набор (встроенный «set:id» или свой «my:id»).
export function focusInfo() {
  const s = S(), f = s.focus?.[s.lang || 'en'];
  if (!f) return null;
  const [kind, id] = [f.slice(0, f.indexOf(':')), f.slice(f.indexOf(':') + 1)];
  if (kind === 'set' && L().SETS[id]) return { id: f, title: L().SET_INFO[id]?.title || id, keys: new Set(L().SETS[id].map(lower)) };
  if (kind === 'my' && s.mySets?.[id]) return { id: f, title: s.mySets[id].title, keys: new Set(s.mySets[id].words.map(lower)) };
  if (kind === 'trail') { const ws = chunkWords(L(), id); const set = id.slice(0, id.lastIndexOf('.')); if (ws.length) return { id: f, title: `${L().SET_INFO[set]?.title || set} · шаг тропы`, keys: new Set(ws.map(lower)) }; }
  return null;
}
export function setFocus(f) {
  const s = S(); s.focus = { ...(s.focus || {}), [s.lang || 'en']: f || null }; store.save();
}
// Слова для тренировок и повторений: без отмеченных «знаю»
export function studyWords() {
  const words = allWords(), known = knownWordMatcher(L(), words);
  return words.filter(w => !w.known && w.t && !known(w.w));
}
// Встроенный словарь без слов, отмеченных «Знаю», — запас для спринта, водопада, кроссворда и вариантов ответа
export function dictPairs() {
  const known = knownForTraining();
  return [...L().DICT].filter(([w]) => !S().words[w]?.known && !known(w));
}
export function focusedStudyWords() {
  const focus = focusInfo();
  return studyWords().filter(word => !focus || focus.keys.has(word.w));
}

export function trainWords() {
  const words = focusedStudyWords();
  return [...activeWordBatch(words), ...words.filter(word => word.srs)];
}

// Если в выбранном наборе или шаге тропы осталось меньше десяти слов, добираем остальными словами словаря.
export function practiceBatch(eligible) {
  const batch = activeWordBatch(focusedStudyWords(), eligible), focus = focusInfo();
  const missing = TRAINING_WORD_TARGET - batch.length;
  if (!focus || missing <= 0) return batch;
  const others = studyWords().filter(word => !focus.keys.has(word.w));
  return [...batch, ...activeWordBatch(others, eligible).slice(0, missing)];
}
// Слово, которое ученик сам добавил в словарь, должно попасть в тренировки, даже если выбран другой набор.
export function includeInFocus(word) {
  const focus = focusInfo();
  if (!focus || focus.keys.has(lower(word.trim()))) return false;
  setFocus(null);
  return true;
}

export function wordsFor(training, question = training, eligible = () => true) {
  return modeBatch(training, w => canPracticeWord(w, training, question) && eligible(w))
    .sort((a, b) => shows(training, a) - shows(training, b) || Number(!!a.trained?.[question]) - Number(!!b.trained?.[question]));
}

// ---------- не больше двух показов слова за день в одной тренировке ----------
const shows = (training, word) => showsToday(S(), S().lang || 'en', training, word.w, today());
export const canShow = (training, word) => shows(training, word) < DAILY_SHOWS;
export const showsLeft = (training, word) => DAILY_SHOWS - shows(training, word);
// Отдельно не сохраняем: показ уйдёт на сервер вместе с ответом.
export const countShow = (training, word) => recordShow(S(), S().lang || 'en', training, word.w, today());
// Слова для тренировки: сначала те, которых сегодня в ней ещё не было.
export const modeBatch = (training, eligible) => practiceBatch(word => canShow(training, word) && eligible(word))
  .sort((a, b) => shows(training, a) - shows(training, b));
export const restingWords = training => studyWords().filter(word => !word.srs && !canShow(training, word)).length;

// Если новых для тренировки слов меньше десяти, добираем уже пройденными в ней словами словаря — на повторение, без зачётов.
export function repeatWords(training, fresh, eligible = () => true) {
  const missing = TRAINING_WORD_TARGET - fresh.length, repeats = [];
  if (missing <= 0) return repeats;
  const taken = new Set(fresh.map(word => word.w)), focus = focusInfo();
  const inFocus = word => !focus || focus.keys.has(word.w), words = shuffle(studyWords()).sort((a, b) => shows(training, a) - shows(training, b));
  for (const word of [...words.filter(inFocus), ...words.filter(word => !inFocus(word))]) {
    if (word.srs || taken.has(word.w) || !canShow(training, word) || !eligible(word)) continue;
    repeats.push(word);
    if (repeats.length === missing) break;
  }
  return repeats;
}
export const wordKeys = words => new Set(words.map(word => word.w));

export function dueWords(now = Date.now()) {
  const scheduled = focusedStudyWords().filter(w => wordReviewAt(w) <= now).sort((a, b) => wordReviewAt(a) - wordReviewAt(b));
  const focus = focusInfo();
  const learned = dueLearnedWords(allWords(), now, word => word.t && (!focus || focus.keys.has(word.w)));
  return [...scheduled, ...learned];
}

// Ошибка в упражнении возвращает изученное слово в очередь повторения на сегодня.
export function bringReviewForward(word, now = Date.now()) {
  const w = S().words[word];
  if (!w?.srs || w.known || isDue(w.srs, now) || knownForTraining()(word)) return;
  w.srs = { ...w.srs, due: now };
  store.save();
}

// Слова, выученные в текущей тренировке: о них говорим на итоговом экране.
let learnedInRound = [], creditedInRound = new Set();
export const startLearnedRound = () => { learnedInRound = []; creditedInRound = new Set(); };
export const learnedThisRound = () => learnedInRound;
// Слова с зачётом в этой тренировке, которым до «Изучено» остался один. writing — не хватает «Напиши слово»
export function almostLearnedThisRound() {
  const almost = [...creditedInRound].map(getWord)
    .filter(word => word && !word.known && !word.srs && completedPracticeModes(word) === MODES_TO_MASTER - 1);
  const names = writing => almost.filter(word => needsWritingPractice(word) === writing).map(word => word.w);
  return { writing: names(true), other: names(false) };
}

export function markTrained(word, training, question = training, now = Date.now()) {
  const entry = getWord(word);
  if (!entry || knownForTraining()(word) || !countPracticeAnswer(entry, training, question, now)) return false;
  creditedInRound.add(entry.w);
  if (entry.knownByTraining) {
    learnedInRound.push(entry.w);
    toast(`«${entry.w}» — изучено!`, 'learned');
    checkBadges();
  }
  store.save();
  return true;
}

export function gradeCard(word, grade, now = Date.now()) {
  const w = getWord(word);
  if (w?.knownByTraining) {
    if (!dueWords(now).includes(w)) return false;
    const next = nextLearnedReview(w, grade, now), wasLong = rememberedLong(w);
    day().r++;
    if (next) {
      w.learnedReview = next;
      if (!wasLong && rememberedLong(w)) toast(`«${w.w}» — запомнено надолго!`, 'learned');
    } else S().words[lower(word)] = { ...unKnown(w, now), trailPracticed: true }; // шаг Тропы остаётся пройденным
    store.save();
    return true;
  }
  if (!w?.srs || w.known || knownForTraining()(word)) return false;
  day().r++;
  w.srs = review(w.srs, grade, now);
  store.save();
  return true;
}

export function resetTrainingProgress(word, now = Date.now()) {
  const entry = getWord(word);
  if (!entry || knownForTraining()(word) || !resetPractice(entry, now)) return;
  store.save();
}

// Подпись к выученному слову в словаре: когда следующее повторение
export function reviewNote(word, now = Date.now()) {
  const card = learnedReviewCard(word);
  if (!card) return '';
  const days = Math.round((new Date(card.due).setHours(12) - new Date(now).setHours(12, 0, 0, 0)) / 86400000);
  const when = days <= 0 ? 'пора повторить' : days === 1 ? 'повтор завтра' : `повтор через ${daysLabel(days)}`;
  return `${rememberedLong(word) ? 'Запомнено надолго' : STATUS_LABEL.learned} · ${when}`;
}

export function counts() {
  const { marked, ...c } = wordCounts(allWords());
  return { ...c, known: marked };
}

// ---------- опыт и уровни ----------
export const TRAINING_ANSWER_XP = 1;

export function levelInfo(xp = S().xp) {
  const { level, start, need } = levelOf(xp);
  return { level, start, need, into: xp - start, pct: Math.round(((xp - start) / need) * 100) };
}
export const todayXp = () => S().xpLog[today()] || 0;
export function currentStreak() {
  const s = S();
  return s.lastActive === today() || s.lastActive === yesterday() ? s.streak : 0;
}

// sound: 'done' (по умолчанию, когда есть why), 'chime' — маленький шаг, 'none' — без фанфар
export function addXp(n, why = '', sound = why ? 'done' : 'none') {
  if (n <= 0) return;
  const s = S(); const d = today();
  const before = todayXp();
  const lvl = levelInfo().level;
  if (s.lastActive !== d) {
    s.streak = s.lastActive === yesterday() ? s.streak + 1 : 1;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.lastActive = d;
  }
  s.xp += n;
  s.xpLog[d] = before + n;
  const x = day().x, lang = s.lang || 'en';
  x[lang] = (x[lang] || 0) + n;
  if (why) toast(`+${n} XP · ${why}`, 'xp');
  const goal = before < s.goal && s.xpLog[d] >= s.goal, up = levelInfo().level > lvl;
  if (goal) { toast('Дневная цель выполнена — Кирпи сыт и доволен!', 'goal'); celebrate({ tier: 'big', text: 'Цель дня выполнена!', sub: 'Кирпи сыт и доволен' }); }
  if (up) { toast(`Новый уровень: ${levelInfo().level}!`, 'level'); celebrate({ tier: 'big', text: `Уровень ${levelInfo().level}!`, sub: 'Новый уровень' }); }
  fanfare(goal || up ? 'big' : sound);
  store.save();
  checkBadges();
}

// Запись дневника за сегодня (для страницы «Прогресс»)
export function day() {
  const s = S(), d = today();
  s.days ||= {};
  if (!s.days[d]) { s.days[d] = emptyDay(); pruneDays(s.days); }
  return s.days[d];
}

export function recordAnswer(ok) {
  const st = S().stats; st.answers++; if (ok) st.correct++;
  const d = day(); d.a++; if (ok) d.c++;
}
// Учёт завершённой тренировки: всего, по видам и за день
export function countTraining(kind, hasCorrect) {
  const st = S().stats; st.trainings++;
  if (kind) { st.byType ||= {}; st.byType[kind] = (st.byType[kind] || 0) + 1; }
  day().t++;
  if (hasCorrect) planTick(String(kind || '').startsWith('g-') ? 'grammar' : 'train');
  store.save();
}
// Счётчик для плана на день по текущему языку: train — тренировки, grammar — уроки и тренировки правил
export function planTick(kind) {
  const s = S(), lang = s.lang || 'en';
  s.plans = { ...(s.plans || {}), [lang]: bump(s.plans?.[lang], today(), kind) };
}
export function finishTraining(correct, total, kind, earnedAnswers = correct) {
  const st = S().stats;
  countTraining(kind, earnedAnswers > 0);
  const perfect = total >= 5 && correct === total;
  if (perfect) st.perfect++;
  const xp = Math.min(5, Math.max(0, earnedAnswers - 1)) + (perfect ? 5 : 0);
  if (xp) addXp(xp, 'тренировка завершена');
  if (perfect) fanfare('bravo'); // без единой ошибки — Кирпи хвалит: «Молодец!», «Огонь!»…
  else if (total >= 3) setTimeout(() => kirpiSay('done'), 900); // с ошибками — подбадривает после фанфар
  addCoins(perfect ? 3 : 1);
  const p = trainingPraise(correct, total);
  celebrate({ ...p, sub: `${xp ? `+${xp} XP · ` : ''}+${perfect ? 3 : 1} ${perfect ? 'монетки' : 'монетка'}`, xp });
  return xp;
}

// Монетки: копятся за шаги тропы, тренировки и сундуки, тратятся на подарки для Кирпи
export function addCoins(n) {
  if (!(n > 0)) return;
  const s = S(), before = giftOffer(s);
  s.coins = (s.coins || 0) + n;
  store.save();
  // монеток стало хватать на подарочек — Кирпи намекает (сама карточка с покупкой — на главной и на тропе)
  const g = !before && giftOffer(s);
  if (g) setTimeout(() => toast(`Накопилось ${s.coins} монеток! Купите Кирпи подарочек «${g.name}» на главной или на тропе`, 'xp'), 1200);
}
export function spendCoins(n) {
  const s = S();
  if ((s.coins || 0) < n) return false;
  s.coins -= n;
  store.save();
  return true;
}

// Яблоко из лавки за APPLE_PRICE монеток: только в миску Кирпи (сытость), опыт и рейтинг не меняются
export function buyApple() {
  if (!spendCoins(APPLE_PRICE)) return false;
  const s = S(), d = today(), keep = new Date(Date.now() - 60 * 86400000);
  s.applesBought = Object.fromEntries(Object.entries(s.applesBought || {}).filter(([k]) => k >= today(keep)));
  s.applesBought[d] = (s.applesBought[d] || 0) + 1;
  store.save();
  return true;
}

// ---------- достижения ----------
export const BADGES = [
  { id: 'first-word', title: 'Первое слово', desc: 'Добавьте слово в словарь', test: s => Object.keys(s.words).length >= 1 },
  { id: 'words-50', title: 'Коллекционер', desc: '50 слов в словаре', test: s => Object.keys(s.words).length >= 50 },
  { id: 'words-200', title: 'Ходячий словарь', desc: '200 слов в словаре', test: s => Object.keys(s.words).length >= 200 },
  { id: 'learned-10', title: 'Десятка', desc: 'Изучите 10 слов', test: s => Object.values(s.words).filter(w => w.srs || w.knownByTraining).length >= 10 },
  { id: 'streak-3', title: 'Разгон', desc: '3 дня подряд', test: s => s.bestStreak >= 3 },
  { id: 'streak-7', title: 'Неделя без пропусков', desc: '7 дней подряд', test: s => s.bestStreak >= 7 },
  { id: 'streak-30', title: 'Железная воля', desc: '30 дней подряд', test: s => s.bestStreak >= 30 },
  { id: 'perfect', title: 'Без ошибок', desc: 'Тренировка из 5+ слов без единой ошибки', test: s => s.stats.perfect >= 1 },
  { id: 'reader', title: 'Читатель', desc: 'Прочитайте первый текст', test: s => Object.keys(s.readTexts).length >= 1 },
  { id: 'bookworm', title: 'Книжный червь', desc: 'Прочитайте 5 текстов', test: s => Object.keys(s.readTexts).length >= 5 },
  { id: 'grammar', title: 'Грамотей', desc: 'Пройдите урок грамматики', test: s => Object.keys(s.grammar).length >= 1 },
  { id: 'xp-1000', title: 'Тысячник', desc: 'Наберите 1000 XP', test: s => s.xp >= 1000 }
];

export function checkBadges() {
  const s = S();
  for (const b of BADGES) {
    if (!s.badges[b.id] && b.test(s)) { s.badges[b.id] = Date.now(); isRareBadge(b.id) ? toast(`Редкое достижение: ${b.title}!`, 'badge rare', badgeArt(b.id)) : toast(`Достижение: ${b.title}`, 'badge', badgeArt(b.id)); store.save(); }
  }
}
