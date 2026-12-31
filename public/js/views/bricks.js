// Тренировка «Кирпичики»: слово собирают из кубиков-слогов, каждое верное слово добавляет детали к модели.
// Модуль загружается, только когда тренировку открывают (train.js).
import { store } from '../store.js';
import { esc, $, $$, icon, shuffle, plural } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak } from '../speech.js';
import { L, translitHtml, dirAttr } from '../lang.js';
import { blip } from '../sfx.js';
import { rightAnswer, sparkles } from '../fx.js';
import { learnedBlock, markStart, resultBlock, showLearned } from '../pimfx.js';
import { MODELS, brickSvg, decoyBricks, builtModels, modelBricks, modelKey, stepRange, wordBricks } from '../brick-build.js';

const KIND = 'bricks', PALETTE = ['#d93a2d', '#1f73c4', '#b26a00', '#23853f', '#7d52b8', '#c2410c', '#0f7f86'];
const JOINER = '\u200D'; // арабские буквы на соседних кубиках сохраняют соединённую форму

const built = () => builtModels(store.state.stats.byType);
const shelfTitle = have => `<span class="muted small-h">· собрано ${have.size} из ${MODELS.length}</span>`;

// Сначала ученик выбирает модель, потом собирает её
export function renderBricks(main, replay, plan) {
  let stop = null;
  const have = built();
  main.innerHTML = `
  <section class="band narrow bricks-game">
    <a class="back" href="#train">${icon('back')} Тренировки</a>
    <h1>Что построим?</h1>
    <p class="lead">Выберите модель. Каждое верное слово добавит к ней детали.${have.size ? ` Собрано ${have.size} из ${MODELS.length}.` : ''}</p>
    <div class="bm-shelf choose">${MODELS.map(m => {
      const n = modelBricks(m).length;
      return `<button data-id="${m.id}">${brickSvg(m, { plate: false })}<b>${m.name}</b><small>${have.has(m.id) ? `${icon('check')} Собрано` : `${n} ${plural(n, 'деталь', 'детали', 'деталей')}`}</small></button>`;
    }).join('')}</div>
  </section>`;
  $('.bm-shelf', main).onclick = e => {
    const id = e.target.closest('button')?.dataset.id;
    if (!id) return;
    stop = play(main, replay, plan, MODELS.find(m => m.id === id));
    window.scrollTo(0, 0);
  };
  return () => stop?.();
}

function play(main, replay, plan, model) {
  markStart();
  const total = modelBricks(model).length, repeats = plan.repeats || new Set();
  const queue = plan.steps.map(({ word }) => ({ word })), words = queue.length, results = [];
  const lang = L().id, target = word => (L().coForm || (x => x))(word.w);
  let i = 0, placed = 0, streak = 0, timer, stopped = false, cleanDrag = () => {};

  main.innerHTML = `
  <section class="band narrow trainer bricks-game">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>Кирпичики</b><span class="count" id="cnt" aria-live="polite"></span></div>
    <i class="bar"><i id="progress" style="width:0"></i></i>
    <div class="bm-box" id="model">${brickSvg(model, { built: 0, next: stepRange(total, words, 0)[1] })}</div>
    <div id="stage" class="stage"></div>
  </section>`;
  const stage = $('#stage', main), modelBox = $('#model', main);
  const drawProgress = () => {
    $('#cnt', main).textContent = `${placed} / ${words}`;
    $('#progress', main).style.width = `${placed / words * 100}%`;
  };

  // Детали очередного шага падают на модель, контур показывает следующий шаг
  const build = () => {
    const [from, to] = stepRange(total, words, placed);
    placed++;
    const next = placed < words ? stepRange(total, words, placed)[1] : to;
    $$('.bk', modelBox).forEach(g => {
      const n = Number(g.dataset.n);
      g.setAttribute('class', `bk ${n < to ? 'on' : n < next ? 'next' : 'off'}${n >= from && n < to ? ' drop' : ''}`);
      if (n >= from && n < to) g.style.animationDelay = `${(n - from) * 70}ms`;
    });
    drawProgress();
  };

  const show = () => {
    const step = queue[i], { word } = step, goal = target(word), parts = wordBricks(goal, lang);
    G.countShow(KIND, word);
    const pool = shuffle([...G.studyWords().map(w => w.w), ...shuffle(G.dictPairs()).slice(0, 150).map(([w]) => w)]).map(w => target({ w }));
    const decoys = decoyBricks(goal, pool, lang, parts.length > 3 ? 3 : 2);
    const ar = lang === 'ar', face = (text, first, last) => esc(ar ? `${first ? '' : JOINER}${text}${last ? '' : JOINER}` : text);
    const tray = shuffle([...parts.map((p, k) => ({ text: p.text, html: face(p.text, !k || parts[k - 1].gap, k === parts.length - 1 || p.gap) })),
      ...decoys.map(text => ({ text, html: esc(text) }))]);
    const colors = shuffle(PALETTE);
    let pos = 0, mistakes = 0, helped = false;
    stage.className = 'stage';
    stage.innerHTML = `<div class="big-word">${esc(word.t)}</div>
      <div class="lb-base" style="--n:${parts.reduce((n, p) => n + p.text.length + (p.gap ? 1 : 0), 0)}"${dirAttr()}>${parts.map(p =>
        `<span class="lb-slot" style="--len:${p.text.length}"></span>${p.gap ? `<span class="lb-gap">${esc(p.gap.trim())}</span>` : ''}`).join('')}</div>
      <div class="lb-tray"${dirAttr()}>${tray.map((t, k) => `<button class="lb" data-k="${k}" style="--len:${t.text.length};--c:${colors[k % colors.length]}">${t.html}</button>`).join('')}</div>
      <p class="muted center small">${step.again ? 'Ещё раз: в прошлый раз деталь не защёлкнулась' : 'Нажимайте на кубики по порядку или перетаскивайте их. Есть лишние'}</p>
      <button class="link" id="dunno">Не знаю</button>`;
    const base = $('.lb-base', stage), slots = $$('.lb-slot', stage), buttons = $$('.lb', stage);
    slots[0].classList.add('now');

    const slip = () => { // первая ошибка или подсказка снимает зачёты, как в других тренировках
      if (!mistakes++ && !repeats.has(word.w)) G.resetTrainingProgress(word.w);
      if (mistakes === 1) G.bringReviewForward(word.w);
    };
    const pick = btn => {
      if (btn.disabled || pos >= parts.length || stopped) return;
      const { text, html } = tray[btn.dataset.k];
      if (text !== parts[pos].text) {
        slip();
        blip('wrong');
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        return;
      }
      btn.disabled = true;
      btn.classList.remove('hint');
      const slot = slots[pos++];
      slot.className = 'lb-slot full';
      slot.innerHTML = `<span class="lb" style="--len:${text.length};--c:${btn.style.getPropertyValue('--c')}">${html}</span>`;
      slots[pos]?.classList.add('now');
      if (pos === parts.length) return done();
      blip('tick');
      if (helped) hint();
    };
    const hint = () => buttons.find(b => !b.disabled && tray[b.dataset.k].text === parts[pos].text)?.classList.add('hint');
    $('#dunno', stage).onclick = e => { slip(); helped = true; e.currentTarget.remove(); hint(); };

    const done = () => {
      const ok = !mistakes;
      G.recordAnswer(ok);
      results.push({ word, ok });
      streak = ok ? streak + 1 : 0;
      if (ok) { G.markTrained(word.w, KIND); G.addXp(G.TRAINING_ANSWER_XP); }
      // слово с ошибкой вернётся в конце; во второй раз деталь ставим в любом случае
      const later = !ok && !step.again && G.showsLeft(KIND, word) > 0;
      if (later) queue.push({ word, again: true }); else build();
      base.classList.add('joined');
      stage.classList.add(ok ? 'right' : 'wrong');
      $('.lb-tray', stage).remove(); $('#dunno', stage)?.remove(); $('p.small', stage)?.remove();
      stage.insertAdjacentHTML('beforeend', `<div class="feedback ${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'x')}<div><b lang="${lang}">${esc(word.w)}</b>${translitHtml(word.w)} — ${esc(word.t)}${
        ok ? '' : `<br><small>${later ? 'Слово вернётся в конце, тогда и поставим деталь' : 'Деталь на месте, а слово стоит повторить'}</small>`}</div><button class="btn" id="next">Дальше</button></div>`);
      if (ok) { rightAnswer($('.feedback .ic', stage), { xp: G.TRAINING_ANSWER_XP, streak }); blip('right'); }
      autoSpeak(word.w, store.state.rate);
      base.onclick = () => speak(word.w, store.state.rate);
      const next = $('#next', stage);
      next.onclick = advance;
      next.focus({ preventScroll: true });
      if (ok) timer = setTimeout(advance, 1700);
    };

    cleanDrag();
    cleanDrag = bindDrag(buttons, base, pick);
  };

  const advance = () => {
    clearTimeout(timer);
    if (stopped) return;
    i++;
    if (i < queue.length) show(); else finish();
  };

  const finish = () => {
    stopped = true;
    cleanDrag();
    document.removeEventListener('keydown', onKey);
    const ok = results.filter(r => r.ok).length;
    const byType = store.state.stats.byType ||= {}, key = modelKey(model.id);
    byType[key] = (Number(byType[key]) || 0) + 1; // сохранится вместе с итогом тренировки
    G.finishTraining(ok, results.length, KIND);
    const have = built();
    main.innerHTML = `
    <section class="band narrow bricks-game">
      <h1>Модель собрана: ${model.name}!</h1>
      <p class="lead">${ok} из ${results.length} верно</p>
      <div class="bm-box big" id="model">${brickSvg(model)}</div>
      ${learnedBlock()}${resultBlock()}
      <h2>Полка моделей ${shelfTitle(have)}</h2>
      <ul class="bm-shelf">${MODELS.map(m => `<li class="${have.has(m.id) ? '' : 'locked'}">${brickSvg(m, { plate: false })}<span>${m.name}</span></li>`).join('')}</ul>
      <ul class="results">${results.map(r => `<li class="${r.ok ? 'ok' : 'bad'}">${icon(r.ok ? 'check' : 'x')}<b>${esc(r.word.w)}</b><span>${esc(r.word.t)}</span></li>`).join('')}</ul>
      <div class="row gap">${replay.button().replace('Ещё раз', 'Построить ещё')}<a class="btn ghost" href="#train">Другие тренировки</a></div>
    </section>`;
    replay.bind();
    sparkles($('#model', main), 12);
    showLearned();
  };

  const onKey = e => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    const n = Number(e.key);
    if (n) $$('.lb-tray .lb', stage)[n - 1]?.click();
  };
  document.addEventListener('keydown', onKey);
  drawProgress();
  show();
  return () => { stopped = true; clearTimeout(timer); cleanDrag(); document.removeEventListener('keydown', onKey); };
}

// Кубик можно нажать или перетащить на основание
function bindDrag(buttons, base, pick) {
  let drag = null, dragged = false;
  const drop = e => {
    if (!drag) return;
    const { btn } = drag;
    drag = null;
    btn.classList.remove('drag');
    btn.style.translate = '';
    if (!dragged || e.type === 'pointercancel') return;
    const r = base.getBoundingClientRect(), near = 30;
    if (e.clientX > r.left - near && e.clientX < r.right + near && e.clientY > r.top - near && e.clientY < r.bottom + near) pick(btn);
  };
  const move = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 8) return;
    dragged = true;
    drag.btn.classList.add('drag');
    drag.btn.style.translate = `${dx}px ${dy}px`;
  };
  for (const btn of buttons) {
    btn.onpointerdown = e => { if (e.button || btn.disabled) return; dragged = false; drag = { btn, x: e.clientX, y: e.clientY }; };
    btn.onclick = e => { if (dragged && e.detail) { dragged = false; return; } pick(btn); };
  }
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', drop);
  document.addEventListener('pointercancel', drop);
  return () => {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', drop);
    document.removeEventListener('pointercancel', drop);
  };
}
