// Страница «Башня слов» (#tower). Загружается, только когда её открывают; правила — в tower.js.
import { store } from '../store.js';
import { esc, $, $$, icon, mascot, plural } from '../ui.js';
import * as G from '../game.js';
import { L, dirAttr, translitHtml } from '../lang.js';
import { avatarHtml } from '../avatar.js';
import { speak, canSpeak } from '../speech.js';
import { blip } from '../sfx.js';
import { rightAnswer } from '../fx.js';
import { markStart, resultBlock } from '../pimfx.js';
import { themeSets } from './train.js';
import { TOP, LIVES, FALL, climbOf, climbToday, answerClimb, saveClimb, towerPlan, towerQuestion, towerShape } from '../tower.js';

const STEP = 74; // высота этажа, px
const THEMES = [['#f08a4b', '#b5531c'], ['#e86a92', '#a83560'], ['#4fb06a', '#276b3b'], ['#5b8def', '#2f55a8'], ['#a878e0', '#6a3fa3']];

const CSS = `<style>
.tw-grid{display:grid;grid-template-columns:minmax(260px,360px) minmax(0,1fr);gap:22px;align-items:start}
.tw-view{position:relative;height:520px;overflow:hidden;border-radius:24px;border:1px solid var(--line);background:#8fd3f5}
.tw-world{position:absolute;inset:auto 0 0;height:${TOP * STEP + 220}px;background:linear-gradient(0deg,#bfe8a8 0,#a9def7 5%,#7cc0f0 32%,#7a86dd 58%,#40357f 80%,#171536 100%);transition:transform .7s cubic-bezier(.3,.7,.3,1)}
.tw-star,.tw-cloud{position:absolute}.tw-star{width:4px;height:4px;border-radius:50%;background:#fff8d0}
.tw-cloud{width:74px;height:22px;border-radius:22px;background:#ffffffb8;box-shadow:18px -10px 0 -2px #ffffffb8}
.tw-ground{position:absolute;inset:auto 0 0;height:34px;background:#5aa84c;border-top:6px solid #7cc864}
.tw-floor{position:absolute;width:104px;height:20px;margin-left:-52px;border-radius:10px;background:var(--tw-a);border-bottom:6px solid var(--tw-b);color:#fff;font:900 13px/15px Nunito,system-ui,sans-serif;text-align:center;text-shadow:0 1px 1px #0008}
.tw-floor.tw-passed{filter:brightness(1.18)}.tw-floor.tw-top{width:180px;margin-left:-90px;background:#ffc928;border-color:#b07d00}
.tw-flag{position:absolute;bottom:18px;left:128px;width:34px;height:52px}
.tw-friends{position:absolute;top:17px;left:50%;display:flex;transform:translateX(-50%);gap:2px}
.tw-kirpi{position:absolute;width:76px;height:76px;margin-left:-38px;transition:left .5s ease-in-out,bottom .5s cubic-bezier(.3,1.5,.6,1);z-index:2}
.tw-kirpi .mascot{width:76px;height:76px}.tw-hop{animation:tw-hop .5s}.tw-drop{animation:tw-drop .6s}
@keyframes tw-hop{40%{transform:translateY(-34px) scale(1.06,.96)}}@keyframes tw-drop{to{transform:rotate(-360deg)}}
.tw-hud{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;font-weight:900}
.tw-lives{display:flex;gap:4px}.tw-lives .ic{width:26px;height:26px;color:var(--muted);opacity:.45}.tw-lives .ic.on{color:var(--coral);fill:var(--coral);opacity:1}
.tw-panel .stage{min-height:0;padding-top:0}.tw-rules{padding-left:20px;margin:0 0 16px}.tw-rules li{margin:4px 0}
.tw-board{margin-top:18px}.tw-board .leaders li{grid-template-columns:28px minmax(0,1fr) auto}.tw-who{min-width:0;gap:10px!important}
.tw-missed .btn{margin-left:auto}
@media (max-width:760px){.tw-grid{grid-template-columns:minmax(0,1fr);gap:14px}.tw-view{height:236px}.tw-panel .stage{gap:10px}.tw-panel .opts{gap:8px}.tw-panel .opt{min-height:48px;padding:7px 12px}
/* После ошибки прячем лишние варианты: видно и падение Кирпи, и «Дальше» над нижним меню */
.tw-miss .opt:not(.right,.wrong){display:none}#tw-next{scroll-margin-bottom:100px}}
@media (prefers-reduced-motion:reduce){.tw-world,.tw-kirpi{transition:none}.tw-hop,.tw-drop{animation:none}}
</style>`;

const FLAG = '<svg class="tw-flag" viewBox="0 0 34 52" aria-hidden="true"><path d="M5 51V3" stroke="#6b3f22" stroke-width="4" stroke-linecap="round"/><path d="M7 4h24l-7 9 7 9H7z" fill="#ff5a46" stroke="#a32b1c" stroke-width="2" stroke-linejoin="round"/></svg>';
const at = f => 34 + f * STEP; // верх платформы над низом мира

function worldHtml({ xs, theme }) {
  const [a, b] = THEMES[theme], sky = (n, from, to, cls) => Array.from({ length: n }, (_, k) => `<i class="${cls}" style="left:${(k * 37 + 9) % 88}%;bottom:${Math.round(from + (to - from) * k / n)}px"></i>`).join('');
  return `<div class="tw-world" style="--tw-a:${a};--tw-b:${b}">${sky(9, 180, TOP * STEP * .55, 'tw-cloud')}${sky(34, TOP * STEP * .62, TOP * STEP + 200, 'tw-star')}<div class="tw-ground"></div>
    ${xs.slice(1).map((x, k) => `<div class="tw-floor${k + 1 === TOP ? ' tw-top' : ''}" data-f="${k + 1}" style="left:${x}%;bottom:${at(k + 1) - 20}px">${k + 1}${k + 1 === TOP ? FLAG : ''}</div>`).join('')}
    <div class="tw-kirpi"><div class="tw-body">${mascot('happy', 76)}</div></div></div>`;
}

export function renderTower(main) {
  const lang = L(), day = G.today(), shape = towerShape(day, lang.id), plan = towerPlan(lang, day);
  let entry = climbToday(store.state, day, lang.id), counted = true, playing = false, answered = false, streak = 0, timer = 0, friends = null, alive = true;
  let current = null;

  main.innerHTML = `${CSS}<section class="band trainer">
    <div class="train-top"><a class="back" href="#train">${icon('x')} <span>Закончить</span></a><b>Башня слов · ${esc(lang.name)}</b><span></span></div>
    <div class="tw-grid"><div class="tw-view" aria-hidden="true">${worldHtml(shape)}</div>
      <div class="tw-panel"><div class="tw-hud"><span id="tw-floor" role="status"></span><span class="tw-lives" id="tw-lives" role="img"></span></div><div id="tw-stage" class="stage"></div><div id="tw-board" class="tw-board"></div></div></div>
  </section>`;
  const view = $('.tw-view', main), world = $('.tw-world', main), kirpi = $('.tw-kirpi', main), stage = $('#tw-stage', main), board = $('#tw-board', main);

  const place = (move = '') => {
    const c = climbOf(entry);
    kirpi.style.left = `${shape.xs[c.floor]}%`;
    kirpi.style.bottom = `${at(c.floor) - (c.floor ? 6 : 8)}px`;
    const max = world.offsetHeight - view.offsetHeight;
    world.style.transform = `translateY(${Math.max(0, Math.min(max, at(c.floor) - view.offsetHeight * .3))}px)`;
    $$('.tw-floor', world).forEach(p => p.classList.toggle('tw-passed', Number(p.dataset.f) <= c.height));
    const body = $('.tw-body', kirpi);
    body.className = 'tw-body';
    if (move) { void body.offsetWidth; body.classList.add(move); }
    $('#tw-floor', main).textContent = `Этаж ${c.floor} из ${TOP}${c.height > c.floor ? ` · лучший ${c.height}` : ''}`;
    const lives = $('#tw-lives', main);
    lives.innerHTML = Array.from({ length: LIVES }, (_, k) => icon('heart', k < c.lives ? 'on' : '')).join('');
    lives.setAttribute('aria-label', `Осталось жизней: ${c.lives}`);
  };

  const drawBoard = () => {
    if (store.mode !== 'server') {
      board.innerHTML = store.serverAvailable ? '<p class="muted small">С аккаунтом здесь видно, на какой этаж поднялись друзья. <a href="#profile">Войти</a></p>' : '';
      return;
    }
    if (!friends) return;
    const own = climbOf(climbToday(store.state, day, lang.id));
    const rows = [...friends, ...(own.i ? [{ name: store.state.name, h: own.height, me: true }] : [])].sort((a, b) => b.h - a.h);
    board.innerHTML = `<h2>Сегодня в этой башне</h2>${friends.length
      ? `<ol class="leaders">${rows.map((r, k) => `<li class="${r.me ? 'me' : ''}"><span class="pos">${k + 1}</span><span class="tw-who">${avatarHtml(r, 30)}<b>${esc(r.name)}${r.me ? ' (вы)' : ''}</b></span><span class="num">${r.h} ${plural(r.h, 'этаж', 'этажа', 'этажей')}</span></li>`).join('')}</ol>`
      : '<p class="muted small">Друзья сюда ещё не поднимались. <a href="#friends">Позвать друзей</a></p>'}`;
    $$('.tw-friends', world).forEach(el => el.remove());
    for (const f of new Set(friends.map(r => r.h))) {
      const here = friends.filter(r => r.h === f).slice(0, 3);
      $(`[data-f="${f}"]`, world)?.insertAdjacentHTML('beforeend', `<span class="tw-friends">${here.map(r => avatarHtml(r, 24)).join('')}</span>`);
    }
  };
  const loadFriends = async () => {
    if (store.mode !== 'server' || store.offline) return;
    try { friends = (await store.api('GET', `api/friends/tower?day=${day}&lang=${lang.id}`)).friends; if (alive) drawBoard(); } catch {}
  };

  const start = again => {
    if (G.today() !== day) return void (alive && window.dispatchEvent(new Event('hashchange'))); // наступил новый день — и новая башня
    if (again) { counted = false; entry = { i: 0, x: [] }; }
    playing = true; streak = 0;
    markStart(); blip('go'); place(); ask();
  };

  const intro = () => {
    const c = climbOf(entry);
    stage.innerHTML = `<h1>${c.i ? 'Продолжим подъём?' : 'Сегодняшняя башня'}</h1>
      <ul class="tw-rules"><li>Верный ответ поднимает Кирпи на этаж.</li><li>Ошибка сбрасывает на ${FALL} этажа, на третьей подъём окончен.</li><li>Чем выше, тем труднее слова. Всего ${TOP} этажей.</li><li>Завтра башня будет новой. Сегодня она одна для всех, кто учит ${esc(lang.acc)}.</li></ul>
      <button class="btn" id="tw-go">${c.i ? 'Продолжить' : 'Начать подъём'}</button>`;
    $('#tw-go', stage).onclick = () => start(false);
  };

  const ask = () => {
    const q = current = towerQuestion(lang, plan, day, entry.i, themeSets()), toWord = q.field === 'w';
    answered = false;
    stage.className = 'stage';
    stage.innerHTML = `<p class="muted">${counted ? '' : 'Пробный подъём. '}${toWord ? 'Выберите слово' : 'Выберите перевод'}</p>
      ${toWord ? `<div class="big-word">${esc(q.t)}</div>` : `<button class="big-word" id="tw-say"${canSpeak() ? ' title="Послушать"' : ' disabled'}><span${dirAttr()}>${esc(q.w)}</span>${translitHtml(q.w)}${canSpeak() ? icon('sound') : ''}</button>`}
      <div class="opts">${q.opts.map((o, k) => `<button class="opt" data-k="${k}"><i>${k + 1}</i>${toWord ? `<span${dirAttr()}>${esc(o)}</span>${translitHtml(o)}` : esc(o)}</button>`).join('')}</div>`;
    const say = $('#tw-say', stage);
    if (say) say.onclick = () => speak(q.w, store.state.rate);
    $('.opts', stage).onclick = e => { const b = e.target.closest('.opt'); if (b) reply(Number(b.dataset.k)); };
  };

  const reply = k => {
    if (answered) return;
    answered = true;
    const q = current, ok = q.opts[k] === q.right, buttons = $$('.opt', stage);
    entry = answerClimb(entry, ok);
    streak = ok ? streak + 1 : 0;
    buttons.forEach((b, n) => { b.disabled = true; if (q.opts[n] === q.right) b.classList.add('right'); else if (n === k) b.classList.add('wrong'); });
    if (counted) {
      saveClimb(store.state, day, lang.id, entry);
      G.recordAnswer(ok);
      if (ok) G.addXp(G.TRAINING_ANSWER_XP); else { G.bringReviewForward(q.w); store.save(); }
    }
    blip(ok ? (streak % 5 ? 'right' : 'combo') : 'wrong');
    if (ok) rightAnswer(buttons[k], { xp: counted ? G.TRAINING_ANSWER_XP : 0, streak });
    place(ok ? 'tw-hop' : 'tw-drop');
    if (counted) drawBoard();
    const next = climbOf(entry).done ? finish : ask;
    if (ok) { timer = setTimeout(next, 850); return; }
    stage.classList.add('tw-miss');
    stage.insertAdjacentHTML('beforeend', `<div class="feedback bad">${icon('x')}<div><b${dirAttr()}>${esc(q.w)}</b> — ${esc(q.t)}</div><button class="btn" id="tw-next">Дальше</button></div>`);
    const btn = $('#tw-next', stage);
    btn.onclick = next;
    btn.focus({ preventScroll: true });
    btn.scrollIntoView({ block: 'nearest' });
  };

  const result = fresh => {
    const c = climbOf(entry), missed = entry.x.map(i => plan[i]);
    playing = false;
    stage.className = 'stage';
    stage.innerHTML = `<h1>${c.height >= TOP ? 'Вы на вершине!' : `Ваша высота: ${c.height} ${plural(c.height, 'этаж', 'этажа', 'этажей')}`}</h1>
      <p class="lead">${counted ? 'Результат записан. Завтра будет новая башня.' : 'Это был пробный подъём, в зачёт идёт первый за день.'}</p>
      ${fresh && counted ? resultBlock() : ''}
      ${missed.length ? `<ul class="results tw-missed">${missed.map(({ w, t }) => `<li class="bad">${icon('x')}<b${dirAttr()}>${esc(w)}</b><span>${esc(t)}</span>${G.hasWord(w) ? '' : `<button class="btn ghost small" data-add="${esc(w)}">${icon('plus')} В словарь</button>`}</li>`).join('')}</ul>` : ''}
      <div class="row gap"><button class="btn" id="tw-again">Подняться ещё раз</button><a class="btn ghost" href="#train">Другие тренировки</a></div>`;
    $('#tw-again', stage).onclick = () => start(true);
    $$('[data-add]', stage).forEach(b => b.onclick = () => {
      const word = missed.find(m => m.w === b.dataset.add);
      if (G.addWord(word.w, word.t, '', 'tower')) { b.disabled = true; b.innerHTML = `${icon('check')} В словаре`; }
    });
  };
  const finish = () => {
    if (counted) { const total = entry.i, right = total - entry.x.length; G.finishTraining(right, total, 'tower'); }
    result(true);
    drawBoard();
    if (counted) loadFriends();
  };

  const onKey = e => {
    if (!playing || answered || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, textarea')) return;
    const n = Number(e.key);
    if (n >= 1 && n <= current.opts.length) reply(n - 1);
  };
  const onResize = () => place();
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  place();
  climbOf(entry).done ? result(false) : intro();
  drawBoard();
  loadFriends();
  return () => { alive = false; clearTimeout(timer); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
}
