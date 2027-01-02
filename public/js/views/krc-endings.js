// Тренировка «Собери окончание» (карачаево-балкарский): Учкулан → учкуланчыла, Хурзук → хурзукчула.
// Модуль загружается, только когда тренировку открывают (app.js).
import { store } from '../store.js';
import { esc, $, $$, icon } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak } from '../speech.js';
import { cheer } from '../cheer.js';
import { rightAnswer } from '../fx.js';
import { resultBlock, markStart } from '../pimfx.js';
import { KRC_ENDINGS_INFO } from './train.js';
import { withTrainingReplay } from './training-replay.js';
import { ENDINGS, PERSON, PLURAL, ending, endingOk, endingParts, endingSession, lastVowel, withEnding } from '../data/krc/endings.js';

const RULE = `<details class="note"><summary>Правило</summary>
  <p>Чтобы сказать «жители аула» или «люди этого дела», к слову прибавляют <b>-чы</b> (человек) и <b>-ла</b> (много). Гласные подстраиваются под последнюю гласную слова:</p>
  <div class="ends-rule"><span>а, ы</span><b>-чыла</b><i>Учкулан → учкулан<b>чыла</b></i><span>е, э, и</span><b>-чиле</b><i>Джегетей → джегетей<b>чиле</b></i>
  <span>о, у</span><b>-чула</b><i>Хурзук → хурзук<b>чула</b></i><span>ё, ю</span><b>-чюле</b><i>Сары-Тюз → сары-тюз<b>чюле</b></i></div></details>`;
const TASK = { choice: 'Выберите окончание', build: 'Соберите окончание из двух частей', type: 'Напишите слово с окончанием' };

export const renderKrcEndings = main => withTrainingReplay(main, replay => round(main, replay));

function round(main, replay) {
  markStart();
  const steps = endingSession(), total = steps.length, results = [];
  let i = 0, streak = 0, done = false;
  main.innerHTML = `
  <section class="band narrow trainer">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>${KRC_ENDINGS_INFO.title}</b><span class="count" id="cnt"></span></div>
    <i class="bar"><i id="progress" style="width:0"></i></i>
    ${RULE}
    <div id="stage" class="stage"></div>
  </section>`;
  const stage = $('#stage', main);

  const answer = (ok, given) => { // given — что ответил ученик: при ошибке показываем рядом с верным
    if (done) return;
    done = true;
    const it = steps[i], full = withEnding(it.word), end = ending(it.word);
    G.recordAnswer(ok);
    if (ok) G.addXp(G.TRAINING_ANSWER_XP);
    if (!it.again) results.push({ it, ok });
    if (!ok && !it.again) steps.push({ ...it, again: true }); // ошибку повторим в конце
    streak = ok ? streak + 1 : 0;
    const gap = $('.gap-fill', stage);
    if (gap) { gap.textContent = end; gap.className = 'gap-fill ok'; if (!ok) gap.insertAdjacentHTML('beforebegin', `<s class="ends-miss">${esc(given)}</s>`); }
    stage.classList.add(ok ? 'right' : 'wrong');
    stage.insertAdjacentHTML('beforeend', `<div class="feedback ${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'x')}<div>${ok ? cheer('correct') : `Ваш ответ: <s>${esc(given)}</s><br>Правильно:`} <b lang="krc">${esc(full)}</b> — ${esc(it.ru)}<br><small>Последняя гласная «${lastVowel(it.word)}», поэтому -${endingParts(it.word).join(' + -')}</small></div><button class="btn" id="next">Дальше</button></div>`);
    if (ok) rightAnswer($('.feedback .ic', stage), { xp: G.TRAINING_ANSWER_XP, streak });
    autoSpeak(full, store.state.rate);
    $('#next', stage).onclick = () => { i++; if (i < steps.length) show(); else finish(); };
    $('#next', stage).focus();
  };

  const show = () => {
    const it = steps[i];
    done = false;
    $('#cnt', main).textContent = `${i + 1} / ${steps.length}`;
    $('#progress', main).style.width = `${i / steps.length * 100}%`;
    stage.className = 'stage';
    const typed = it.q === 'type';
    stage.innerHTML = `<p class="muted center">${it.again ? 'Ещё раз. ' : ''}${TASK[it.q]}: <b>${esc(it.ru)}</b></p>
      <button class="big-word ends-word" id="say" aria-label="Послушать «${esc(it.word)}»"><span lang="krc">${esc(it.word)}${typed ? '' : '<span class="gap-fill">…</span>'}</span>${icon('sound')}</button>
      ${it.ru.endsWith(it.base) ? '' : `<p class="tr-hint">${esc(it.base)}</p>`}${ASK[it.q]()}`;
    $('#say', stage).onclick = () => speak(done ? withEnding(it.word) : it.word, store.state.rate);
    BIND[it.q](it);
  };

  const opts = (list, cls = 'row-opts', from = 1) => `<div class="opts ${cls}">${list.map((x, k) => `<button class="opt" data-v="${x}"><i>${k + from}</i>-${x}</button>`).join('')}</div>`;
  const ASK = {
    choice: () => opts(ENDINGS),
    build: () => `${opts(PERSON, 'ends-four')}${opts(PLURAL, 'ends-two', 5)}<button class="btn" id="check" disabled>Проверить</button>`,
    type: () => '<form class="type-form"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Слово с окончанием"><button class="btn">Проверить</button></form>'
  };
  const mark = (box, right, chosen) => $$('.opt', box).forEach(b => {
    b.disabled = true;
    b.classList.remove('picked');
    if (b.dataset.v === right) b.classList.add('right'); else if (b.dataset.v === chosen) b.classList.add('wrong');
  });
  const BIND = {
    choice(it) {
      const box = $('.opts', stage);
      box.onclick = e => {
        const b = e.target.closest('.opt');
        if (!b || done) return;
        mark(box, ending(it.word), b.dataset.v);
        answer(b.dataset.v === ending(it.word), b.dataset.v);
      };
    },
    build(it) {
      const boxes = $$('.opts', stage), chosen = ['', ''], check = $('#check', stage);
      boxes.forEach((box, n) => {
        box.onclick = e => {
          const b = e.target.closest('.opt');
          if (!b || done) return;
          chosen[n] = b.dataset.v;
          $$('.opt', box).forEach(x => x.classList.toggle('picked', x === b));
          $('.gap-fill', stage).textContent = `${chosen[0] || '…'}${chosen[1] || '…'}`;
          check.disabled = !chosen.every(Boolean);
        };
      });
      check.onclick = () => {
        if (done) return;
        check.remove();
        boxes.forEach((box, n) => mark(box, endingParts(it.word)[n], chosen[n]));
        answer(chosen.join('') === ending(it.word), chosen.join(''));
      };
    },
    type(it) {
      const input = $('#ans', stage);
      input.focus();
      $('.type-form', stage).onsubmit = e => {
        e.preventDefault();
        if (done || !input.value.trim()) return;
        input.disabled = $('.type-form .btn', stage).disabled = true;
        answer(endingOk(it.word, input.value), input.value.trim());
      };
    }
  };

  const finish = () => {
    const ok = results.filter(r => r.ok).length;
    G.finishTraining(ok, total, 'krc-ends');
    main.innerHTML = `
    <section class="band narrow">
      <h1>${ok === total ? 'Без единой ошибки!' : 'Тренировка завершена'}</h1>
      <p class="lead">${ok} из ${total} верно с первого раза</p>
      ${resultBlock()}
      <ul class="results">${results.map(r => `<li class="${r.ok ? 'ok' : 'bad'}">${icon(r.ok ? 'check' : 'x')}<b lang="krc">${esc(withEnding(r.it.word))}</b><span>${esc(r.it.ru)}</span></li>`).join('')}</ul>
      <div class="row gap">${replay.button()}<a class="btn ghost" href="#train">Другие тренировки</a></div>
    </section>`;
    replay.bind();
  };

  const onKey = e => {
    if (!stage.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.target.matches('input') || done) return;
    $$('.opt', stage)[Number(e.key) - 1]?.click();
  };
  document.addEventListener('keydown', onKey);
  show();
  return () => document.removeEventListener('keydown', onKey);
}
