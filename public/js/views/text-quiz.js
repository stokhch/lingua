// Читалка: режим «Сначала послушать» (текст с озвучкой изначально свёрнут, пока ученик не откроет его сам) и вопросы на понимание.
import { store } from '../store.js';
import { esc, $, $$, icon, shuffle } from '../ui.js';
import { speak, hush, canSpeak, hasVoice, muted } from '../speech.js';
import { isQuiet } from '../quiet.js';
import { L } from '../lang.js';
import { canListenFirst, startsFolded, createQuiz, TEXT_XP, PERFECT_TEXT_XP } from '../text-quiz.js';

export const listenFirstHtml = t => !canListenFirst(t, { speech: canSpeak(), systemVoice: hasVoice(), quiet: isQuiet() }) ? '' : `
      <button type="button" class="btn ghost" id="listen-first">${icon('sound')} Сначала послушать</button>
      <div class="listen-panel" id="listen-panel" hidden>
        <p><b>Текст пока скрыт.</b> Послушайте его и постарайтесь понять главное, потом откройте и проверьте себя.</p>
        <div class="row gap"><button type="button" class="btn" id="lp-play">${icon('sound')} Прослушать</button><button type="button" class="btn ghost" id="lp-slow">Медленнее</button><button type="button" class="btn ghost" id="lp-stop">Стоп</button><button type="button" class="btn ghost" id="lp-open">${icon('read')} Открыть текст</button></div>
      </div>`;

const openedNow = new Set(); // тексты, которые уже разворачивали, пока открыт сайт
// Возвращает { on, used, open, onChange }: идёт ли прослушивание, включали ли его и как открыть текст
export function bindListenFirst(main, t, onStart) {
  const start = $('#listen-first', main), panel = $('#listen-panel', main);
  const mode = { on: false, used: false, open: () => set(false), onChange: null };
  function set(on) {
    mode.on = on;
    if (on) mode.used = true;
    start.hidden = on; panel.hidden = !on;
    $('#text-open', main).hidden = on;
    $('.done-row', main).hidden = on;
    if (!on) hush();
    mode.onChange?.();
  }
  if (!start) return mode;
  const key = `${L().id}:${t.id}`;
  // Сам звук не включается: его загружаем, только когда ученик нажал «Прослушать»
  const play = k => speak(t.body, store.state.rate * k);
  start.onclick = () => { onStart(); set(true); play(1); };
  $('#lp-play', panel).onclick = () => play(1);
  $('#lp-slow', panel).onclick = () => play(0.75);
  $('#lp-stop', panel).onclick = hush;
  $('#lp-open', panel).onclick = () => { openedNow.add(key); set(false); $('#text-open', main).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  if (startsFolded(key, { read: store.state.readTexts[t.id], opened: openedNow, muted: muted() })) set(true);
  return mode;
}

const missedIn = {}; // ошибки по текстам, пока открыт сайт
// Возвращает ход ответов: по нему читалка начисляет опыт
export function bindQuiz(main, items, listening, key) {
  const box = $('#quiz', main), done = $('#done', main), quiz = createQuiz(items, missedIn[key] ||= new Set());
  box.hidden = false;
  box.innerHTML = `<h2>Вопросы к тексту</h2>${done ? `<p class="muted">Все ответы верны с первого раза — ${PERFECT_TEXT_XP} XP вместо ${TEXT_XP}.</p>` : ''}${items.map(([q, ...answers], i) => `
    <div class="tq" data-i="${i}" role="group" aria-labelledby="tq-${i}"><p id="tq-${i}"><b>${i + 1}. ${esc(q)}</b></p>
      <div class="tq-opts">${shuffle(answers).map(a => `<button type="button" class="opt">${esc(a)}</button>`).join('')}</div>
      <p class="tq-hint muted" role="status"></p></div>`).join('')}
    <div class="tq-end" role="status"></div>`;
  // Пока на вопросы не ответили, текст не засчитывается
  if (done) done.hidden = true;
  const finish = () => {
    if (!quiz.complete) return;
    if (done) { done.hidden = false; done.textContent = `Завершить текст · +${quiz.xp} XP`; }
    $('.tq-end', box).innerHTML = `<p><b>С первого раза: ${quiz.first} из ${quiz.total}.</b> ${listening.on ? 'Теперь откройте текст и проверьте себя.' : quiz.first === quiz.total ? 'Вы хорошо поняли текст!' : 'Перечитайте места, где ошиблись.'}</p>${listening.on ? `<button type="button" class="btn" id="tq-open">${icon('read')} Открыть текст</button>` : ''}`;
    $('#tq-open', box) && ($('#tq-open', box).onclick = $('#lp-open', main).onclick);
  };
  listening.onChange = finish;
  $$('.tq', box).forEach(el => {
    el.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const ok = quiz.answer(+el.dataset.i, b.textContent);
      b.classList.add(ok ? 'right' : 'wrong'); b.disabled = true;
      $('.tq-hint', el).textContent = ok ? 'Верно!' : listening.on ? 'Неверно. Послушайте ещё раз и попробуйте снова.' : 'Неверно. Найдите это место в тексте и попробуйте снова.';
      if (ok) { $$('.opt', el).forEach(x => { x.disabled = true; }); finish(); }
    };
  });
  return quiz;
}
