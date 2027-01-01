// Тренировки: выбор перевода или слова, написание слова, аудирование, конструктор слов и спринт.
// Повторение слов по расписанию (SRS) идёт в «Напиши слово».
// Урок-микс, пары, «Послушай и выбери», «Собери перевод» и «Скажи вслух» — в train-mix.js.
import { store } from '../store.js';
import { esc, $, $$, icon, shuffle, plural, mascot } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak, canSpeak } from '../speech.js';
import { daysLabel, intervalLabel } from '../srs.js';
import { learnedReviewCard, nextLearnedReview } from '../learned-word-review.js';
import { L, lower, lettersOnly, keysBar, translitHtml, dirAttr } from '../lang.js';
import { EXTRA, EXTRA_INFO, extraPlan, EXTRA_QUESTIONS, crosswordWords, trainingAnswerExamples, trainingFact, trainingGap, wordGame } from './train-extra.js';
import { focusBar, bindFocusBar } from './mysets.js';
import { learnedBlock, pleaBlock, resultBlock, say, showLearned } from '../pimfx.js';
import { grammarCardEntries } from './grammar-train.js';
import { krcGameCards } from '../krc-game.js';
import { blip, fanfare, kirpiSay } from '../sfx.js';
import { rightAnswer, floatText } from '../fx.js';
import { cheer } from '../cheer.js';
import { MIX_INFO, mixPlan, MIX_QUESTIONS } from './train-mix.js';
import { lookAlike, setIndex, markHard, decoyLetters } from '../look-alike.js';
import { SOUND_KINDS, isQuiet, quietMinutes, quietStep, stopQuiet } from '../quiet.js';
import { trailPracticeSteps, wordStepProgress } from '../trail.js';
import { checkRecall, hasTwin, recallGrade, spelling } from '../recall-check.js';
import { gapParts, letterHint } from '../ctx-pick.js';
import { translateSentence } from '../translate.js';
import { ACTIVE_WORD_LIMIT, canPracticeWord, MODES_TO_MASTER, remainingInMode, TRAINING_WORD_TARGET, writingRequiredIn } from '../word-practice.js';
import { withTrainingReplay } from './training-replay.js';
import { MAX_LETTERS, MIN_LETTERS } from '../brick-build.js';
import { phraseBuildComplete, recordPhraseAttempt, recordPhraseBuild } from '../phrase-builds.js';

const SESSION = TRAINING_WORD_TARGET;
const PHRASE_TRAININGS = ['phrase', 'dict', 'trans'];
const questionFor = kind => kind === 'tw' ? 'recall' : kind;
export const TRAIN_INFO = {
  mix: MIX_INFO.mix,
  bricks: { title: 'Кирпичики', desc: 'Собирайте слова из кубиков-слогов и стройте ёлочку, замок, ракету', ic: 'bricks' },
  wt: { title: 'Слово — перевод', desc: 'Выберите правильный перевод слова', ic: 'swap' },
  'tw-choice': { title: 'Перевод — слово', desc: 'Выберите правильное слово по переводу', ic: 'swap' },
  tw: { title: 'Напиши слово', desc: 'Вспомните и напишите слово по переводу. Здесь же повторяются изученные слова', ic: 'pen' },
  au: { title: 'Аудирование', desc: 'Прослушайте слово и напишите его', ic: 'ear' },
  co: { title: 'Конструктор слов', desc: 'Соберите слово из букв', ic: 'puzzle' },
  sprint: { title: 'Спринт', desc: '60 секунд: верно или неверно?', ic: 'bolt' },
  trail: { title: 'Слова шага', ic: 'cards' },
  ...EXTRA_INFO,
  ...MIX_INFO
};

// Своя тренировка карачаево-балкарского: views/krc-endings.js
export const KRC_ENDINGS_INFO = { title: 'Собери окончание', desc: 'Учкуланчыла, хурзукчула, джегетейчиле: жители аулов и люди разных дел', ic: 'puzzle' };
export const TOWER_INFO = { title: 'Башня слов', desc: 'Каждый день новая: верный ответ поднимает выше, ошибка сбрасывает вниз', ic: 'flag' };
const krcEndingsCard = lang => lang !== 'krc' ? '' : trainingCard('krc-ends', KRC_ENDINGS_INFO, '<em class="ready">12 заданий · в любое время</em>', '#train-endings');

const fitsKind = kind => word => {
  if (kind !== 'co' && kind !== 'bricks') return true;
  const { length } = lettersOnly(word.w);
  return kind === 'co' ? length <= 14 : length >= MIN_LETTERS && length <= MAX_LETTERS;
};
const wordPool = kind => G.wordsFor(kind, questionFor(kind), fitsKind(kind));

// План тренировки: список шагов { word, q }, где q — тип вопроса
function buildPlan(kind) {
  const extra = extraPlan(kind);
  if (extra !== undefined) return extra;
  const mixed = mixPlan(kind);
  if (mixed !== undefined) return mixed;
  const queue = () => wordPool(kind);
  const makeSteps = words => shuffle(words).map(word => ({ word, q: questionFor(kind) }));
  const words = queue(), repeats = G.repeatWords(kind, words, fitsKind(kind));
  // Сначала слова, которые пора повторить; если их мало — добавляем изучаемые.
  const review = kind === 'tw' ? G.dueWords().filter(word => G.canShow(kind, word)).slice(0, ACTIVE_WORD_LIMIT) : [];
  if (review.length) {
    const fresh = words.length + repeats.length >= SESSION ? words.slice(0, Math.max(0, SESSION - review.length)) : [];
    return { steps: [...shuffle(review).map(word => ({ word, q: 'review' })), ...makeSteps(fresh)], review: true };
  }
  return words.length + repeats.length
    ? { steps: makeSteps([...words.slice(0, SESSION), ...repeats]), queue, makeSteps, initialQueue: words, repeats: G.wordKeys(repeats) } : null;
}

function trainingWordHint() {
  const ready = G.studyWords().filter(word => !word.srs).length;
  if (ready >= TRAINING_WORD_TARGET) return '';
  if (!ready) return `Добавьте хотя бы ${TRAINING_WORD_TARGET} слов для тренировок.`;
  const missing = TRAINING_WORD_TARGET - ready;
  return `Доступно для тренировок ${ready} ${plural(ready, 'слово', 'слова', 'слов')}. Добавьте ещё ${missing}, чтобы набрать хотя бы ${TRAINING_WORD_TARGET}.`;
}

// В выбранном наборе мало слов: объясняем, откуда в тренировке остальные
function smallSetNote() {
  const focus = G.focusInfo();
  if (!focus) return '';
  const own = G.focusedStudyWords().filter(word => !word.srs).length;
  const all = G.studyWords().filter(word => !word.srs).length;
  if (own >= TRAINING_WORD_TARGET || all <= own) return '';
  return `<p class="note">Выбрано «${esc(focus.title)}», ${own ? `здесь осталось ${own} ${plural(own, 'слово', 'слова', 'слов')}` : 'здесь слов не осталось'}. До ${TRAINING_WORD_TARGET} добираем другими словами из вашего словаря.</p>`;
}

export function trainingCard(kind, info, label, href, paused = false) {
  const cls = `train-card ${kind}${paused ? ' paused' : ''}`;
  const heading = `${icon(info.ic)}<b>${info.title}</b>`;
  return href ? `<a class="${cls}" href="${href}">${heading}<span>${info.desc}</span>${label}</a>`
    : `<div class="${cls}" role="link" aria-disabled="true">${heading}${label}</div>`;
}

// Слова кончились только из-за дневного предела — открываем и с меньшим числом, чем обычно.
const CROSS_MIN = 4;
function trainingEntry(kind) {
  const entry = wordEntry(kind);
  if (entry.available || entry.count === undefined) return entry;
  const total = entry.count + G.restingWords(kind);
  if (total < TRAINING_WORD_TARGET) return { ...entry, count: total };
  return { ...entry, tired: true, available: entry.count >= (kind === 'cross' ? CROSS_MIN : 1) };
}

function wordEntry(kind) {
  if (kind === 'sprint' || kind === 'fall') {
    const game = wordGame(kind);
    return { game, count: game.src.length, repeated: game.repeats.size, available: game.src.length >= TRAINING_WORD_TARGET };
  }
  if (kind === 'cross') {
    const candidates = crosswordWords();
    return { candidates, count: candidates.length, repeated: candidates.filter(word => word.repeat).length, available: candidates.length >= TRAINING_WORD_TARGET };
  }
  const plan = buildPlan(kind);
  if (PHRASE_TRAININGS.includes(kind)) return { plan, available: !!plan?.steps.length };
  if (plan?.review) return { plan, count: plan.steps.length, available: true };
  const repeated = plan?.repeats?.size || 0;
  const count = (plan?.initialQueue?.length || 0) + repeated;
  return { plan, count, repeated, available: count >= TRAINING_WORD_TARGET };
}

const DONE_TODAY = 'На сегодня здесь всё';
const DONE_TODAY_HINT = 'Слова уже были в этой тренировке по два раза за день. Продолжим завтра, а пока выберите другую.';
const shortage = count => {
  const missing = TRAINING_WORD_TARGET - count;
  return `Добавьте ещё ${missing} ${plural(missing, 'подходящее слово', 'подходящих слова', 'подходящих слов')} или выберите другую тренировку.`;
};

export function renderTrainings(main) {
  const c = G.counts(), quiet = isQuiet();
  const wordHint = trainingWordHint();
  const hasWaitingWords = G.focusedStudyWords().filter(word => !word.srs).length > ACTIVE_WORD_LIMIT;
  const countFor = kind => Number(store.state.stats.byType?.[kind]) || 0;
  const cards = Object.entries(TRAIN_INFO).filter(([k]) => k !== 'trail').map(([k, t]) => {
    const { count, repeated, available, tired } = trainingEntry(k);
    if (!available) {
      const label = count === undefined
        ? '<em>На сегодня фраз больше нет</em><span>Выберите другую тренировку.</span>'
        : tired ? `<em>${DONE_TODAY}</em><span>${DONE_TODAY_HINT}</span>`
          : `<em>Доступно ${count} из ${TRAINING_WORD_TARGET} слов</em><span>${shortage(count)}</span>`;
      return [k, trainingCard(k, t, label, null)];
    }
    const paused = quiet && SOUND_KINDS.includes(k);
    const label = paused ? `<em>со звуком · пауза ${quietMinutes()} мин</em>`
      : count === undefined ? '<em>в любое время</em>'
        : `<em class="ready">${count} ${plural(count, 'слово', 'слова', 'слов')} готово${repeated ? `, из них на повторение ${repeated}` : ''}${tired ? ', остальные на сегодня пройдены' : ''}</em>`;
    return [k, trainingCard(k, t, label, `#train-${k}`, paused)];
  });
  if (L().id === 'en') cards.push(['irr', `<a class="train-card irr" href="#verbs">${icon('grammar')}<b>Неправильные глаголы</b><span>Напишите Past Simple и Past Participle</span><em>112 глаголов</em></a>`]);
  cards.push(...grammarCardEntries(countFor('g-mix') > 0));
  cards.sort(([a], [b]) => countFor(b) - countFor(a));
  main.innerHTML = `
  <section class="band">
    <h1>Тренировки <span class="muted small-h">· ${L().name}</span></h1>
    <details class="note training-guide">
      <summary>Как выучить слово</summary>
      <ol>
        <li>Добавьте слово через <a href="#dictionary">«Мой словарь»</a> или нажмите «Добавить неизвестные слова в тренировку» в <a href="#sets">наборе слов</a>.</li>
        <li>Ответьте на это слово верно по одному разу в <b>${MODES_TO_MASTER} разных тренировках</b>. ${writingRequiredIn(L().id) ? `Обязательная — <b>«${TRAIN_INFO.tw.title}»</b>. Для остальных подойдут` : `Подойдут любые, «${TRAIN_INFO.tw.title}» не обязательна. Например,`} «${TRAIN_INFO.wt.title}», «${TRAIN_INFO['tw-choice'].title}», «${TRAIN_INFO.au.title}» и «${TRAIN_INFO.co.title}».</li>
        <li>После последнего зачёта слово сразу получит статус <b>«Изучено»</b>. Дальше оно вернётся в «${TRAIN_INFO.tw.title}» примерно через 1, 3, 8, 19 и 47 дней: там нужно вспомнить его по переводу и написать. Такие перерывы закрепляют память надолго. Счётчик зачётов виден рядом со словом в <a href="#dictionary">словаре</a>.</li>
      </ol>
      <p>Когда новых для тренировки слов меньше ${TRAINING_WORD_TARGET}, она сначала добирает другие слова словаря (если выбран набор), а потом уже пройденные. Пройденные идут на повторение: зачётов не прибавляют, а ошибка в них зачёты не обнуляет.</p>
      <p>За день одно слово встретится в одной и той же тренировке не больше двух раз. В других тренировках его можно повторять дальше.</p>
      <p>Зачёты сохраняются между занятиями. Во время изучения ошибка или ответ «Не знаю» обнуляет зачёты по слову. Если забыть выученное слово на повторении, оно вернётся на следующий день, а после двух ошибок подряд — в изучение.</p>
    </details>
    ${c.total >= 4 ? pleaBlock('train', { noButton: true, cls: 'wide' }) : ''}
    ${wordHint ? `<p class="note training-word-hint">${wordHint} <a class="link" href="#sets">Выбрать набор слов</a></p>` : ''}
    ${hasWaitingWords ? `<p class="note">В очереди каждой тренировки до ${ACTIVE_WORD_LIMIT} слов. После двух верных ответов место в очереди занимает другое добавленное слово.</p>` : ''}
    ${c.total ? focusBar() : ''}
    ${smallSetNote()}
    ${quiet ? quietNote() : ''}
    <div class="trainings">${krcGameCards(L().id)}${krcEndingsCard(L().id)}${trainingCard('tower', TOWER_INFO, '<em class="ready">в любое время</em>', '#tower')}${cards.map(([, card]) => card).join('')}</div>
    <p><a class="link" href="#grammar">Все уроки грамматики</a></p>
  </section>`;
  if (c.total) bindFocusBar(() => renderTrainings(main));
  bindQuietNote(main, () => renderTrainings(main));
}

// Пауза после «Не могу сейчас говорить»: упражнения со звуком не предлагаем 15 минут
const quietNote = () => `<p class="note quiet-note">${icon('mic')} Вы не можете сейчас говорить: ещё ${quietMinutes()} мин не предлагаем упражнения со звуком, а в уроках меняем их на беззвучные. <button class="link" id="quiet-off">Уже могу</button></p>`;
function bindQuietNote(main, redraw) {
  const b = $('#quiet-off', main);
  if (b) b.onclick = () => { stopQuiet(); redraw(); };
}

// ---------- Кирпи рядом с вопросом: подпрыгивает от радости на верный ответ ----------
const PIM_KINDS = ['wt', 'tw-choice', 'tw', 'mix', 'lsel'];
// фразы — на изучаемом языке, с переводом мелко (kirpi-says.js: right, combo, miss)
function trainerPim(el) {
  if (!el) return { react() {}, idle() {} };
  const body = el.querySelector('.tp-body'), bubble = el.querySelector('.tp-say');
  let combo = 0;
  const set = (mood, cls, text) => {
    body.innerHTML = mascot(mood, 84);
    el.classList.remove('jump', 'big', 'oops'); void el.offsetWidth;
    if (cls) el.classList.add(...cls.split(' '));
    bubble.innerHTML = text || '';
    bubble.classList.toggle('on', !!text);
  };
  return {
    react(ok) {
      combo = ok ? combo + 1 : 0;
      if (ok) set('happy', combo >= 3 && combo % 3 === 0 ? 'jump big' : 'jump', cheer(combo >= 3 && combo % 3 === 0 ? 'combo' : 'right'));
      else set('calm', 'oops', cheer('miss')); // подбадривает улыбкой: грустный Кирпи — только когда голоден
    },
    idle() { set('calm', '', ''); }
  };
}

// Варианты ответа: слова из словаря ученика и встроенного словаря, похожие на верный ответ
// по смыслу и форме (look-alike.js). hard — самые похожие.
const setIdx = {};
export const themeSets = () => (setIdx[L().id] ||= setIndex(L().SETS));
export const answerPool = () => [...G.studyWords().map(w => ({ w: w.w, t: w.t, own: true })), ...G.dictPairs().map(([w, t]) => ({ w, t }))];
export function distractors(word, field, n = 4, { hard = false } = {}) {
  return lookAlike(word, answerPool(), { n, field, hard, sets: themeSets() }).map(p => p[field]);
}
// Пометка над сложным заданием
export const hardTag = () => `<p class="hard-tag center">${icon('bolt')} Посложнее</p>`;

function bindExampleTranslation(feedback, example) {
  const lang = L();
  const button = $('.example-translate', feedback), output = $('[role="status"]', feedback);
  let translation = example.translation;
  button.onclick = async () => {
    if (translation && !output.hidden) {
      output.hidden = true;
      button.textContent = 'Показать перевод';
      button.setAttribute('aria-expanded', 'false');
      return;
    }
    output.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (!translation) {
      output.textContent = 'Переводим…';
      button.disabled = true;
      translation = await translateSentence(example.sentence);
      if (!feedback.isConnected) return;
      button.disabled = false;
    }
    output.textContent = translation || (lang.online === false ? 'Для этого примера пока нет перевода.' : 'Перевод сейчас недоступен. Попробуйте позже.');
    button.textContent = translation ? 'Скрыть перевод' : 'Повторить перевод';
    output.scrollIntoView({ block: 'nearest' });
  };
}

export function renderTraining(main, kind) {
  return withTrainingReplay(main, replay => renderTrainingRound(main, kind, replay));
}

// «Кирпичики» загружаем, только когда их открывают
function bricksLazy(main, replay, plan) {
  let stop = null, left = false;
  main.innerHTML = '<section class="band narrow"><p class="muted">Загрузка…</p></section>';
  import('./bricks.js').then(m => { if (!left) stop = m.renderBricks(main, replay, plan); })
    .catch(() => { if (!left) main.innerHTML = '<section class="band narrow"><h1>Кирпичики</h1><p>Не удалось загрузить тренировку. Проверьте интернет и откройте её ещё раз.</p><a class="btn" href="#train">Тренировки</a></section>'; });
  return () => { left = true; stop?.(); };
}

function renderTrainingRound(main, kind, replay) {
  G.startLearnedRound();
  const trail = kind === 'trail', back = trail ? '#path' : '#train';
  const info = TRAIN_INFO[kind];
  if (!info) { location.hash = 'train'; return; }
  const entry = trail ? null : trainingEntry(kind);
  if (entry?.count !== undefined && !entry.available) {
    main.innerHTML = `<section class="band narrow"><a class="back" href="#train">${icon('back')} Тренировки</a>
      <h1>${info.title}</h1>${entry.tired
        ? `<p class="lead">${DONE_TODAY}.</p><p>${DONE_TODAY_HINT}</p><a class="btn" href="#train">Другие тренировки</a>`
        : `<p class="lead">Доступно ${entry.count} из ${TRAINING_WORD_TARGET} слов.</p>
      <p>${shortage(entry.count)}</p><a class="btn" href="#sets">Выбрать набор слов</a>`}</section>`;
    return;
  }
  if (kind === 'sprint') return sprint(main, replay, entry.game);
  if (kind === 'fall') return EXTRA.fall(main, replay, entry.game);
  if (kind === 'cross') return EXTRA.cross(main, replay, entry.candidates);
  if (kind === 'bricks') return bricksLazy(main, replay, entry.plan);
  if (SOUND_KINDS.includes(kind) && isQuiet()) {
    main.innerHTML = `<section class="band narrow"><a class="back" href="#train">${icon('back')} Тренировки</a><h1>${info.title}</h1>${quietNote()}<div class="row gap"><a class="btn" href="#train-mix">Урок-микс без звука</a><a class="btn ghost" href="#train">Другие тренировки</a></div></section>`;
    bindQuietNote(main, replay.restart);
    return;
  }
  const focus = trail ? G.focusInfo() : null;
  const trailKeys = focus?.id.startsWith('trail:') ? focus.keys : [];
  const known = G.knownForTraining();
  const trailProgress = () => wordStepProgress(trailKeys, store.state.words, undefined, known);
  const plan = trail ? { steps: trailPracticeSteps(G.trainWords().filter(word => G.canShow(kind, word)), trailProgress().remaining) } : entry.plan;
  if (trail && !plan.steps.length) {
    if (!trailProgress().remaining || !G.restingWords(kind)) { location.hash = 'path'; return; }
    main.innerHTML = `<section class="band narrow"><a class="back" href="#path">${icon('back')} Тропа</a><h1>${info.title}</h1>
      <p class="lead">${DONE_TODAY}.</p><p>Слова этого шага уже были здесь по два раза за день. Продолжите завтра или закончите шаг в других тренировках.</p><a class="btn" href="#train">Другие тренировки</a></section>`;
    return;
  }
  if (!plan) {
    main.innerHTML = `<section class="band narrow"><a class="back" href="#train">${icon('back')} Тренировки</a><h1>${info.title}</h1>
      <div class="empty">${say('На сегодня здесь всё. Загляни и в другие тренировки!', { mood: 'calm', size: 80, cls: 'center' })}
        <p>Новых фраз для этой тренировки пока нет.</p><a class="btn" href="#train">Другие тренировки</a></div></section>`;
    return;
  }
  const stepWords = step => step.word.phrase ? [] : step.word.group || [step.word];
  const planned = new Map();
  // Шаги сверх дневного предела в план не берём
  const fitToday = list => list.filter(step => {
    const words = stepWords(step);
    if (words.some(word => (planned.get(word.w) || 0) >= G.showsLeft(kind, word))) return false;
    for (const word of words) planned.set(word.w, (planned.get(word.w) || 0) + 1);
    return true;
  });
  plan.steps = fitToday(plan.steps);
  const { steps, timeLimit, repeats = new Set() } = plan; // repeats — слова, уже пройденные в этой тренировке
  if (!trail && kind !== 'phrase') markHard(steps);
  let lives = plan.lives || 0; // в уроке-миксе ошибки отнимают сердечки

  const results = [];
  let questionCount = steps.filter(step => step.q !== 'intro').length;
  let pairCount = timeLimit ? steps.reduce((sum, step) => sum + step.word.group.length, 0) : 0;
  let i = 0, correct = 0, timer, countdown, matchedPairs = 0, finished = false, answered = false;
  main.innerHTML = `
  <section class="band narrow trainer">
    <div class="train-top"><a class="back" href="${back}">${icon('x')} <span>Закончить</span></a><b>${info.title}</b><span class="count" id="cnt" aria-live="polite">0 / ${questionCount} верно</span></div>
    <i class="bar"><i id="progress" style="width:0"></i></i>
    ${timeLimit ? '<p class="count center" id="pair-clock" role="timer"></p>' : ''}
    ${PIM_KINDS.includes(kind) ? `<div class="trainer-pim" id="tpim" aria-hidden="true"><div class="tp-body">${mascot('calm', 84)}</div><span class="tp-say"></span></div>` : ''}
    ${plan.lives ? '<div class="lives center" id="lives"></div>' : ''}
    <div id="stage" class="stage"></div>
  </section>`;
  const stage = $('#stage');
  const count = $('#cnt', main), progressBar = $('#progress', main);
  const clock = $('#pair-clock', main);
  const deadline = timeLimit ? performance.now() + timeLimit * 1000 : 0;
  const drawProgress = () => {
    const done = timeLimit ? matchedPairs : correct, total = timeLimit ? pairCount : questionCount;
    count.textContent = `${done} / ${total} ${timeLimit ? 'пар' : 'верно'}`;
    progressBar.style.width = `${total ? done / total * 100 : 0}%`;
  };
  const hearts = () => { const el = $('#lives'); if (el) el.innerHTML = Array.from({ length: plan.lives }, (_, k) => `<span class="heart ${k < lives ? 'on' : ''}">${icon('heart')}</span>`).join(''); };
  hearts();
  const pim = trainerPim($('#tpim'));

  const seen = new Set(steps.flatMap(stepWords).map(word => word.w));
  let active = new Set((plan.initialQueue || []).map(word => word.w));
  const waiting = new Set();
  const refill = word => {
    if (!plan.queue || seen.size >= ACTIVE_WORD_LIMIT) return;
    const entry = G.getWord(word.w);
    if (entry && !entry.known && remainingInMode(entry, kind) > 0) return;
    const current = plan.queue();
    for (const candidate of current) if (!active.has(candidate.w) && !seen.has(candidate.w)) waiting.add(candidate.w);
    active = new Set(current.map(candidate => candidate.w));
    const replacements = current.filter(candidate => waiting.has(candidate.w) && !seen.has(candidate.w));
    const room = ACTIVE_WORD_LIMIT - seen.size;
    planned.clear();
    const added = fitToday(plan.makeSteps(replacements.slice(0, room), current, seen, room));
    for (const step of added) {
      for (const candidate of stepWords(step)) {
        seen.add(candidate.w);
        waiting.delete(candidate.w);
      }
      if (step.q !== 'intro') questionCount++;
      if (timeLimit) pairCount += step.word.group.length;
      steps.push(step);
    }
  };

  let streak = 0, oopsSaid = false; // Кирпи говорит не на каждый ответ: на каждом 5-м верном подряд и один раз после ошибки
  const answer = (word, ok, extra = '', { stay = plan.stay } = {}) => {
    if (finished || answered || !stage.isConnected) return;
    answered = true;
    results.push({ word, ok });
    G.recordAnswer(ok);
    const step = steps[i], { q } = step;
    const xp = G.TRAINING_ANSWER_XP;
    if (kind === 'phrase') {
      recordPhraseAttempt(store.state, L().id, word.w);
      if (ok) {
        const builds = recordPhraseBuild(store.state, L().id, word.w);
        extra += builds === 1 ? '<br><small>Первая верная сборка. Фраза ещё встретится для закрепления.</small>'
          : '<br><small>Фраза закреплена.</small>';
      } else store.save();
    }
    if (ok) {
      correct++;
      if (!word.phrase && !word.group) {
        if (q !== 'review') G.markTrained(word.w, kind, q);
        refill(word);
      }
      drawProgress();
      G.addXp(xp);
    }
    if (!ok && lives) { lives--; hearts(); }
    const showExample = !ok && !word.phrase && !word.group;
    if (showExample && q !== 'review') {
      if (!repeats.has(word.w)) G.resetTrainingProgress(word.w);
      G.bringReviewForward(word.w);
      const ahead = steps.slice(i + 1).filter(later => stepWords(later).some(({ w }) => w === word.w)).length;
      if (!step.again && !G.getWord(word.w)?.srs && G.showsLeft(kind, word) > ahead) {
        const retry = plan.retry ? plan.retry(step) : step;
        steps.push({ ...retry, word: { ...retry.word, hard: false }, hard: false, again: true });
      }
    }
    stage.classList.add(ok ? 'right' : 'wrong');
    pim.react(ok);
    const fact = showExample ? trainingFact(word) : null;
    const examples = showExample ? trainingAnswerExamples(word, fact ? 1 : 3).filter(({ sentence }) => sentence !== fact?.sentence) : [];
    const shownExamples = fact ? [fact, ...examples] : examples;
    const exampleItem = ({ sentence }) => {
      const i = shownExamples.findIndex(example => example.sentence === sentence);
      return `<li class="feedback-example">
          <p id="example-sentence-${i}" lang="${L().id}"${dirAttr()}>${esc(sentence)}</p>
          <button class="link example-translate" type="button" aria-expanded="false" aria-describedby="example-sentence-${i}" aria-controls="example-translation-${i}">Показать перевод</button>
          <p id="example-translation-${i}" role="status" hidden></p>
        </li>`;
    };
    const fb = document.createElement('div');
    fb.className = `feedback ${ok ? 'ok' : 'bad'}${showExample ? ' with-example' : ''}`;
    fb.innerHTML = `${icon(ok ? 'check' : 'x')}<div><b>${esc(word.w)}</b>${translitHtml(word.w)} — ${esc(word.t)}${extra}
      ${fact ? `<div class="feedback-examples feedback-fact"><small>${icon('bulb')} Интересный факт</small><ul>${exampleItem(fact)}</ul></div>` : ''}
      ${examples.length ? `<div class="feedback-examples"><small>${examples.length > 1 ? 'Примеры употребления' : 'Пример употребления'}</small>
        <ul>${examples.map(exampleItem).join('')}</ul></div>` : showExample && !fact ? '<p class="feedback-examples muted small">Для этого слова пока нет примера.</p>' : ''}
      </div><button class="btn" id="next">Дальше</button>`;
    $$('.feedback-example', fb).forEach((item, i) => bindExampleTranslation(item, shownExamples[i]));
    const options = !ok && $('.opts', stage);
    if (options) options.before(fb);
    else stage.append(fb);
    if (!word.silent) autoSpeak(word.w, store.state.rate);
    streak = ok ? streak + 1 : 0;
    if (ok) rightAnswer($('.feedback.ok .ic', stage) || fb, { xp, streak });
    const cheer = ok && streak % 5 === 0 && i < steps.length - 1;
    if (cheer) kirpiSay('streak', true);
    if (!ok && !oopsSaid && i < steps.length - 1) { oopsSaid = true; kirpiSay('oops', true); }
    const nextButton = $('#next', fb);
    nextButton.focus({ preventScroll: !ok });
    if (!ok) fb.scrollIntoView({ block: 'nearest' });
    nextButton.onclick = next;
    if (ok && !stay) timer = setTimeout(next, cheer ? 2300 : 1100); // stay: ученик сам жмёт «Дальше» (прочитать и послушать предложение)
  };

  const next = () => {
    if (finished) return;
    clearTimeout(timer);
    i++;
    while (i < steps.length && !stepAvailable(steps[i])) {
      if (steps[i].q !== 'intro' && !steps[i].again) questionCount--;
      i++;
    }
    drawProgress();
    if (i >= steps.length || (plan.lives && !lives)) return finish();
    show();
  };

  const stepAvailable = step => {
    const { word, q } = step;
    if (stepWords(step).some(word => !G.canShow(kind, word))) return false;
    if (word.group) return true;
    if (q === 'review') return G.dueWords().some(entry => entry.w === word.w);
    if (known(word.w)) return false;
    if (kind === 'phrase') return !phraseBuildComplete(store.state, L().id, word.w);
    if (word.phrase) return true;
    const entry = G.getWord(word.w);
    if (repeats.has(word.w)) return !!entry && !entry.srs && !entry.known;
    return q === 'intro' ? !!entry && !entry.srs && !entry.known : canPracticeWord(entry, kind, q);
  };

  const finish = (timedOut = false) => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    clearInterval(countdown);
    document.removeEventListener('keydown', onKey);
    const finishedRound = !timedOut || matchedPairs > 0;
    const bonus = finishedRound ? G.finishTraining(correct, results.length, kind, timeLimit ? matchedPairs : correct) : 0;
    const progress = trail ? trailProgress() : null;
    main.innerHTML = `
    <section class="band narrow">
      <h1>${timedOut ? 'Время вышло' : timeLimit ? 'Все пары найдены!' : progress?.done ? 'Шаг пройден!' : plan.lives && !lives ? 'Сердечки закончились' : correct === results.length ? 'Без единой ошибки!' : 'Тренировка завершена'}</h1>
      <p class="lead">${timeLimit ? `Собрано ${matchedPairs} из ${pairCount} пар` : `${correct} из ${results.length} верно`}${bonus ? ` · +${bonus} XP бонус` : ''}</p>
      ${progress && !progress.done ? `<p class="muted">Засчитано ${progress.credited} из ${progress.need} слов.</p>` : ''}
      ${learnedBlock()}${resultBlock()}
      <ul class="results">${results.map(r => `<li class="${r.ok ? 'ok' : 'bad'}">${icon(r.ok ? 'check' : 'x')}<b>${esc(r.word.w)}</b><span>${esc(r.word.t)}</span></li>`).join('')}</ul>
      <div class="row gap">${trail ? '<a class="btn" href="#path">На Тропу</a>' : `${replay.button()}<a class="btn ghost" href="#train">Другие тренировки</a>`}</div>
    </section>`;
    if (!trail) replay.bind();
    showLearned();
  };

  const updateClock = () => {
    const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    clock.textContent = `Осталось ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left && matchedPairs < pairCount) finish(true);
  };

  const onPair = (word, ok = true) => {
    if (timeLimit && performance.now() >= deadline) return finish(true);
    if (!ok) return repeats.has(word.w) ? undefined : G.resetTrainingProgress(word.w);
    G.markTrained(word.w, kind, 'pairs');
    refill(word);
    if (!timeLimit) return;
    matchedPairs++;
    drawProgress();
    if (matchedPairs === pairCount) clearInterval(countdown);
  };

  const show = () => {
    answered = false;
    // У аудирования свой беззвучный вариант: написание по переводу засчитывает то же упражнение.
    const step = steps[i];
    for (const word of stepWords(step)) G.countShow(kind, word);
    const { word, q } = isQuiet() && step.q !== 'au' ? quietStep(step) : step;
    stage.className = 'stage';
    delete stage.dataset.done; // флаг «ответ дан» от прошлого шага (конструктор фраз, собери перевод)
    pim.idle();
    QUESTIONS[q](stage, word, answer, next, onPair);
    if (steps[i].hard) stage.insertAdjacentHTML('afterbegin', hardTag());
  };

  const onKey = e => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.target.matches('input')) return;
    const n = Number(e.key);
    const opts = $$('.opt:not([disabled])', stage);
    if (n >= 1 && n <= opts.length) opts[n - 1].click();
  };
  document.addEventListener('keydown', onKey);
  show();
  if (clock) {
    drawProgress();
    updateClock();
    countdown = setInterval(updateClock, 1000);
  }
  return () => {
    finished = true;
    clearTimeout(timer);
    clearInterval(countdown);
    document.removeEventListener('keydown', onKey);
  };
}

export const QUESTIONS = {
  wt(stage, word, answer) { choice(stage, word, 't', answer, `<button class="big-word say">${esc(word.w)}${translitHtml(word.w)} ${icon('sound')}</button>`); autoSpeak(word.w, store.state.rate); },
  'tw-choice'(stage, word, answer) {
    choice(stage, word, 'w', answer, `<div class="big-word">${esc(word.t)}</div>`);
  },
  tw(stage, word, answer) {
    if (!word.hard) return QUESTIONS['tw-choice'](stage, word, answer);
    QUESTIONS.recall(stage, word, answer);
  },
  recall(stage, word, answer) {
    stage.innerHTML = `<div class="big-word">${esc(word.t)}</div><p class="muted center">Напишите слово сами — без вариантов</p>${twinHint(word)}
      <form class="type-form"><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Слово"><button class="btn">Проверить</button></form>
      ${keysBar()}<button class="link" id="dunno">Не знаю</button>`;
    $('#typed').focus();
    typedCheck(stage, word, answer, { byMeaning: true });
  },

  au(stage, word, answer) {
    const quiet = isQuiet(), can = !quiet && canSpeak(), noHint = word.hard && can;
    const fallback = quiet ? 'Напишите слово по переводу' : `Озвучка недоступна ${L().tts ? 'в этом браузере' : 'для этого языка'} — напишите слово по переводу`;
    stage.innerHTML = `
      ${can ? `<button class="play say" aria-label="Прослушать ещё раз">${icon('sound')}</button><p class="muted center">Напишите услышанное слово${noHint ? ' — без подсказок' : ''}</p>` : `<div class="big-word">${esc(word.t)}</div><p class="muted center">${fallback}</p>${twinHint(word)}`}
      <form class="type-form"><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Слово"><button class="btn">Проверить</button></form>
      ${keysBar()}${noHint ? '' : '<button class="link" id="hint">Подсказка: показать перевод</button>'}`;
    if (can) { autoSpeak(word.w, store.state.rate); $('.say', stage).onclick = () => speak(word.w, store.state.rate * 0.8); }
    if (!noHint) $('#hint').onclick = e => { e.target.textContent = word.t; };
    $('#typed').focus();
    typedCheck(stage, word, answer, { byMeaning: !can });
  },

  co(stage, word, answer, next, onPair) {
    const target = (L().coForm || (x => x))(word.w);
    const given = ch => ch === ' ' || ch === '-'; // пробел и дефис уже стоят на месте, собираем только буквы
    // посложнее: среди букв есть 2–3 лишние — из похожих слов
    const decoys = word.hard ? decoyLetters(target, distractors(word, 'w', 4, { hard: true }), Math.min(3, Math.max(2, Math.round(target.length / 3)))) : [];
    const letters = shuffle([...[...target].map((ch, idx) => ({ ch, idx })).filter(x => !given(x.ch)), ...decoys.map(ch => ({ ch, idx: -1 }))]);
    let pos = 0, mistakes = 0;
    const skipSpaces = () => { while (given(target[pos])) pos++; };
    stage.innerHTML = `
      <div class="big-word">${esc(word.t)}</div>
      <div class="slots"${dirAttr()}>${[...target].map(ch => ch === ' ' ? '<span class="sgap"></span>' : given(ch) ? `<span class="sgap">${ch}</span>` : '<span class="slot"></span>').join('')}</div>
      <div class="tiles">${letters.map((l, k) => `<button class="tile" data-k="${k}">${esc(l.ch)}</button>`).join('')}</div>
      <p class="muted center">Нажимайте на буквы по порядку или печатайте с клавиатуры${decoys.length ? '. Среди букв есть лишние' : ''}</p>`;
    const slots = $$('.slot', stage);
    let filled = 0;
    const pick = btn => {
      skipSpaces();
      if (btn.dataset.ch === undefined) btn.dataset.ch = letters[btn.dataset.k].ch;
      if (btn.dataset.ch === target[pos]) {
        slots[filled++].textContent = btn.dataset.ch; btn.disabled = true; btn.classList.add('used'); pos++; skipSpaces();
        if (pos >= target.length) { document.removeEventListener('keydown', onType); answer(word, mistakes <= 1, mistakes ? `<br><small>Ошибок: ${mistakes}</small>` : ''); }
      } else miss(btn);
    };
    const miss = btn => {
      mistakes++;
      onPair(word, false);
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
    };
    $('.tiles', stage).onclick = e => { const b = e.target.closest('.tile'); if (b && !b.disabled) pick(b); };
    const onType = e => {
      if (!stage.isConnected) return document.removeEventListener('keydown', onType);
      const ch = lower(e.key); if (ch.length !== 1 || given(ch)) return;
      const btn = $$('.tile:not([disabled])', stage).find(b => letters[b.dataset.k].ch === ch) || $$('.tile:not([disabled])', stage)[0];
      if (btn && letters[btn.dataset.k].ch !== ch) miss(btn);
      else if (btn) pick(btn);
    };
    document.addEventListener('keydown', onType);
  },

  review: recallReview
};

// Слово буквами: первая открыта, остальные — чёрточки
const lettersHtml = word => `<b class="ctx-letters"${dirAttr()}>${esc(letterHint((L().coForm || (x => x))(word.w)))}</b>`;
// Перевод подходит и к другому слову — сразу показываем, какое из них нужно
const twinHint = word => hasTwin(word, G.allWords()) ? `<p class="twin-hint center">Таких слов несколько. Нужно это: ${lettersHtml(word)}</p>` : '';
const otherWordNote = (typed, word) => `«${esc(typed)}» тоже подходит, но сейчас нужно другое слово: ${lettersHtml(word)}`;

// Повторение: перевод → слово. Примерно каждое третье слово нужно вставить в предложение.
const GAP_SHARE = 1 / 3;
function recallReview(stage, word, answer, next) {
  const gap = Math.random() < GAP_SHARE ? trainingGap(word) : null;
  const parts = gap ? gapParts(gap.sentence, gap.spans) : [];
  const twin = twinHint(word);
  let hinted = false;
  stage.innerHTML = `
    <p class="muted center small">${learnedReviewCard(word) ? 'Повторение выученного слова' : 'Повторение слова'}</p>
    <div class="big-word">${esc(word.t)}</div>
    ${gap ? `<p class="ctx-sent"${dirAttr()}>${parts.map(p => p.gap ? '<span class="gap-fill">___</span>' : esc(p.text)).join('')}</p>
      ${gap.translation ? `<p class="muted center">${esc(gap.translation)}</p>` : ''}` : ''}
    <p class="muted center">${gap ? 'Вспомните слово и вставьте его в предложение' : 'Вспомните слово и напишите его'}</p>${twin}
    <form class="type-form"><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Слово"><button class="btn">Проверить</button></form>
    ${keysBar()}
    <p class="recall-note center" role="status" hidden></p>
    <div class="recall-help row gap center">${twin ? '' : '<button class="link" id="letter" type="button">Первая буква</button>'}<button class="link" id="dunno" type="button">Не помню</button></div>`;
  const input = $('#typed', stage), note = $('.recall-note', stage);
  const showNote = html => { note.innerHTML = html; note.hidden = false; $('#letter', stage)?.remove(); input.focus(); };
  const finish = (result, typed = '') => {
    const grade = recallGrade(result, hinted);
    const when = nextReviewText(word, grade);
    if (G.gradeCard(word.w, grade) === false) { next(); return; }
    input.disabled = true;
    $('.type-form button', stage).disabled = true;
    $('.recall-help', stage).remove();
    note.remove();
    $$('.gap-fill', stage).forEach((el, i) => { el.textContent = gap.spans[i].form; el.classList.add(grade ? 'ok' : 'bad'); });
    const remark = result === 'typo' ? `Почти верно, есть опечатка: ${esc(typed)} → ${esc(word.w)}`
      : result === 'close' ? `Засчитано. Обратите внимание на буквы: ${esc(typed)} → ${esc(word.w)}`
        : result === 'wrong' && typed ? `Вы написали: ${esc(typed)}` : '';
    const form = gap && lower(gap.spans[0].form) !== lower(word.w) ? `В предложении — форма «${esc(gap.spans[0].form)}»` : '';
    answer(word, grade > 0, [remark, form, when].filter(Boolean).map(x => `<br><small>${x}</small>`).join(''), { stay: !!(remark || form) });
  };
  if (!twin) $('#letter', stage).onclick = () => { hinted = true; showNote(lettersHtml(word)); };
  $('#dunno', stage).onclick = () => finish('wrong');
  $('.type-form', stage).onsubmit = e => {
    e.preventDefault();
    const typed = input.value.trim();
    if (!typed) return;
    const result = checkRecall(typed, word, { form: gap?.spans[0].form, own: G.allWords() });
    if (result !== 'synonym') return finish(result, typed);
    // Перевод подходит к нескольким словам: это не ошибка, просим вспомнить другое.
    input.value = '';
    showNote(otherWordNote(typed, word));
  };
  input.focus();
}

function nextReviewText(word, grade) {
  if (!learnedReviewCard(word)) return `Следующее повторение через ${intervalLabel(word.srs, grade)}`;
  const next = nextLearnedReview(word, grade);
  if (!next) return 'Слово вернулось в изучение';
  return Math.round(next.ivl) <= 1 ? 'Следующее повторение завтра' : `Следующее повторение через ${daysLabel(next.ivl)}`;
}

Object.assign(QUESTIONS, EXTRA_QUESTIONS, MIX_QUESTIONS);

export function choice(stage, word, field, answer, head) {
  const right = word[field];
  // посложнее — на один вариант больше и самые похожие обманки
  const opts = shuffle([right, ...distractors(word, field, word.hard ? 5 : 4, { hard: word.hard })]);
  stage.innerHTML = `${head}<div class="opts"${field === 'w' ? dirAttr() : ''}>${opts.map((o, k) => `<button class="opt" data-v="${esc(o)}"><i>${k + 1}</i>${esc(o)}${field === 'w' ? translitHtml(o) : ''}</button>`).join('')}</div>
    <button class="link" id="dunno">Не знаю</button>`;
  $('.say', stage) && ($('.say', stage).onclick = () => speak(word.w, store.state.rate));
  const pick = val => {
    $$('.opt', stage).forEach(b => { b.disabled = true; if (b.dataset.v === right) b.classList.add('right'); else if (b.dataset.v === val) b.classList.add('wrong'); });
    $('#dunno').remove();
    answer(word, val === right);
  };
  $('.opts', stage).onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) pick(b.dataset.v); };
  $('#dunno').onclick = () => pick(null);
}

// В аудировании и «Напиши слово» проверяем написание с учётом допустимых вариантов.
// byMeaning — слово вспоминают по переводу: другое слово с тем же переводом не ошибка, просим вспомнить нужное.
function typedCheck(stage, word, answer, { byMeaning = false } = {}) {
  const giveUp = $('#dunno', stage);
  const lock = () => {
    $('#typed', stage).disabled = true;
    $('.type-form button', stage).disabled = true;
    giveUp?.remove();
  };
  if (giveUp) giveUp.onclick = () => { lock(); answer(word, false); };
  $('.type-form', stage).onsubmit = e => {
    e.preventDefault();
    const v = lower($('#typed').value.trim());
    if (!v) return;
    const result = spelling(v, lower(word.w));
    if (!result && byMeaning && checkRecall(v, word, { own: G.allWords() }) === 'synonym') {
      $('#typed', stage).value = '';
      $('.twin-note', stage)?.remove();
      $('.twin-hint', stage)?.remove();
      $('.type-form', stage).insertAdjacentHTML('afterend', `<p class="twin-note center" role="status">${otherWordNote(v, word)}</p>`);
      $('#typed', stage).focus();
      return;
    }
    lock();
    const letters = { el: 'ударение и буквы', ar: 'хамзу и буквы' }[L().id] || 'буквы';
    const remark = result === 'close' ? `Засчитано. Обратите внимание на ${letters}: ${esc(v)} → ${esc(word.w)}`
      : !result ? `Вы написали: ${esc(v)}`
        : v === lower(word.w) ? '' : `${L().id === 'ar' ? 'С огласовками' : 'Обычно пишут'}: ${esc(word.w)}`;
    answer(word, !!result, remark && `<br><small>${remark}</small>`);
  };
}

// ---------- Спринт ----------
function sprint(main, replay, practice) {
  let correct = 0, combo = 0, time = 60, total = 0, item, truth, tick, finished = false;
  main.innerHTML = `
  <section class="band narrow trainer">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>Спринт</b><span class="count" id="time">60</span></div>
    <div class="sprint">
      <p class="muted center">Слова из вашего словаря · стрелки ← → на клавиатуре</p>
      <div class="score"><b id="score">0</b><span>XP за раунд</span><span id="combo"></span></div>
      <div class="big-word" id="sw"></div><div class="sprint-tr" id="st"></div>
      <div class="row gap center"><button class="btn bad big" id="no">← Неверно</button><button class="btn good big" id="yes">Верно →</button></div>
    </div>
  </section>`;
  const nextPair = () => {
    item = practice.next();
    if (!item) return finish();
    const src = practice.src.length > 3 ? practice.src : G.studyWords(); // под конец дня слов в игре мало
    truth = Math.random() < 0.5;
    // каждая пятая «неверная» пара — с переводом похожего слова, её труднее распознать
    const alike = !truth && Math.random() < 0.2 && lookAlike(item, src, { n: 1, field: 't', hard: true, sets: themeSets() })[0];
    const wrongOptions = src.filter(x => x.t !== item.t);
    const shown = truth ? item.t : (alike || wrongOptions[Math.floor(Math.random() * wrongOptions.length)] || item).t;
    truth = shown === item.t;
    $('#sw').textContent = item.w; $('#st').textContent = shown;
  };
  const reply = said => {
    if (finished || time <= 0) return;
    const ok = said === truth;
    total++;
    G.recordAnswer(ok);
    if (ok) {
      correct++;
      practice.right(item);
      $('#score').textContent = correct * G.TRAINING_ANSWER_XP;
      floatText($('#score'), `+${G.TRAINING_ANSWER_XP} XP`);
    } else practice.wrong(item);
    combo = ok ? combo + 1 : 0;
    const milestone = combo > 0 && combo <= 12 && combo % 4 === 0;
    blip(milestone ? 'combo' : ok ? 'right' : 'wrong');
    if (combo > 0 && combo % 10 === 0) kirpiSay('streak');
    $('#combo').textContent = combo >= 4 ? `${combo} подряд` : '';
    const box = $('.sprint'); box.classList.remove('right', 'wrong'); void box.offsetWidth; box.classList.add(ok ? 'right' : 'wrong');
    nextPair();
  };
  $('#yes').onclick = () => reply(true); $('#no').onclick = () => reply(false);
  const onKey = e => {
    if (e.repeat) return;
    if (e.key === 'ArrowRight') reply(true);
    if (e.key === 'ArrowLeft') reply(false);
  };
  document.addEventListener('keydown', onKey);
  const finish = () => {
    if (finished) return;
    finished = true;
    clearInterval(tick); document.removeEventListener('keydown', onKey);
    const xp = correct * G.TRAINING_ANSWER_XP;
    if (!xp) blip('timeup'); // с опытом играют фанфары addXp
    else if (total >= 5 && correct === total) fanfare('bravo');
    G.addXp(xp, 'спринт'); G.countTraining('sprint', correct > 0);
    main.innerHTML = `<section class="band narrow"><h1>${time > 0 ? 'Слова закончились' : 'Время вышло'}</h1><p class="lead">${correct} из ${total} верно · +${xp} XP</p>${learnedBlock()}${resultBlock()}<div class="row gap">${replay.button()}<a class="btn ghost" href="#train">Другие тренировки</a></div></section>`;
    replay.bind();
    showLearned();
  };
  blip('go');
  tick = setInterval(() => {
    time--; $('#time').textContent = time;
    if (time > 0 && time <= 5) blip('tick');
    if (time <= 0) finish();
  }, 1000);
  nextPair();
  return () => { clearInterval(tick); document.removeEventListener('keydown', onKey); };
}
