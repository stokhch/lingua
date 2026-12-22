import { store } from '../store.js';
import { L, dirAttr, keysBar } from '../lang.js';
import { $, esc, icon } from '../ui.js';
import { TRACKS } from '../trail.js';
import { buildTrailCheck, CHECK_PASS, CHECK_SIZE, gradeTrailCheck, trailPromotion } from '../trail-level-check.js';

const SECTION = { vocabulary: 'Лексика в контексте', grammar: 'Грамматика', reading: 'Понимание текста' };
const labelOf = id => TRACKS.find(track => track.id === id).label;

export function renderTrailLevelCheck(main) {
  const state = store.state, lang = L(), promotion = trailPromotion(lang, state);
  const items = promotion && buildTrailCheck(lang, promotion.track);
  const back = `<a class="back" href="#path">${icon('back')} На Тропу</a>`;
  if (!items) {
    main.innerHTML = `<section class="band narrow">${back}<h1>Проверка уровня</h1>
      <p class="lead">Когда вы освоите достаточно слов текущей Тропы, здесь появится проверка для перехода дальше.</p></section>`;
    return;
  }
  const { track, next, level } = promotion;
  const from = labelOf(track), to = labelOf(next);
  main.innerHTML = `<section class="band narrow trainer trail-check">
    ${back}
    <h1>Проверка уровня ${from}</h1>
    <p class="lead">Для перехода на Тропу ${to} нужно верно выполнить ${CHECK_PASS} из ${CHECK_SIZE} заданий.</p>
    <p>Проверим лексику в контексте, грамматику и понимание короткого текста. Два ответа нужно ввести самостоятельно. Разбор появится в конце.</p>
    <button class="btn big" id="start-check">Начать проверку</button>
  </section>`;
  $('#start-check', main).onclick = () => {
    main.innerHTML = `<section class="band narrow trainer trail-check">${back}
      <h1>Проверка уровня ${from}</h1><div id="trail-check-stage"></div></section>`;
    const stage = $('#trail-check-stage', main), answers = [];
    let index = 0;
    const show = () => {
      if (index >= items.length) return finish(answers);
      const item = items[index];
      const prompt = esc(item.prompt).replace('___', '<span class="gap-fill">___</span>');
      stage.innerHTML = `<p class="count">Задание ${index + 1} из ${items.length} · ${SECTION[item.section]}</p>
        <i class="bar"><i style="width:${index / items.length * 100}%"></i></i>
        ${item.passage ? `<div class="note trail-check-passage" lang="${lang.id}"${dirAttr()}>${esc(item.passage)}</div>` : ''}
        <p class="q" dir="auto" tabindex="-1">${prompt}</p>
        ${item.options ? `<div class="opts">${item.options.map((option, i) => `<button class="opt" data-option="${i}" dir="auto">${esc(option)}</button>`).join('')}</div>` :
          `<form class="type-form"><input name="answer" required spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Ответ" dir="auto"><button class="btn">Ответить</button></form>${keysBar()}`}
        <button class="link" id="skip-check">Не знаю</button>`;
      const take = value => {
        answers.push(value);
        index++;
        show();
      };
      if (item.options) {
        $('.opts', stage).onclick = event => {
          const button = event.target.closest('[data-option]');
          if (button) take(item.options[Number(button.dataset.option)]);
        };
        $('.q', stage).focus({ preventScroll: true });
      } else {
        const form = $('.type-form', stage);
        form.onsubmit = event => {
          event.preventDefault();
          const answer = form.elements.answer.value.trim();
          if (answer) take(answer);
        };
        form.elements.answer.focus({ preventScroll: true });
      }
      $('#skip-check', stage).onclick = () => take('');
      stage.scrollIntoView({ block: 'start' });
    };
    show();
  };

  function finish(answers) {
    const { right, passed, sections, results } = gradeTrailCheck(lang, items, answers);
    const current = store.state, ready = trailPromotion(lang, current);
    const promote = passed && L().id === lang.id && ready?.track === track && ready.next === next;
    if (promote) {
      const at = Date.now();
      current.placement = {
        ...(current.placement || {}), [lang.id]: { level, at, score: `${right}/${items.length}` }
      };
      current.trailTrack = { ...(current.trailTrack || {}), [lang.id]: { track: next, at } };
      store.save();
    }
    const message = promote ? `Тропа ${to} открыта.`
      : passed ? 'Проверка пройдена. Текущий уровень можно посмотреть на Тропе.'
      : `Для перехода на Тропу ${to} нужно ${CHECK_PASS} верных ответов. Посмотрите разбор и попробуйте ещё раз.`;
    main.innerHTML = `<section class="band narrow trail-check">${back}
      <h1 tabindex="-1">${right} из ${items.length} верно</h1>
      <p class="lead">${message}</p>
      <ul>${Object.entries(sections).map(([section, count]) => `<li>${SECTION[section]} — ${count.right} из ${count.total}</li>`).join('')}</ul>
      <details class="note"><summary>Разбор ответов</summary>
        <ul class="results exam-answers">${results.map(({ item, given, ok }) => `<li class="${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'x')}<div>
          <b dir="auto">${esc(item.prompt)}</b><span>Ваш ответ — ${esc(given || '«Не знаю»')}</span>
          ${ok ? '' : `<span>Правильный ответ — ${esc(item.answers.join(' / '))}</span>`}
        </div></li>`).join('')}</ul>
      </details>
      <div class="row gap">
        ${promote ? `<a class="btn" href="#path">Перейти на Тропу ${to}</a>`
          : !passed ? '<button class="btn" id="retry-check">Пройти ещё раз</button>' : ''}
      </div>
    </section>`;
    $('h1', main).focus();
    const retry = $('#retry-check', main);
    if (retry) retry.onclick = () => renderTrailLevelCheck(main);
  }
}
