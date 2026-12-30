// Дополнительные тренировки: мозговой штурм, слово в контексте, конструктор фраз, диктант, водопад, кроссворд.
import { store } from '../store.js';
import { esc, $, $$, icon, shuffle, plural } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak, canSpeak } from '../speech.js';
import { L, lower, fold, lettersOnly, keysBar, cellForm, translitHtml, dirAttr } from '../lang.js';
import { distractors, themeSets } from './train.js';
import { buildCrossword } from '../crossword.js';
import { learnedBlock, resultBlock, showLearned } from '../pimfx.js';
import { fanfare } from '../sfx.js';
import { practiceQuestions, practicedKinds, TRAINING_WORD_TARGET } from '../word-practice.js';
import { myLevel } from './placement.js';
import { PHRASE_ROUND_SIZE, pickPhrases, pickDecoys, decoyCount, phraseTokens, tileCase } from '../phrase-pick.js';
import { lastPhraseAttempt, phraseBuildComplete } from '../phrase-builds.js';
import { spansIn, buildCorpus, buildAnswerCorpus, bilingualExamples, indexCorpus, findContext, pickExample, answerExample, answerExampleTranslation, gapParts, pickDistractors, letterHint, basicWords, wordParts } from '../ctx-pick.js';
import { nextFact } from '../kid-facts.js';
import { MORE_ANSWER_EXAMPLES } from '../data/more-answer-examples.js';

export const EXTRA_INFO = {
  storm: { title: 'Мозговой штурм', desc: 'До десяти слов за раз. Только оставшиеся упражнения для новых слов.', ic: 'brain' },
  ctx: { title: 'Слово в контексте', desc: 'Вставьте пропущенное слово в предложение', ic: 'quote' },
  phrase: { title: 'Конструктор фраз', desc: `Соберите до ${PHRASE_ROUND_SIZE} фраз по переводу`, ic: 'puzzle' },
  dict: { title: 'Диктант', desc: 'Прослушайте фразу и запишите её', ic: 'pen' },
  fall: { title: 'Водопад', desc: 'Успейте выбрать перевод, пока слово падает', ic: 'drop' },
  cross: { title: 'Кроссворд', desc: 'Разгадайте кроссворд из слов словаря', ic: 'grid' }
};

// ---------- планы для пошаговых тренировок ----------
const ctxIndex = {};
const corpusIdx = () => (ctxIndex[L().id] ||= indexCorpus(buildCorpus(L()), L()));
const exampleLevel = () => myLevel() || 'A1';
const ctxFor = (w, opts) => findContext(w, corpusIdx(), L(), { ...opts, level: exampleLevel(), basic: basic() });
const basicIdx = {};
const basic = () => (basicIdx[L().id] ||= basicWords(L()));
const answerIdx = {};
const bilingualIdx = {};
export function trainingAnswerExamples(word, limit = 3) {
  const lang = L(), level = exampleLevel(), easyWords = basic();
  let local = bilingualIdx[lang.id];
  if (!local) {
    const translations = bilingualExamples(lang);
    const corpus = indexCorpus([...translations.keys()].map(s => ({ s })), lang);
    const more = MORE_ANSWER_EXAMPLES[lang.id] || new Map();
    const moreCorpus = indexCorpus([...more.keys()].map(s => ({ s })), lang);
    local = bilingualIdx[lang.id] = { translations, corpus, more, moreCorpus };
  }
  const examples = [], used = new Set();
  const pick = idx => answerExample(word, idx, lang, level, easyWords, used);
  for (let i = 0; i < limit; i++) {
    let sentence = pick(local.corpus) || pick(local.moreCorpus) || pick(corpusIdx());
    if (!sentence) {
      const extra = (answerIdx[lang.id] ||= indexCorpus(buildAnswerCorpus(lang), lang));
      sentence = pick(extra);
    }
    if (!sentence) break;
    used.add(sentence);
    examples.push({ sentence, translation: answerExampleTranslation(word, sentence, lang, local.translations) || local.more.get(sentence) || '' });
  }
  return examples;
}

// Факт для начинающих с этим словом (или null) — показывается после ошибки перед обычными примерами
export const trainingFact = word => nextFact(word, L(), exampleLevel());

// Предложение с этим словом для пропуска; лучше то, у которого есть перевод
export function trainingGap(word) {
  const found = trainingAnswerExamples(word)
    .map(example => ({ ...example, spans: spansIn(example.sentence, word.w, corpusIdx(), L()) }))
    .filter(example => example.spans.length);
  return found.find(example => example.translation) || found[0] || null;
}

export const stormWords = () => G.modeBatch('storm', word => practiceQuestions(word, 'storm').length);

export function extraPlan(kind) {
  if (kind === 'storm') {
    const initialQueue = stormWords(), repeats = G.repeatWords(kind, initialQueue);
    if (!initialQueue.length && !repeats.length) return null;
    const level = exampleLevel(), used = new Set();
    const makeSteps = words => {
      const pending = words.map(word => ({ word, kinds: practiceQuestions(word, kind) }));
      const intro = pending.filter(p => !practicedKinds(p.word).length).map(({ word: w }) => {
        const ex = pickExample(w, corpusIdx(), L(), level, { basic: basic(), used });
        if (ex) used.add(ex.sent);
        return { word: { ...w, ex: ex?.sent || '' }, q: 'intro' };
      });
      const exercises = ['wt', 'recall'].flatMap(q => shuffle(pending.filter(p => p.kinds.includes(q))).map(({ word }) => ({ word, q })));
      return [...intro, ...exercises];
    };
    const steps = [...makeSteps(initialQueue.slice(0, TRAINING_WORD_TARGET)), ...repeats.map(word => ({ word, q: 'recall' }))];
    return { steps, initialQueue, queue: stormWords, makeSteps, repeats: G.wordKeys(repeats) };
  }
  if (kind === 'ctx') {
    const withExamples = (pick, sentences = new Set()) => {
      const examples = new Map();
      const words = pick(word => {
        const example = ctxFor(word, { used: sentences });
        if (!example) return false;
        sentences.add(example.sent);
        examples.set(word.w, example);
        return true;
      });
      return words.map(word => ({ ...word, ...examples.get(word.w) }));
    };
    const queue = () => withExamples(eligible => G.wordsFor(kind, kind, eligible));
    const initialQueue = queue(), used = new Set();
    const repeats = withExamples(eligible => G.repeatWords(kind, initialQueue, eligible), new Set(initialQueue.map(word => word.sent)));
    const makeSteps = words => shuffle(words).map(word => {
      const example = used.has(word.sent) ? ctxFor(word, { used }) : null;
      const item = example ? { ...word, ...example } : word;
      used.add(item.sent);
      return { word: item, q: 'ctx' };
    });
    // ошибка — слово вернётся в конце тренировки, по возможности в другом предложении
    const retry = step => {
      const f = ctxFor(step.word, { used, exclude: step.word.sent });
      if (f) used.add(f.sent);
      return { word: { ...step.word, ...(f || {}), again: true }, q: 'ctx' };
    };
    return initialQueue.length + repeats.length ? {
      retry, stay: true, steps: makeSteps([...initialQueue.slice(0, TRAINING_WORD_TARGET), ...repeats]),
      initialQueue, queue, makeSteps, repeats: G.wordKeys(repeats)
    } : null;
  }
  if (kind === 'phrase' || kind === 'dict') {
    const fresh = G.freshPhrases();
    if (!fresh.length) return null;
    const state = store.state, lang = L().id;
    const phrases = kind === 'phrase'
      ? pickPhrases(fresh.filter(p => !phraseBuildComplete(state, lang, p.en)), myLevel(),
        PHRASE_ROUND_SIZE, Math.random, phrase => lastPhraseAttempt(state, lang, phrase))
      : shuffle(fresh).slice(0, 6);
    return phrases.length ? { steps: phrases.map(p => ({ word: { w: p.en, t: p.ru, phrase: true }, q: kind })) } : null;
  }
  return undefined;
}

const norm = s => lower(s).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[’`]/g, "'").replace(/[^\p{L}' ]/gu, ' ').replace(/\s+/g, ' ').trim();

export const EXTRA_QUESTIONS = {
  intro(stage, word, answer, next) {
    stage.innerHTML = `
      <p class="muted center">Знакомство со словом</p>
      <div class="flash"><button class="big-word say">${esc(word.w)}${translitHtml(word.w)} ${icon('sound')}</button><div class="tr">${esc(word.t)}</div>${word.ex ? `<p class="ctx"${dirAttr()}>${esc(word.ex)}</p>` : ''}</div>
      <button class="btn big" id="got">Запомнил(а)</button>`;
    autoSpeak(word.w, store.state.rate);
    $('.say', stage).onclick = () => speak(word.w, store.state.rate);
    $('#got').focus();
    $('#got').onclick = next;
  },

  ctx(stage, word, answer) {
    const parts = gapParts(word.sent, word.spans || [{ at: word.at, form: word.form }]);
    const own = G.studyWords().map(w => ({ w: w.w, t: w.t, own: true }));
    const pool = [...shuffle(own), ...shuffle(G.dictPairs()).slice(0, 400).map(([w, t]) => ({ w, t }))];
    const trOf = Object.fromEntries(pool.map(p => [p.w, p.t]));
    // варианты похожи на слово по смыслу и форме; посложнее — пять вариантов вместо четырёх
    const opts = shuffle([word.w, ...pickDistractors(word, pool, word.sent, corpusIdx(), word.hard ? 4 : 3, Math.random, { sets: themeSets(), hard: word.hard })]);
    let hints = 0;
    // перевод по клику — только для неэлементарных слов, которые ученик ещё не знает
    const skip = new Set([word.w, ...G.allWords().filter(w => w.known || w.srs).map(w => w.w)]);
    const textHtml = text => wordParts(text, L(), corpusIdx(), { basic: basic(), skip }).map(p => p.word
      ? `<button class="ctx-w" data-t="${esc(p.t)}" data-b="${esc(p.base)}">${esc(p.word)}</button>` : esc(p.text)).join('');
    const sentHtml = parts.map(p => p.gap ? `<span class="gap-fill">___</span>` : textHtml(p.text)).join('');
    stage.innerHTML = `
      <p class="muted center">Какое слово пропущено?</p>
      <p class="ctx-sent"${dirAttr()}>${sentHtml}</p>
      <p class="ctx-tip muted center">${sentHtml.includes('ctx-w') ? 'Нажмите на подчёркнутое слово, чтобы увидеть перевод' : ''}</p>
      <div class="opts">${opts.map((o, k) => `<button class="opt" data-v="${esc(o)}"><i>${k + 1}</i>${esc(o)}</button>`).join('')}</div>
      <div class="ctx-hints row gap center">
        <button class="link" data-h="letter">Первая буква</button>
        <button class="link" data-h="word">Перевод слова</button>
      </div>
      <p class="ctx-hint center" hidden></p>`;
    const hintEl = $('.ctx-hint', stage), tipEl = $('.ctx-tip', stage);
    $('.ctx-sent', stage).addEventListener('click', e => {
      const b = e.target.closest('.ctx-w'); if (!b) return;
      $$('.ctx-w.on', stage).forEach(x => x.classList.remove('on')); b.classList.add('on');
      tipEl.innerHTML = `<b${dirAttr()}>${esc(b.dataset.b)}</b> — ${esc(b.dataset.t)}`; tipEl.classList.remove('muted');
    });
    const addHint = text => { hintEl.hidden = false; hintEl.innerHTML += `${hintEl.innerHTML ? ' · ' : ''}${text}`; };
    $('.ctx-hints', stage).onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b) return;
      hints++; b.remove();
      if (b.dataset.h === 'letter') addHint(`<b class="ctx-letters"${dirAttr()}>${esc(letterHint(word.form))}</b>`);
      if (b.dataset.h === 'word') addHint(esc(word.t));
    };
    $('.opts', stage).onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      stage.dataset.done = '1';
      const ok = b.dataset.v === word.w;
      $$('.opt', stage).forEach(x => { x.disabled = true; if (x.dataset.v === word.w) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $$('.gap-fill', stage).forEach((g, k) => { g.textContent = parts.filter(p => p.gap)[k].gap; g.classList.add(ok ? 'ok' : 'bad'); });
      $('.ctx-hints', stage).remove(); hintEl.remove();
      // предложение целиком: озвучка и кнопка «прослушать ещё раз»
      const sent = $('.ctx-sent', stage);
      if (canSpeak()) {
        sent.insertAdjacentHTML('beforeend', ` <button class="ctx-say" aria-label="Прослушать предложение">${icon('sound')}</button>`);
        $('.ctx-say', stage).onclick = () => speak(word.sent, store.state.rate);
        autoSpeak(word.sent, store.state.rate);
      }
      const form = word.form.toLowerCase() !== word.w.toLowerCase() ? `<br><small>В предложении — форма «${esc(word.form)}»</small>` : '';
      const miss = ok ? '' : `<br><small>Вы выбрали «${esc(b.dataset.v)}»${trOf[b.dataset.v] ? ` — ${esc(trOf[b.dataset.v])}` : ''}${word.again || !G.canShow('ctx', word) ? '' : '. Слово вернётся в конце тренировки'}.</small>`;
      const src = word.src ? `<br><small class="muted">Из текста «${esc(word.src)}»</small>` : '';
      const hinted = ok && hints ? `<br><small>С ${hints > 1 ? 'подсказками' : 'подсказкой'}</small>` : '';
      answer({ ...word, silent: canSpeak() }, ok, form + miss + hinted + src);
    };
  },

  phrase(stage, word, answer) {
    const end = (word.w.match(/[.!?؟]$/) || [''])[0];
    const all = L().PHRASES, level = myLevel();
    const target = phraseTokens(word.w);
    // слова-обманки среди плиток: лишние слова из других фраз, похожие на слова ответа
    const decoys = pickDecoys(word.w, all, decoyCount(level, target.length), Math.random, L().id, G.knownForTraining());
    const words = [...target, ...decoys];
    // первое слово ответа — со строчной буквы, чтобы заглавная не выдавала начало фразы
    const tileText = k => (k === 0 ? tileCase(words[0], all, L().id) : words[k]);
    const tiles = shuffle(words.map((_, k) => ({ t: tileText(k), k })));
    const picked = [];
    stage.innerHTML = `
      <div class="big-word phrase-ru">${esc(word.t)}</div>
      <div class="phrase-line" id="line"${dirAttr()} aria-label="Ваш ответ"></div>
      <div class="tiles words-tiles" id="pool">${tiles.map(x => `<button class="tile word-tile" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div>
      ${decoys.length ? `<p class="muted center">${decoys.length > 1 ? `Среди плиток есть лишние слова: ${decoys.length}` : 'Среди плиток есть одно лишнее слово'}</p>` : ''}
      <div class="row gap center"><button class="btn ghost" id="clear">Сбросить</button><button class="btn" id="check" disabled>Проверить</button></div>`;
    const line = $('#line'), pool = $('#pool');
    const sayWord = k => speak(words[k], store.state.rate);
    const label = (k, n) => { const t = tileText(k); return n === 0 ? t.charAt(0).toLocaleUpperCase() + t.slice(1) : t; };
    const draw = () => {
      line.innerHTML = picked.map((k, n) => `<button class="tile word-tile in" data-n="${n}">${esc(label(k, n))}</button>`).join('') + (picked.length === target.length ? `<span class="end">${esc(end)}</span>` : '');
      $$('.tile', pool).forEach(b => b.classList.toggle('used', picked.includes(Number(b.dataset.k))));
      $('#check').disabled = picked.length !== target.length;
    };
    pool.onclick = e => {
      const b = e.target.closest('.tile');
      if (!b || b.classList.contains('used') || stage.dataset.done) return;
      const k = Number(b.dataset.k);
      sayWord(k);
      if (picked.length < target.length) { picked.push(k); draw(); }
    };
    line.onclick = e => {
      const b = e.target.closest('.tile');
      if (!b || stage.dataset.done) return;
      const n = Number(b.dataset.n);
      sayWord(picked[n]);
      picked.splice(n, 1);
      draw();
    };
    $('#clear').onclick = () => { picked.length = 0; draw(); };
    $('#check').onclick = () => {
      stage.dataset.done = 1;
      const got = picked.map(k => words[k]);
      const ok = norm(got.join(' ')) === norm(target.join(' '));
      $('#check').disabled = true; $('#clear').disabled = true;
      const extra = picked.filter(k => k >= target.length).map(k => `«${esc(words[k])}»`);
      const why = ok ? '' : `<br><small>Вы собрали: ${esc(got.join(' '))}${extra.length ? ` · ${extra.length > 1 ? 'лишние слова' : 'лишнее слово'}: ${extra.join(', ')}` : ''}</small>`;
      answer(word, ok, why);
    };
    draw();
  },

  dict(stage, word, answer) {
    const can = canSpeak();
    stage.innerHTML = `
      ${can ? `<div class="row gap center"><button class="play say" aria-label="Прослушать">${icon('sound')}</button>${word.hard ? '' : '<button class="btn ghost" id="slow">Медленнее</button>'}</div><p class="muted center">Запишите фразу целиком${word.hard ? ' — без замедления и подсказки' : ''}</p>`
        : `<div class="big-word phrase-ru">${esc(word.t)}</div><p class="muted center">Озвучка недоступна — переведите фразу на ${L().acc}</p>`}
      <form class="type-form wide"><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Фраза"><button class="btn">Проверить</button></form>${keysBar()}
      ${can && !word.hard ? '<button class="link" id="hint">Подсказка: перевод фразы</button>' : ''}`;
    if (can) {
      autoSpeak(word.w, store.state.rate);
      $('.say', stage).onclick = () => speak(word.w, store.state.rate);
      if (!word.hard) { $('#slow').onclick = () => speak(word.w, 0.6); $('#hint').onclick = e => { e.target.textContent = word.t; }; }
    }
    $('#typed').focus();
    $('.type-form', stage).onsubmit = e => {
      e.preventDefault();
      const v = $('#typed').value; if (!v.trim()) return;
      $('#typed').disabled = true; e.target.querySelector('button').disabled = true;
      const exact = norm(v) === norm(word.w), close = !exact && fold(norm(v)) === fold(norm(word.w));
      answer(word, exact || close, exact ? '' : close ? `<br><small>Засчитано. Обратите внимание на ${L().id === 'el' ? 'ударение и буквы' : L().id === 'ar' ? 'хамзу и буквы' : 'буквы'}: ${esc(v)}</small>` : `<br><small>Вы написали: ${esc(v)}</small>`);
    };
  }
};

// Личная очередь пополняется после исчерпания попыток по слову.
export function wordGame(mode) {
  const fresh = G.wordsFor(mode), extra = G.repeatWords(mode, fresh), repeats = G.wordKeys(extra);
  let active = [...fresh, ...extra];
  return {
    repeats,
    get src() { return active; },
    next() {
      const eligible = new Set(G.wordsFor(mode));
      active = [...active.filter(word => eligible.delete(word) || (repeats.has(word.w) && G.canShow(mode, word))), ...eligible];
      const item = active[Math.floor(Math.random() * active.length)];
      if (item) G.countShow(mode, item);
      return item;
    },
    right(item) {
      G.markTrained(item.w, mode);
    },
    wrong(item) {
      if (!repeats.has(item.w)) G.resetTrainingProgress(item.w);
    }
  };
}

function fall(main, replay, practice) {
  let lives = 3, score = 0, n = 0, dur = 6500, raf, item, t0, locked = false, timer;
  main.innerHTML = `
  <section class="band narrow trainer">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>Водопад</b><span class="count" id="lives"></span></div>
    <div class="fall-arena" id="arena"><div class="fall-word" id="fw"></div><div class="fall-floor"></div></div>
    <div class="opts fall-opts" id="fo"></div>
    <p class="muted center">Клавиши 1–4 · очки: <b id="fs">0</b></p>
  </section>`;
  const arena = $('#arena'), fw = $('#fw'), fo = $('#fo');
  const hearts = () => { $('#lives').innerHTML = Array.from({ length: 3 }, (_, k) => `<span class="heart ${k < lives ? 'on' : ''}">${icon('heart')}</span>`).join(''); };
  const nextWord = () => {
    if (lives <= 0 || n >= 30) return end();
    locked = false;
    item = practice.next();
    if (!item) return end();
    const hard = n % 5 === 4; // каждое пятое слово — посложнее: самые похожие варианты
    const opts = shuffle([item.t, ...distractors({ w: item.w, t: item.t }, 't', 3, { hard })]);
    fw.textContent = item.w; fw.className = 'fall-word' + (hard ? ' hard' : ''); fw.style.transform = 'translateY(0)';
    fo.innerHTML = opts.map((o, k) => `<button class="opt" data-v="${esc(o)}"><i>${k + 1}</i>${esc(o)}</button>`).join('');
    t0 = performance.now();
    const H = arena.clientHeight - 60;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      fw.style.transform = `translateY(${p * H}px)`;
      if (p >= 1) return resolve(null);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const resolve = val => {
    if (locked) return; locked = true;
    cancelAnimationFrame(raf);
    const ok = val === item.t; n++;
    G.recordAnswer(ok);
    $$('.opt', fo).forEach(b => { b.disabled = true; if (b.dataset.v === item.t) b.classList.add('right'); else if (b.dataset.v === val) b.classList.add('wrong'); });
    if (ok) { practice.right(item); score++; dur = Math.max(2600, dur * 0.94); fw.classList.add('ok'); fanfare('catch'); autoSpeak(item.w, store.state.rate); }
    else { practice.wrong(item); lives--; fw.classList.add('bad'); hearts(); }
    $('#fs').textContent = score;
    timer = setTimeout(nextWord, ok ? 500 : 1300);
  };
  fo.onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) resolve(b.dataset.v); };
  const onKey = e => { const k = Number(e.key); const b = $$('.opt', fo)[k - 1]; if (b && !b.disabled) b.click(); };
  document.addEventListener('keydown', onKey);
  const end = () => {
    document.removeEventListener('keydown', onKey);
    G.addXp(score, 'водопад'); G.countTraining('fall', score > 0);
    main.innerHTML = `<section class="band narrow"><h1>${lives > 0 ? 'Все слова пойманы!' : 'Жизни закончились'}</h1><p class="lead">Поймано ${score} из ${n} ${plural(n, 'слова', 'слов', 'слов')} · +${score} XP</p>${learnedBlock()}${resultBlock()}<div class="row gap">${replay.button()}<a class="btn ghost" href="#train">Другие тренировки</a></div></section>`;
    replay.bind();
    showLearned();
  };
  hearts(); nextWord();
  return () => { cancelAnimationFrame(raf); clearTimeout(timer); document.removeEventListener('keydown', onKey); };
}

// ---------- Кроссворд ----------
export function crosswordWords() {
  const letterRe = new RegExp(`^[${L().letters}]{3,10}$`);
  const ok = w => letterRe.test(w) && w === lower(w);
  // в клетках — форма без ударений (для греческого), у остальных языков слово как есть
  const unique = new Set();
  const suitable = word => {
    if (!ok(word)) return false;
    const form = cellForm(word);
    return !unique.has(form) && unique.add(form);
  };
  const eligible = word => suitable(word.w);
  const fresh = G.wordsFor('cross', 'cross', eligible), repeats = G.repeatWords('cross', fresh, eligible);
  const entry = w => ({ w: cellForm(w.w), key: w.w, t: w.t });
  return [...fresh.map(entry), ...repeats.map(w => ({ ...entry(w), repeat: true }))];
}

function cross(main, replay, cands) {
  const repeats = new Set(cands.filter(word => word.repeat).map(word => word.key));
  let cw = null;
  for (let tries = 0; tries < 8; tries++) { const c = buildCrossword(shuffle(cands).slice(0, 16)); if (c && (!cw || c.words.length > cw.words.length)) cw = c; if (cw?.words.length >= 7) break; }
  if (!cw) {
    main.innerHTML = `<section class="band narrow"><h1>${EXTRA_INFO.cross.title}</h1>
      <p>Из этих слов пока не получается составить кроссворд. Добавьте другие слова или выберите другую тренировку.</p>
      <a class="btn" href="#train">Другие тренировки</a></section>`;
    return;
  }
  for (const p of cw.words) G.countShow('cross', { w: p.key });
  const cells = {};
  for (const p of cw.words) for (let i = 0; i < p.w.length; i++) {
    const r = p.r + (p.dir === 'down' ? i : 0), c = p.c + (p.dir === 'across' ? i : 0);
    const k = r + ':' + c; (cells[k] ||= { r, c, ch: p.w[i], words: [] }).words.push(p);
  }
  const startNum = {}; for (const p of cw.words) startNum[p.r + ':' + p.c] = p.n;
  let dir = 'across', solved = new Set();
  main.innerHTML = `
  <section class="band trainer cross-wrap">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>Кроссворд</b><span class="count" id="cc">0 / ${cw.words.length}</span></div>
    <div class="cross">
      <div class="cross-grid" style="--cols:${cw.cols}" id="cg"${dirAttr()}>${Array.from({ length: cw.rows * cw.cols }, (_, i) => {
        const r = Math.floor(i / cw.cols), c = i % cw.cols, k = r + ':' + c;
        return cells[k] ? `<label class="cell">${startNum[k] ? `<i>${startNum[k]}</i>` : ''}<input maxlength="1" data-k="${k}" autocomplete="off" autocapitalize="off" aria-label="Клетка"></label>` : '<span class="cell void"></span>';
      }).join('')}</div>
      <div class="clues">
        ${['across', 'down'].map(d => `<h3>${d === 'across' ? 'По горизонтали' : 'По вертикали'}</h3><ol>${cw.words.filter(p => p.dir === d).map(p => `<li data-id="${p.n}-${d}"><b>${p.n}.</b> ${esc(p.t)} <span class="muted">(${p.w.length})</span></li>`).join('')}</ol>`).join('')}
        ${keysBar()}<div class="row gap"><button class="btn" id="check">Проверить</button><button class="btn ghost" id="hint">Открыть букву</button><button class="btn ghost" id="give">Сдаться</button></div>
      </div>
    </div>
  </section>`;
  const inp = k => $(`input[data-k="${k}"]`);
  let focusK = null;
  const wordAt = k => cells[k].words.find(p => p.dir === dir) || cells[k].words[0];
  const highlight = () => {
    $$('.cell input').forEach(x => x.parentElement.classList.remove('hl'));
    $$('.clues li').forEach(x => x.classList.remove('hl'));
    if (!focusK) return;
    const p = wordAt(focusK); dir = p.dir;
    for (let i = 0; i < p.w.length; i++) inp(`${p.r + (p.dir === 'down' ? i : 0)}:${p.c + (p.dir === 'across' ? i : 0)}`).parentElement.classList.add('hl');
    $(`.clues li[data-id="${p.n}-${p.dir}"]`)?.classList.add('hl');
  };
  const move = (k, delta) => {
    const [r, c] = k.split(':').map(Number);
    const nk = dir === 'down' ? `${r + delta}:${c}` : `${r}:${c + delta}`;
    if (cells[nk]) inp(nk).focus();
  };
  const grid = $('#cg');
  grid.addEventListener('focusin', e => { const k = e.target.dataset.k; if (!k) return; if (focusK === k && cells[k].words.length > 1) { /* повторный клик — смена направления */ } focusK = k; highlight(); });
  grid.addEventListener('click', e => { const k = e.target.dataset?.k; if (k && k === focusK && cells[k].words.length > 1) { dir = dir === 'across' ? 'down' : 'across'; highlight(); } });
  grid.addEventListener('input', e => { const x = e.target; x.value = cellForm(lettersOnly(lower(x.value))).slice(-1); x.parentElement.classList.remove('bad'); if (x.value) move(x.dataset.k, 1); });
  grid.addEventListener('keydown', e => {
    const k = e.target.dataset.k; if (!k) return;
    if (e.key === 'Backspace' && !e.target.value) { move(k, -1); }
    const rtl = L().dir === 'rtl' ? -1 : 1; // в арабском кроссворде слова по горизонтали идут справа налево
    const arrows = { ArrowRight: ['across', rtl], ArrowLeft: ['across', -rtl], ArrowDown: ['down', 1], ArrowUp: ['down', -1] };
    if (arrows[e.key]) { e.preventDefault(); dir = arrows[e.key][0]; move(k, arrows[e.key][1]); highlight(); }
  });
  $$('.clues li').forEach(li => li.onclick = () => { const [n, d] = li.dataset.id.split('-'); const p = cw.words.find(x => x.n === Number(n) && x.dir === d); dir = d; inp(`${p.r}:${p.c}`).focus(); highlight(); });
  const check = (final = false) => {
    let fresh = 0;
    for (const [k, cell] of Object.entries(cells)) { const v = inp(k).value; inp(k).parentElement.classList.toggle('bad', !!v && v !== cell.ch); }
    for (const p of cw.words) {
      const id = p.n + p.dir;
      if (solved.has(id)) continue;
      const inputs = [...p.w].map((_, i) => inp(`${p.r + (p.dir === 'down' ? i : 0)}:${p.c + (p.dir === 'across' ? i : 0)}`));
      if (inputs.some(input => !input.value)) continue;
      if (inputs.every((input, i) => input.value === p.w[i])) {
        solved.add(id);
        fresh++;
        G.recordAnswer(true);
        G.markTrained(p.key, 'cross');
        $(`.clues li[data-id="${p.n}-${p.dir}"]`)?.classList.add('done');
        for (const input of inputs) input.parentElement.classList.add('ok');
      } else if (!final && !repeats.has(p.key)) G.resetTrainingProgress(p.key);
    }
    if (fresh && !final) G.addXp(fresh * 2, `${fresh} ${plural(fresh, 'слово', 'слова', 'слов')} в кроссворде`, 'chime');
    $('#cc').textContent = `${solved.size} / ${cw.words.length}`;
    if (solved.size === cw.words.length || final) finish(final);
  };
  const finish = gaveUp => {
    if (!gaveUp) G.addXp(5, 'кроссворд разгадан');
    G.countTraining('cross', solved.size > 0);
    $$('.cell input').forEach(x => { x.disabled = true; });
    $('.clues .row').innerHTML = `${learnedBlock()}${resultBlock()}<p class="lead">${gaveUp ? `Разгадано ${solved.size} из ${cw.words.length}` : 'Кроссворд разгадан!'}</p><button class="btn" id="again">Новый кроссворд</button><a class="btn ghost" href="#train">Другие тренировки</a>`;
    $('#again').onclick = replay.restart;
    showLearned();
  };
  $('#check').onclick = () => check();
  $('#hint').onclick = () => {
    const k = focusK && !inp(focusK).value ? focusK : Object.keys(cells).find(x => inp(x).value !== cells[x].ch);
    if (!k) return; inp(k).value = cells[k].ch; inp(k).parentElement.classList.add('given'); inp(k).focus();
  };
  $('#give').onclick = () => { check(true); for (const [k, c] of Object.entries(cells)) if (inp(k).value !== c.ch) { inp(k).value = c.ch; inp(k).parentElement.classList.add('given'); } };
  inp(`${cw.words[0].r}:${cw.words[0].c}`).focus();
}

export const EXTRA = { fall, cross };
