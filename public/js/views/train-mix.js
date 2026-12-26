// Тренировки-задания: найди пары, послушай и выбери, собери перевод, скажи вслух и урок-микс,
// где задания всех видов идут вперемешку, а ошибки отнимают сердечки.
import { store } from '../store.js';
import { completedPracticeModes, practiceQuestions, TRAINING_WORD_TARGET } from '../word-practice.js';
import { esc, $, $$, icon, shuffle } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak, canSpeak } from '../speech.js';
import { L, lower, translitHtml, dirAttr } from '../lang.js';
import { distractors, answerPool, themeSets } from './train.js';
import { listenDecoys, listenLevel } from '../sound-alike.js';
import { spokenMatch, cleanRu, ruTokens, sameTokens, similarTiles } from '../drill-check.js';
import { fanfare } from '../sfx.js';
import { startQuiet } from '../quiet.js';

const PAIRS_TIME_LIMIT = 90;
export const MIX_INFO = {
  mix: { title: 'Урок-микс', desc: 'Все виды заданий вперемешку, три сердечка на ошибки', ic: 'star' },
  pairs: { title: 'Найди пары', desc: `Соедините слова с переводами за ${PAIRS_TIME_LIMIT} секунд`, ic: 'grid' },
  lsel: { title: 'Послушай и выбери', desc: 'Узнайте слово на слух среди похожих. Чем лучше знаете слово, тем труднее', ic: 'ear' },
  trans: { title: 'Собери перевод', desc: 'Переведите фразу на русский из слов-плиток', ic: 'swap' },
  speak: { title: 'Скажи вслух', desc: 'Произнесите слово или фразу в микрофон', ic: 'mic' }
};

const PAIRS = 5;
const phrasesFor = (max = 7) => G.freshPhrases().filter(p => p.en.split(' ').length <= max && ruTokens(p.ru).length <= max && ruTokens(p.ru).length >= 2);
const phraseWord = p => ({ w: p.en, t: cleanRu(p.ru), phrase: true });

// Распознавание речи браузером: Chrome, Edge, Safari. Для карачаево-балкарского распознавания нет.
const Recognition = () => (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) || null;
export const canListen = () => !!Recognition() && L().id !== 'krc' && !!L().tts;

// Группа из пяти слов для «Найди пары» — одно задание
function pairsStep(words) {
  const group = words.slice(0, PAIRS);
  return { word: { w: group.map(w => w.w).join(', '), t: `${group.length} пар`, group, silent: true }, q: 'pairs' };
}

export function mixPlan(kind) {
  if (!MIX_INFO[kind]) return undefined;
  const focused = G.focusInfo();
  const phrases = focused && kind !== 'trans' ? [] : phrasesFor();
  if (kind === 'trans') return phrases.length ? { steps: shuffle(phrases).slice(0, 8).map(p => ({ word: phraseWord(p), q: 'trans' })) } : null;
  if (kind === 'speak') {
    const queue = () => G.wordsFor(kind);
    const initialQueue = queue(), repeats = G.repeatWords(kind, initialQueue);
    const makeSteps = words => shuffle(words).map(word => ({ word, q: 'speak' }));
    const wordSteps = makeSteps([...initialQueue, ...repeats].slice(0, 4));
    const ph = focused ? [] : shuffle(phrasesFor(5)).slice(0, 8 - wordSteps.length).map(p => ({ word: phraseWord(p), q: 'speak' }));
    const steps = shuffle([...wordSteps, ...ph]);
    return steps.length ? { steps, initialQueue, queue, makeSteps, repeats: G.wordKeys(repeats) } : null;
  }
  if (kind === 'pairs') {
    const queue = () => G.wordsFor(kind);
    const initialQueue = queue(), repeats = G.repeatWords(kind, initialQueue);
    const groups = words => {
      const steps = [];
      for (let i = 0; i < words.length; i += PAIRS) {
        const group = words.slice(i, i + PAIRS);
        if (group.length >= 2) steps.push(pairsStep(group));
      }
      return steps;
    };
    const makeSteps = (words, current, seen, room) => {
      if (!words.length || room < 2) return [];
      if (words.length % PAIRS === 1) {
        const partner = current.find(word => !seen.has(word.w) && !words.includes(word));
        if (partner && words.length < room) words.push(partner);
      }
      return groups(words);
    };
    const steps = groups(shuffle([...initialQueue, ...repeats]).slice(0, 3 * PAIRS));
    return steps.length ? { steps, timeLimit: PAIRS_TIME_LIMIT, initialQueue, queue, makeSteps, repeats: G.wordKeys(repeats) } : null;
  }
  if (kind === 'lsel') {
    const queue = () => G.wordsFor(kind);
    const initialQueue = queue(), repeats = G.repeatWords(kind, initialQueue);
    const makeSteps = words => shuffle(words).map(word => ({ word, q: 'lsel' }));
    return initialQueue.length + repeats.length
      ? { steps: makeSteps([...initialQueue.slice(0, TRAINING_WORD_TARGET), ...repeats]), initialQueue, queue, makeSteps, repeats: G.wordKeys(repeats) } : null;
  }
  const queue = () => G.modeBatch(kind, word => practiceQuestions(word, kind).length);
  const initialQueue = queue(), repeats = G.repeatWords(kind, initialQueue);
  const makeSteps = words => words.map(word => ({ word, q: practiceQuestions(word, kind)[0] }));
  const steps = makeSteps(initialQueue.slice(0, TRAINING_WORD_TARGET));
  const group = shuffle(initialQueue.slice(steps.length)).slice(0, PAIRS);
  if (group.length >= 2) steps.splice(Math.min(3, steps.length), 0, pairsStep(group));
  for (const word of repeats) steps.push({ word, q: 'recall' });
  for (const p of shuffle(phrases).slice(0, 3)) steps.push({ word: phraseWord(p), q: Math.random() < 0.5 && canListen() ? 'speak' : 'trans' });
  return steps.length ? { lives: 3, steps: [...steps.slice(0, 4), ...shuffle(steps.slice(4))], initialQueue, queue, makeSteps, repeats: G.wordKeys(repeats) } : null;
}

export const MIX_QUESTIONS = {
  // Найди пары: слева слова, справа переводы; верная пара исчезает
  pairs(stage, word, answer, next, onPair) {
    const group = word.group;
    // посложнее: справа один лишний перевод — похожий, но без пары
    const decoy = word.hard ? distractors(group[0], 't', 1, { hard: true }).filter(t => !group.some(w => w.t === t)) : [];
    const left = shuffle(group.map((w, k) => ({ k, v: w.w }))), right = shuffle([...group.map((w, k) => ({ k, v: w.t })), ...decoy.map(v => ({ k: -1, v }))]);
    let sel = null, done = 0, mistakes = 0;
    stage.innerHTML = `
      <p class="muted center">Нажмите на слово, а потом на его перевод${decoy.length ? '. Один перевод — лишний' : ''}</p>
      <div class="pairs">
        <div class="pair-col"${dirAttr()}>${left.map(x => `<button class="pair" data-side="l" data-k="${x.k}">${esc(x.v)}</button>`).join('')}</div>
        <div class="pair-col">${right.map(x => `<button class="pair" data-side="r" data-k="${x.k}">${esc(x.v)}</button>`).join('')}</div>
      </div>`;
    $$('.pair[data-side="l"]', stage).forEach(b => { b.onclick = () => speak(group[b.dataset.k].w, store.state.rate); });
    $('.pairs', stage).onclick = e => {
      const b = e.target.closest('.pair'); if (!b || b.disabled) return;
      if (!sel || sel.dataset.side === b.dataset.side) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.k === b.dataset.k) {
        [a, b].forEach(x => { x.disabled = true; x.classList.add('matched'); });
        onPair(group[a.dataset.k]);
        done++; fanfare('catch');
        if (done === group.length) setTimeout(() => answer(word, mistakes <= 1, mistakes ? `<br><small>Ошибок: ${mistakes}</small>` : ''), 300);
      } else {
        mistakes++;
        onPair(group[(a.dataset.side === 'l' ? a : b).dataset.k], false);
        [a, b].forEach(x => { x.classList.remove('miss'); void x.offsetWidth; x.classList.add('miss'); });
      }
    };
  },

  // Послушай и выбери: только звук. Варианты похожи на слух, а трудность растёт вместе со знанием слова (sound-alike.js):
  // у почти выученного слова нужно выбрать уже не написание, а значение услышанного
  lsel(stage, word, answer) {
    if (!canSpeak()) return MIX_QUESTIONS.fallback(stage, word, answer);
    const level = listenLevel(completedPracticeModes(G.getWord(word.w)), word.hard);
    const byMeaning = level.field === 't', { ttsFallback } = L();
    const voice = ttsFallback ? { lang: ttsFallback.voice, say: ttsFallback.ttsText } : { lang: L().id };
    const opts = shuffle([word, ...listenDecoys(word, answerPool(), level, { ...voice, sets: themeSets() })]);
    stage.innerHTML = `
      <div class="row gap center"><button class="play say" aria-label="Прослушать">${icon('sound')}</button><button class="btn ghost" id="slow">Медленнее</button></div>
      <p class="muted center">${byMeaning ? 'Что значит это слово?' : 'Какое слово прозвучало?'}</p>
      <div class="opts"${byMeaning ? '' : dirAttr()}>${opts.map((o, k) => `<button class="opt" data-v="${esc(o.w)}"><i>${k + 1}</i>${byMeaning ? esc(o.t) : esc(o.w) + translitHtml(o.w)}</button>`).join('')}</div>`;
    autoSpeak(word.w, store.state.rate);
    $('.say', stage).onclick = () => speak(word.w, store.state.rate);
    $('#slow').onclick = () => speak(word.w, 0.6);
    $('.opts', stage).onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      $$('.opt', stage).forEach(x => { x.disabled = true; if (x.dataset.v === word.w) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      answer(word, b.dataset.v === word.w);
    };
  },

  // Без озвучки «Послушай и выбери» превращается в выбор слова по переводу
  fallback(stage, word, answer) {
    const opts = shuffle([word.w, ...distractors(word, 'w', word.hard ? 4 : 3, { hard: word.hard })]);
    stage.innerHTML = `<div class="big-word">${esc(word.t)}</div><div class="opts"${dirAttr()}>${opts.map((o, k) => `<button class="opt" data-v="${esc(o)}"><i>${k + 1}</i>${esc(o)}</button>`).join('')}</div>`;
    $('.opts', stage).onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      $$('.opt', stage).forEach(x => { x.disabled = true; if (x.dataset.v === word.w) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      answer(word, b.dataset.v === word.w);
    };
  },

  // Собери перевод: иностранная фраза → русский перевод из плиток (с лишними словами)
  trans(stage, word, answer) {
    const target = ruTokens(word.t);
    const spare = [...new Set(L().PHRASES.flatMap(p => ruTokens(p.ru)))].filter(x => !target.some(t => t.toLowerCase() === x.toLowerCase()));
    // лишние плитки похожи на слова перевода («живу» — «жил», «тебя» — «тебе»); посложнее — их больше
    const want = word.hard ? Math.min(6, target.length + 1) : Math.min(4, Math.max(2, Math.round(target.length / 2)));
    const extra = similarTiles(target, spare, want);
    const tiles = shuffle([...target, ...extra].map((t, k) => ({ t, k })));
    const picked = [];
    stage.innerHTML = `
      <button class="big-word say phrase-ru"${dirAttr()}>${esc(word.w)} ${icon('sound')}</button>
      <div class="phrase-line" id="line" aria-label="Ваш перевод"></div>
      <div class="tiles words-tiles" id="pool">${tiles.map(x => `<button class="tile word-tile" data-k="${x.k}">${esc(x.t)}</button>`).join('')}</div>
      <div class="row gap center"><button class="btn ghost" id="clear">Сбросить</button><button class="btn" id="check" disabled>Проверить</button></div>`;
    const all = [...target, ...extra];
    const line = $('#line', stage), pool = $('#pool', stage);
    autoSpeak(word.w, store.state.rate);
    $('.say', stage).onclick = () => speak(word.w, store.state.rate);
    const draw = () => {
      line.innerHTML = picked.map((k, n) => `<button class="tile word-tile in" data-n="${n}">${esc(all[k])}</button>`).join('');
      $$('.tile', pool).forEach(b => b.classList.toggle('used', picked.includes(Number(b.dataset.k))));
      $('#check', stage).disabled = !picked.length;
    };
    pool.onclick = e => { const b = e.target.closest('.tile'); if (!b || b.classList.contains('used') || stage.dataset.done) return; picked.push(Number(b.dataset.k)); draw(); };
    line.onclick = e => { const b = e.target.closest('.tile'); if (!b || stage.dataset.done) return; picked.splice(Number(b.dataset.n), 1); draw(); };
    $('#clear', stage).onclick = () => { picked.length = 0; draw(); };
    $('#check', stage).onclick = () => {
      stage.dataset.done = 1;
      const said = picked.map(k => all[k]);
      const ok = sameTokens(said, target);
      $('#check', stage).disabled = true; $('#clear', stage).disabled = true;
      answer(word, ok, ok ? '' : `<br><small>Вы собрали: ${esc(said.join(' '))}</small>`);
    };
    draw();
  },

  // Скажи вслух: распознавание речи, а без него — самопроверка после образца.
  // Если браузер распознавание объявляет, но оно не работает (Яндекс Браузер, Safari без Siri, нет связи с сервисом
  // распознавания, микрофон запрещён) — после ошибки или 8 секунд тишины переходим на самопроверку.
  speak(stage, word, answer, next) {
    const Rec = canListen() ? Recognition() : null;
    // посложнее: слово не показываем — вспомнить его по переводу и сказать
    const recall = word.hard && !word.phrase;
    const sample = `<button class="big-word say ${word.phrase ? 'phrase-ru' : ''}"${dirAttr()}>${esc(word.w)}${translitHtml(word.w)} ${icon('sound')}</button>`;
    stage.innerHTML = recall ? `
      <p class="muted center">Вспомните слово и скажите его вслух</p>
      <div class="big-word">${esc(word.t)}</div>` : `
      <p class="muted center">Скажите вслух</p>
      ${sample}
      <p class="muted center">${esc(word.t)}</p>`;
    stage.insertAdjacentHTML('beforeend', `<div id="say-box" class="say-box"></div>
      <button class="link" id="skip">Не могу сейчас говорить</button><p class="muted small center">15 минут не будем предлагать задания со звуком</p>`);
    const box = $('#say-box', stage);
    let rec = null, tries = 0, silent = 0, watchdog, finished = false;
    const stop = () => { clearTimeout(watchdog); const r = rec; rec = null; try { r?.abort(); } catch {} };
    const done = (ok, extra) => { if (finished) return; finished = true; stop(); answer(word, ok, extra); };
    if (!recall) $('.say', stage).onclick = () => speak(word.w, store.state.rate);
    $('#skip', stage).onclick = () => { finished = true; stop(); startQuiet(); next(); }; // 15 минут без заданий со звуком (quiet.js)

    const selfCheck = why => {
      stop();
      box.innerHTML = `${recall ? `<p class="note">${why} Вспомните и произнесите слово, потом откройте образец и оцените себя сами.</p><button class="btn ghost" id="reveal">Показать слово</button>` : `<p class="note">${why} Произнесите вслух, послушайте образец ${icon('sound')} и оцените себя сами.</p>`}
        <div class="row gap center"><button class="btn ghost" id="self-no">Не получилось</button><button class="btn" id="self-ok">Сказал(а) похоже</button></div>`;
      $('#self-ok', box).onclick = () => done(true);
      $('#self-no', box).onclick = () => done(false);
      const rv = $('#reveal', box);
      if (rv) rv.onclick = () => { rv.outerHTML = sample; $('.say', box).onclick = () => speak(word.w, store.state.rate); speak(word.w, store.state.rate); };
    };
    if (!Rec) return selfCheck(L().id === 'krc' ? 'Для карачаево-балкарского распознавания речи нет.' : 'Этот браузер не распознаёт речь.');

    box.innerHTML = `<button class="mic-btn" id="mic" aria-label="Говорить">${icon('mic')}</button>
      <p class="center small" id="heard">Нажмите на микрофон и говорите</p>
      <button class="link small" id="self">Проверить себя без микрофона</button>`;
    const mic = $('#mic', box), heard = $('#heard', box);
    $('#self', box).onclick = () => selfCheck('');
    const ERR = {
      'not-allowed': 'Браузер не дал доступ к микрофону.',
      'service-not-allowed': 'Распознавание речи выключено в этом браузере или на устройстве.',
      'audio-capture': 'Микрофон не найден.',
      network: 'Нет связи с сервисом распознавания речи.',
      'language-not-supported': 'Браузер не распознаёт речь на этом языке.'
    };
    mic.onclick = () => {
      if (finished) return;
      if (rec) { stop(); mic.classList.remove('on'); heard.textContent = 'Нажмите на микрофон и говорите'; return; }
      let r;
      try { r = new Rec(); } catch { return selfCheck('Распознавание речи не запускается в этом браузере.'); }
      rec = r;
      r.lang = L().tts; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      mic.classList.add('on'); heard.textContent = 'Слушаю…';
      let got = false, alive = false;
      const mine = () => rec === r && !finished;
      // если за 8 секунд браузер не сообщил ни о старте, ни о звуке — распознавание на деле не работает
      watchdog = setTimeout(() => { if (mine() && !alive) selfCheck('Браузер не отвечает на запрос распознавания речи.'); }, 8000);
      r.onstart = r.onaudiostart = r.onsoundstart = () => { alive = true; };
      r.onresult = e => {
        if (!mine()) return;
        got = true;
        const alts = [...e.results[0]].map(x => x.transcript);
        const m = spokenMatch(alts, word.w, lower);
        tries++;
        if (m.ok) return done(true, `<br><small>Распознано: ${esc(m.said)}</small>`);
        if (tries >= 3) return done(false, `<br><small>Распознано: ${esc(m.said)}</small>`);
        heard.innerHTML = `Распознано: <b>${esc(m.said || '…')}</b> · похоже на ${Math.round(m.score * 100)}%. Попробуйте ещё раз`;
      };
      r.onerror = e => {
        if (!mine()) return;
        mic.classList.remove('on');
        if (e.error === 'aborted') return;
        if (e.error === 'no-speech') { silent++; heard.textContent = 'Ничего не слышно — нажмите на микрофон и попробуйте ещё раз'; if (silent >= 2) selfCheck('Микрофон ничего не слышит.'); return; }
        selfCheck(ERR[e.error] || `Распознавание речи не сработало (${esc(e.error || 'ошибка')}).`);
      };
      r.onend = () => {
        if (!mine()) return;
        clearTimeout(watchdog); rec = null; mic.classList.remove('on');
        if (!got && heard.textContent === 'Слушаю…') heard.textContent = 'Нажмите на микрофон и говорите';
      };
      try { r.start(); } catch { selfCheck('Распознавание речи не запускается в этом браузере.'); }
    };
  }
};
