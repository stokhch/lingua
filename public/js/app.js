// Точка входа: маршрутизация по #хэшу, шапка, главная, вход и профиль.
import { fernRow } from './jungle.js';
import { sideScenery, postcard } from './scenery.js';
import { store } from './store.js';
import { DAILY_GOAL_PRESETS, MIN_DAILY_GOAL, normalizeDailyGoal } from './daily-goal.js';
import { esc, $, $$, icon, mascot, toast, modal, plural, setMascotWear, passwordField } from './ui.js';
import { hush, praise } from './speech.js';
import { cheerHtml, pickCheer } from './kirpi-says.js';
import { stopTune } from './holiday-music.js';
import { isRareBadge, rareAttrs } from './kudos.js';
import { badgeArt } from './badge-art.js';
import { badgeSummary } from './badge-summary.js';
import { wearSvg } from './gifts.js';
import { giftOfferCard, bindGiftOffer } from './gift-offer.js';
import { openShop } from './shop.js';
import { COIN } from './fx.js';
import * as G from './game.js';
import { renderDictionary, renderSets, renderSet } from './views/dictionary.js';
import { renderMySet } from './views/mysets.js';
import { renderVerbs } from './views/verbs.js';
import { renderFriends } from './views/friends.js';
import { renderClasses, renderClass, renderJoin, resumeJoin } from './views/teacher.js';
import { renderStudents } from './views/students.js';
import { renderMessages, renderReports, watchUnread, showMyReactions } from './views/messages.js';
import { renderExtension } from './views/extension.js';
import { renderFeed } from './views/feed.js';
import { renderExam } from './views/exam.js';
import { renderCitizenship } from './views/citizenship.js';
import { citizenshipOf, isCitizenshipCourse } from './citizenship.js';
import { pullInbox } from './inbox.js';
import { captureInvite, pendingInvite, inviter, acceptInvite } from './invite.js';
import { rankFor, RANKS } from './ranks.js';
import { renderTrainings, renderTraining } from './views/train.js';
import { renderShelf } from './views/library.js';
import { renderTexts, renderReader, renderGrammar, renderLesson } from './views/learn.js';
import { renderProgress } from './views/progress.js';
import { renderPath } from './views/path.js';
import { renderGrammarTraining, grammarState } from './views/grammar-train.js';
import { grammarPlan } from './grammar-drill.js';
import { satiety, pimLog, canBuyApple, APPLE_PRICE, apple, appleRow, APPLES, plea } from './pim.js';
import { initPim, onRoute, feedHref } from './pimfx.js';
import { initSfx, fanfare, sing, soundOn } from './sfx.js';
import { L, LANGS, switchLang, wordCount, toggleAccent } from './lang.js';
import { repairWords } from './translate.js';
import { flagsFor } from './flags.js';
import { lingvabitCard } from './lingvabit.js';
import { dayPlanHtml } from './views/dayplan.js';
import { renderHolidayCard } from './holiday-card.js';
import { updateSnow } from './snow.js';
import { renderPlacement, placementBanner, myLevel, hasPlacement, levelUpBanner, bindLevelUp } from './views/placement.js';
import { renderTrailLevelCheck } from './views/trail-level-check.js';
import { TRACKS, LEVEL_GUIDE, trackOf } from './trail.js';
import { BOARDS, standing, nudgeText, reminderFor, podium } from './rating.js';
import { avatarHtml, ownAvatar } from './avatar.js';
import { openAvatarEditor } from './avatar-editor.js';
import { reqButton, bindReqButtons } from './friendreq.js';
import { TOP, climbOf, climbToday } from './tower.js';
import { tick as restTick, onBreak, breakLeft, normRest, mmss, canSnooze, snoozeAgainAt, snooze as restSnooze, STUDY_VIEWS, IDLE_MS, TICK_MS, BREAK_MS, SNOOZE_MS } from './rest.js';
import { loadRareExamples } from './rare-examples.js';
import { loadFacts } from './kid-facts.js';
import { initInstall, installCard, fillInstallCard, installSettings, bindInstallSettings } from './install.js';
import { reminderCard, fillReminderCard, reminderSettings, bindReminderSettings, syncReminders } from './notify.js';

const NAV = [
  ['home', 'Главная', 'home'], ['dictionary', 'Словарь', 'dict'], ['sets', 'Наборы', 'sets'],
  ['train', 'Тренировки', 'train'], ['texts', 'Тексты', 'read'], ['grammar', 'Грамматика', 'grammar'],
  ['progress', 'Прогресс', 'chart']
];
// «Гражданство» — только у языков, где есть материалы к экзамену; пункт стоит после «Грамматики»
const navItems = () => citizenshipOf(L().id) ? NAV.flatMap(n => n[0] === 'grammar' ? [n, ['citizenship', 'Гражданство', 'flag']] : [n]) : NAV;
const navHtml = () => navItems().map(([id, t, ic]) => `<a href="#${id}" data-nav="${id}">${icon(ic)}<span>${t}</span></a>`).join('');

const app = $('#app');
let cleanup = null;

function shell() {
  app.innerHTML = `
  <div class="scenery" id="scenery"></div>
  <header class="top">
    <a class="logo" href="#home" aria-label="Лингва — на главную"><img src="icons/icon.svg" width="40" height="40" alt=""><span>Лингва</span></a>
    <nav class="nav" aria-label="Разделы">${navHtml()}</nav>
    <div class="hud">
      <button class="pill sound" id="hud-sound" type="button"></button>
      <button class="pill lang" id="hud-lang" title="Изучаемый язык — сменить" aria-label="Сменить изучаемый язык">${icon('globe')}<b></b></button>
      <a class="pill streak" href="#progress" title="Дней подряд — открыть прогресс">${icon('fire')}<b id="hud-streak">0</b></a>
      <a class="pill xp" id="hud-xpbar" href="#progress" title="Опыт за сегодня / цель — открыть прогресс">${icon('star')}<span class="xb" aria-hidden="true"><i class="xb-fill"></i></span><b id="hud-xp">0</b></a>
      <a class="pill coins" href="#path" id="hud-shop" title="Монетки — за шаги тропы, сундуки и тренировки. Нажмите, чтобы открыть лавку Кирпи и купить подарок" aria-label="Монетки: открыть лавку Кирпи">${COIN}<b id="hud-coins">0</b></a>
      <a class="pill msg" href="#friends" title="Запросы в друзья" id="hud-fr" aria-label="Запросы в друзья" hidden>${icon('heart')}<b>0</b></a>
      <a class="pill msg" href="#feed" title="Лента событий друзей" id="hud-feed" aria-label="Лента событий друзей" hidden>${icon('trophy')}<b>0</b></a>
      <a class="pill msg" href="#messages" title="Сообщения" id="hud-msg" aria-label="Сообщения" hidden>${icon('mail')}<b hidden>0</b></a>
      <a class="avatar av-link" href="#profile" title="Профиль" id="hud-avatar"></a>
      <span class="who" id="hud-who"></span>
      <span class="pill offline" id="hud-offline" role="status" title="Нет интернета. Словарь, тренировки, тексты и уроки работают, прогресс сохранится на устройстве." hidden><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 9.1 4.5 4.5 0 0 0 7 18z"/><path d="M3 3l18 18"/></svg><span>Офлайн</span></span>
      <button class="pill auth-btn" id="hud-auth" hidden></button>
    </div>
  </header>
  <main id="view" tabindex="-1"></main>
  <footer class="foot"><div id="postcard"></div>${fernRow()}<p>Лингва — учебный open-source проект. Озвучка — синтез речи вашего браузера. <span id="sync"></span></p></footer>`;
  sceneLang = null;
  store.on(updateHud);
  $('#hud-lang').onclick = pickLang;
  $('#hud-sound').onclick = toggleSound;
  $('#hud-auth').onclick = authAction;
  $('#hud-shop').onclick = e => { e.preventDefault(); openShop({ onChange: route }); };
  updateHud();
  watchUnread();
}

// ---------- выбор изучаемого языка ----------
function pickLang() {
  modal(`<h2>Какой язык учим?</h2><p class="muted">У каждого языка свой словарь, тексты и уроки. Опыт, стрик и достижения общие.</p>
    <div class="lang-pick">${Object.values(LANGS).map(l => {
      const n = wordCount(l.id);
      return `<button class="lang-opt ${l.id === L().id ? 'on' : ''}" data-l="${l.id}"><span class="lang-top">${flagsFor(l.id)}<span class="code">${l.code}</span></span><b>${l.name}</b><span class="muted">${n ? `${n} ${plural(n, 'слово', 'слова', 'слов')}` : 'словарь пуст'}</span>${l.beta ? `<span class="beta" title="${l.beta}">бета</span>` : ''}</button>`;
    }).join('')}${lingvabitCard()}</div>${Object.values(LANGS).some(l => l.beta) ? `<p class="muted lang-note">Бета — материалы требуют проверки носителем языка.</p>` : ''}`,
  (el, close) => { el.querySelector('.lang-pick').onclick = e => {
    if (e.target.closest('a')) return close(); // Лингвабит открывается в новой вкладке
    const b = e.target.closest('[data-l]'); if (!b) return;
    close();
    if (switchLang(b.dataset.l)) { updateHud(); toast(`Учим: ${L().acc}`); route(); repairWords(); }
  }; });
}

// Кнопки с особыми буквами (.xkeys: турецкие, греческие) вставляют символ в последнее активное поле ввода
let lastInput = null;
document.addEventListener('focusin', e => { if (e.target.matches?.('input:not([type=checkbox]):not([type=radio]), textarea')) lastInput = e.target; });
document.addEventListener('pointerdown', e => { if (e.target.closest('.xkeys button')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('.xkeys button'); if (!b) return;
  const inp = lastInput?.isConnected && !lastInput.disabled ? lastInput : b.closest('form, .stage, .exercise, .clues, .band')?.querySelector('input:not([disabled])');
  if (!inp) return;
  if (b.dataset.ch === '´') { // ударение: меняем гласную перед курсором (в клетке кроссворда — саму букву)
    const at = inp.maxLength === 1 ? inp.value.length : (inp.selectionStart ?? inp.value.length);
    const ch = toggleAccent(inp.value[at - 1]);
    if (ch) { inp.setRangeText(ch, at - 1, at, 'end'); }
  } else if (inp.maxLength === 1) inp.value = b.dataset.ch;
  else { const a = inp.selectionStart ?? inp.value.length, z = inp.selectionEnd ?? a; inp.setRangeText(b.dataset.ch, a, z, 'end'); }
  inp.focus();
  inp.dispatchEvent(new Event('input', { bubbles: true }));
});

let sceneLang = null; // язык, для которого нарисованы пейзажи

async function logoutNow() {
  await store.logout();
  location.hash = '';
  if (store.serverAvailable) renderAuth(); else boot();
}
function authAction() {
  if (store.mode === 'server') logoutNow();
  else { location.hash = ''; renderAuth(); }
}
// Кнопка с динамиком в шапке: выключает и включает все звуки сайта — фанфары, песенку Кирпи,
// его возгласы, праздничную музыку и автоматическую озвучку слов. Кнопки «Прослушать» звучат всегда.
// Выбор хранится в профиле (store.state.mute) — тот же флажок, что в настройках.
function soundBtn() {
  const b = $('#hud-sound'); if (!b) return;
  const on = soundOn();
  b.innerHTML = icon(on ? 'sound' : 'mute');
  b.classList.toggle('off', !on);
  b.setAttribute('aria-pressed', on ? 'false' : 'true');
  b.title = on ? 'Звук включён — нажмите, чтобы выключить' : 'Звук выключен — нажмите, чтобы включить';
  b.setAttribute('aria-label', on ? 'Выключить звук' : 'Включить звук');
}
function toggleSound() {
  const s = store.state; if (!s) return;
  if (s.mute) delete s.mute; else { s.mute = true; hush(); stopTune(); }
  store.save(); soundBtn();
  toast(s.mute ? 'Звук выключен. Слова можно прослушать кнопкой с динамиком' : 'Звук включён');
  if (!s.mute) fanfare('chime');
  const set = $('#settings input[name=sound]'); if (set) set.checked = !s.mute;
}

function updateHud() {
  if (!store.state || !$('#hud-xp')) return;
  soundBtn();
  $('#hud-lang b').textContent = L().code;
  if (sceneLang !== L().id) { sceneLang = L().id; $('#scenery').innerHTML = sideScenery(sceneLang); $('#postcard').innerHTML = postcard(sceneLang); }
  document.body.classList.toggle('no-tts', !L().tts);
  document.body.classList.toggle('rtl-lang', L().dir === 'rtl'); // арабский: тексты и слова справа налево
  document.body.dataset.lang = L().id;
  $('#hud-streak').textContent = G.currentStreak();
  // Шкала опыта: до цели дня она поделена на яблоки Кирпи (близкая цель — следующее яблоко),
  // после цели — шкала до следующего уровня
  const xpNow = G.todayXp(), goal = store.state.goal, bar = $('#hud-xpbar');
  if (xpNow < goal) {
    const step = goal / APPLES, left = Math.ceil(Math.floor(xpNow / step + 1) * step - xpNow);
    $('#hud-xp').textContent = `${xpNow}/${goal}`;
    bar.style.setProperty('--fill', `${(xpNow / goal) * 100}%`);
    bar.title = `Сегодня ${xpNow} из ${goal} XP. Ещё ${left} XP до следующего яблока Кирпи`;
    bar.classList.remove('lvl');
  } else {
    const lv = G.levelInfo();
    $('#hud-xp').textContent = `ур. ${lv.level}`;
    bar.style.setProperty('--fill', `${lv.pct}%`);
    bar.title = `Цель дня выполнена! До уровня ${lv.level + 1} ещё ${lv.need - lv.into} XP`;
    bar.classList.add('lvl');
  }
  if (bar.dataset.v && bar.dataset.v !== String(xpNow)) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
  bar.dataset.v = xpNow;
  $('#hud-coins').textContent = store.state.coins || 0;
  const av = avatarHtml(myPerson(), 34);
  if ($('#hud-avatar').dataset.av !== av) { $('#hud-avatar').innerHTML = av; $('#hud-avatar').dataset.av = av; }
  $('#hud-avatar').title = `Профиль · ${rankFor(G.levelInfo().level).title}`;
  // Вход / выход всегда на виду в шапке
  const authed = store.mode === 'server', btn = $('#hud-auth');
  btn.hidden = !authed && !store.serverAvailable;
  btn.className = `pill auth-btn ${authed ? 'out' : 'in'}`;
  btn.innerHTML = authed ? `${icon('logout')}<span>Выйти</span>` : `${icon('login')}<span>Войти</span>`;
  btn.title = authed ? `Вы вошли как ${store.user?.email || store.state.name} — выйти` : 'Войти или создать аккаунт: прогресс сохранится на сервере';
  btn.setAttribute('aria-label', authed ? 'Выйти из аккаунта' : 'Войти или зарегистрироваться');
  const off = isOffline();
  $('#hud-offline').hidden = !off;
  $('#hud-offline').title = off && store.unsynced ? 'Нет интернета. Прогресс сохранён на устройстве и отправится, когда появится связь.' : 'Нет интернета. Словарь, тренировки, тексты и уроки работают, рейтинг и сообщения — нет.';
  $('#hud-who').textContent = authed ? store.state.name || store.user?.email || '' : 'Гость';
  const sync = $('#sync');
  sync.textContent = store.mode === 'server'
    ? ({ saved: 'Прогресс сохранён в аккаунте.', saving: 'Сохраняем…', offline: 'Нет интернета — прогресс сохранён на этом устройстве и отправится, когда появится связь.', error: 'Не удалось сохранить прогресс в аккаунте — попробуйте войти заново.' })[store.syncState]
    : 'Режим без регистрации: прогресс хранится в этом браузере.';
}

// Без интернета: аккаунт ждёт связи с сервером, или браузер сам говорит, что сети нет
const isOffline = () => store.offline || navigator.onLine === false;
// Разделы, которым нужен сервер: друзья, рейтинг, сообщения, классы
const ONLINE_ONLY = new Set(['friends', 'classes', 'class', 'join', 'students', 'messages', 'reports', 'extension', 'feed', 'contests', 'passwords']);
function renderOffline(main) {
  main.innerHTML = `<section class="band narrow"><div class="empty">${mascot('calm', 110)}<h1>Нужен интернет</h1><p>Рейтинг, друзья, сообщения и классы работают только онлайн. Без сети можно учить слова, тренироваться, читать тексты и проходить уроки грамматики — прогресс сохранится на устройстве и отправится, когда появится связь.</p><div class="row gap"><a class="btn" href="#train">Тренировки</a><a class="btn ghost" href="#texts">Тексты</a></div></div></section>`;
}
let offlineShown = false;
window.addEventListener('lingva:connection', () => { if (offlineShown && !isOffline() && $('#view')) route(); });
window.addEventListener('online', () => { if (offlineShown && $('#view')) setTimeout(() => !isOffline() && route(), 300); });

// «Конкурсы» видит только владелец сайта, поэтому остальным этот модуль не загружаем
function renderContestsLazy(main) {
  let stop = null, left = false;
  main.innerHTML = '<section class="band"><h1>Конкурсы</h1><p class="muted">Загрузка…</p></section>';
  import('./views/contests.js').then(m => { if (!left) stop = m.renderContests(main); })
    .catch(() => { if (!left) main.innerHTML = '<section class="band"><h1>Конкурсы</h1><p>Не удалось загрузить страницу. Обновите её ещё раз.</p></section>'; });
  return () => { left = true; stop?.(); };
}

// Тренировка окончаний нужна только в карачаево-балкарском — загружаем, когда её открывают
function renderEndingsLazy(main) {
  let stop = null, left = false;
  main.innerHTML = '<section class="band narrow"><p class="muted">Загрузка…</p></section>';
  import('./views/krc-endings.js').then(m => { if (!left) stop = m.renderKrcEndings(main); })
    .catch(() => { if (!left) main.innerHTML = '<section class="band narrow"><h1>Собери окончание</h1><p>Не удалось загрузить тренировку. Проверьте интернет и откройте её ещё раз.</p><a class="btn" href="#train">Тренировки</a></section>'; });
  return () => { left = true; stop?.(); };
}

// Сад слов: рисунки растений нужны только на его странице, поэтому загружаем их, когда её открывают
function renderGardenLazy(main) {
  let left = false;
  main.innerHTML = '<section class="band"><h1>Сад слов</h1><p class="muted">Загрузка…</p></section>';
  import('./views/garden.js').then(m => { if (!left) m.renderGarden(main); })
    .catch(() => { if (!left) main.innerHTML = '<section class="band"><h1>Сад слов</h1><p>Не удалось загрузить сад. Проверьте интернет и откройте его ещё раз.</p></section>'; });
  return () => { left = true; };
}

// Башня слов: сцена и вопросы нужны только на её странице
function renderTowerLazy(main) {
  let stop = null, left = false;
  main.innerHTML = '<section class="band"><h1>Башня слов</h1><p class="muted">Загрузка…</p></section>';
  import('./views/tower.js').then(m => { if (!left) stop = m.renderTower(main); })
    .catch(() => { if (!left) main.innerHTML = '<section class="band"><h1>Башня слов</h1><p>Не удалось загрузить башню. Проверьте интернет и откройте её ещё раз.</p></section>'; });
  return () => { left = true; stop?.(); };
}

function route() {
  const raw = location.hash.slice(1) || 'home';
  const [view, ...rest] = raw.split('-');
  const param = rest.join('-');
  cleanup?.(); cleanup = null;
  setMascotWear(wearSvg(store.state?.kirpiWear));
  const main = $('#view');
  const nav = $('.nav'); if (nav && nav.dataset.lang !== L().id) { nav.innerHTML = navHtml(); nav.dataset.lang = L().id; }
  // урок или итоговый тест курса из раздела «Гражданство» подсвечивает этот раздел, а не грамматику
  const czCourse = view === 'lesson' ? L().ALL_LESSONS.find(l => l.id === param)?.course : view === 'exam' ? param.replace(/-cert$/, '') : '';
  const learnNav = czCourse && isCitizenshipCourse(L().id, czCourse) ? 'citizenship' : 'grammar';
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === view || (['set', 'myset', 'verbs'].includes(view) && a.dataset.nav === 'sets') || (['read', 'shelf'].includes(view) && a.dataset.nav === 'texts') || (['lesson', 'exam', 'gtrain'].includes(view) && a.dataset.nav === learnNav) || (view === 'tower' && a.dataset.nav === 'train') || (['path', 'garden', 'contests'].includes(view) && a.dataset.nav === 'progress')));
  offlineShown = isOffline() && (ONLINE_ONLY.has(view) || raw === 'profile-leaders');
  curView = view;
  updateSnow(view, store.state);
  if (offlineShown) { renderOffline(main); main.focus({ preventScroll: true }); return; }
  if (STUDY_VIEWS.has(view) && onBreak(readRest())) { cleanup = renderBreak(main); main.focus({ preventScroll: true }); window.scrollTo(0, 0); return; }
  const views = {
    home: () => renderHome(main),
    dictionary: () => renderDictionary(main),
    sets: () => renderSets(main),
    set: () => renderSet(main, param),
    myset: () => renderMySet(main, param),
    verbs: () => renderVerbs(main),
    friends: () => renderFriends(main),
    classes: () => renderClasses(main),
    class: () => renderClass(main, param),
    join: () => renderJoin(main, param),
    students: () => renderStudents(main),
    messages: () => renderMessages(main, param),
    reports: () => renderReports(main),
    ...(store.user?.owner ? { contests: () => renderContestsLazy(main), passwords: () => { import('./views/passwords.js').then(m => { if (curView === 'passwords') m.renderPasswords(main); }, () => toast('Нет связи с сервером. Проверьте интернет.')); } } : {}),
    feed: () => renderFeed(main, param),
    extension: () => renderExtension(main),
    exam: () => renderExam(main, param),
    // #train-cards — из старых ссылок и сохранённых планов дня: повторение теперь в «Напиши слово»
    train: () => (param === 'cards' ? location.replace('#train-tw') : param === 'endings' && L().id === 'krc' ? renderEndingsLazy(main) : param ? renderTraining(main, param) : renderTrainings(main)),
    texts: () => renderTexts(main),
    shelf: () => renderShelf(main, param),
    read: () => renderReader(main, param),
    grammar: () => renderGrammar(main),
    citizenship: () => renderCitizenship(main),
    lesson: () => renderLesson(main, param),
    gtrain: () => renderGrammarTraining(main, param),
    profile: () => renderProfile(main, param),
    progress: () => renderProgress(main),
    path: () => renderPath(main),
    garden: () => renderGardenLazy(main),
    tower: () => renderTowerLazy(main),
    test: () => param === 'trail' ? renderTrailLevelCheck(main) : renderPlacement(main)
  };
  cleanup = (views[view] || views.home)() || null;
  onRoute(views[view] ? view : 'home', param);
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (view.startsWith('train')) loadFacts(L(), myLevel());
  // Примеры к словам докачиваются по уровням, только если такие слова учат. Уже начатую тренировку не перерисовываем
  loadRareExamples(L(), store.state?.words).then(added => {
    if (added && (location.hash === '#train' || (location.hash === '#train-ctx' && !$('#stage', main)))) route();
  });
}

// ---------- перерыв: после часа занятий — 10 минут отдыха ----------
const LS_REST = 'lingva-rest';
let curView = 'home', restInput = Date.now();
const readRest = () => { try { return normRest(JSON.parse(lsGet(LS_REST) || '{}')); } catch { return normRest(null); } };

const SNOOZE_LABEL = `Отложить на ${SNOOZE_MS / 60000} минут`;
const BREAK_TIP = 'Глазам полезно отдохнуть от экрана, а телу — сменить позу. Посмотрите вдаль, а если удобно, потянитесь или немного пройдитесь.';
const hhmm = t => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
// Отложить перерыв (не чаще раза в два часа). true — получилось
function snoozeBreak() {
  const r = readRest(), now = Date.now();
  if (!canSnooze(r, now)) return false;
  lsSet(LS_REST, JSON.stringify(restSnooze(r, now)));
  toast(`Перерыв отложен на ${SNOOZE_MS / 60000} минут — заканчивайте спокойно`, 'goal');
  return true;
}
const snoozeNote = r => { const at = snoozeAgainAt(r); return at ? `<p class="muted small">Отложить перерыв снова можно будет после ${hhmm(at)}.</p>` : ''; };

function renderBreak(main) {
  const r0 = readRest();
  main.innerHTML = `<section class="band narrow"><div class="empty rest">${mascot('calm', 120)}<h1>Пора отдохнуть</h1>
    <p>Час занятий позади. ${BREAK_TIP}</p>
    <p class="muted small">Уроки и тренировки откроются, когда закончится отсчёт.</p>
    <p class="rest-left" role="timer" aria-live="off"><b id="rest-left">${mmss(breakLeft(r0))}</b></p>
    <div class="row gap">${canSnooze(r0) ? `<button class="btn" type="button" id="rest-snooze">${SNOOZE_LABEL}</button>` : ''}<a class="btn ghost" href="#home">На главную</a><a class="btn ghost" href="#dictionary">Словарь</a></div>${snoozeNote(r0)}</div></section>`;
  $('#rest-snooze')?.addEventListener('click', () => { if (snoozeBreak()) route(); });
  const t = setInterval(() => {
    const left = breakLeft(readRest()), el = $('#rest-left');
    if (el) el.textContent = mmss(left);
    if (left <= 0) { clearInterval(t); toast('Перерыв окончен — можно продолжать!', 'goal'); route(); }
  }, 1000);
  return () => clearInterval(t);
}

// Час набрался посреди урока: не обрываем его сразу, а спрашиваем — отдохнуть сейчас или отложить.
// Урок остаётся на экране под окном; если отложили — продолжается с того же места.
function askBreak() {
  const r = readRest();
  if (!canSnooze(r)) { route(); return; }
  let snoozed = false;
  modal(`<div class="rest">${mascot('calm', 90)}<h2>Час занятий позади</h2>
    <p>Пора сделать перерыв на ${BREAK_MS / 60000} минут. ${BREAK_TIP}</p>
    <p class="muted small">Если хочется закончить упражнение, перерыв можно отложить на ${SNOOZE_MS / 60000} минут. Откладывать можно раз в два часа.</p>
    <div class="row gap"><button class="btn" type="button" data-snooze>${SNOOZE_LABEL}</button><button class="btn ghost" type="button" data-close>Отдохнуть сейчас</button></div></div>`,
  (box, close) => box.querySelector('[data-snooze]').addEventListener('click', () => { snoozed = snoozeBreak(); close(); }),
  () => { if (!snoozed) route(); });
}

function watchStudyTime() {
  ['pointerdown', 'keydown', 'input'].forEach(e => window.addEventListener(e, () => { restInput = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    const now = Date.now();
    const active = STUDY_VIEWS.has(curView) && document.visibilityState !== 'hidden' && now - restInput < IDLE_MS;
    const r = restTick(readRest(), { now, active });
    const { started, ...save } = r;
    lsSet(LS_REST, JSON.stringify(save));
    if (started) {
      if (STUDY_VIEWS.has(curView)) askBreak();
      else toast(`Час занятий позади — перерыв ${BREAK_MS / 60000} минут`, 'level');
    }
  }, TICK_MS);
}

// Кирпи чередует короткую реплику с двумя песенками. Повторный тап не перебивает его.
let kirpiTaps = 0;
function bindKirpiTap(pic, mood) {
  if (!pic) return;
  let busy = false;
  const go = () => {
    if (busy) return;
    busy = true;
    if (kirpiTaps++ % 3 === 0) {
      const lang = L().id, line = pickCheer('tap', lang);
      const bubble = $('.kirpi-tap-say', pic);
      bubble.innerHTML = cheerHtml(line, lang);
      if (soundOn()) praise(line.t);
      setTimeout(() => { bubble.textContent = ''; busy = false; }, 3200);
      return;
    }
    const svg = pic.querySelector('.mascot');
    const len = sing();
    if (!soundOn()) toast('Звук выключен — Кирпи поёт беззвучно');
    if (svg) svg.outerHTML = mascot('sing', 150);
    pic.classList.add('singing');
    const notes = [];
    for (let i = 0; i < 7; i++) {
      const n = document.createElement('span');
      n.className = 'sing-note'; n.setAttribute('aria-hidden', 'true');
      n.textContent = i % 3 ? '♪' : '♫';
      n.style.cssText = `--x:${(i % 2 ? 1 : -1) * (14 + (i * 9) % 30)}px;left:${48 + (i % 2 ? 14 : -14)}%;animation-delay:${(i * len / 8).toFixed(2)}s`;
      pic.append(n); notes.push(n);
    }
    setTimeout(() => {
      pic.classList.remove('singing');
      notes.forEach(n => n.remove());
      const cur = pic.querySelector('.mascot');
      if (cur) cur.outerHTML = mascot(mood, 150);
      busy = false;
    }, len * 1000 + 600);
  };
  pic.addEventListener('click', go);
  pic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
}

// ---------- Главная ----------
const HOME_STARS = [
  [9, 5, 5, 2.4], [28, 7, 11, 0.8], [43, 3, 5, 4.2], [57, 8, 8, 1.5],
  [8, 17, 17, 0], [17, 12, 4, 2.9], [24, 21, 7, 1.3], [38, 19, 3, 4.6],
  [5, 32, 5, 3.4], [19, 36, 9, 0.5], [46, 28, 6, 2.1], [61, 18, 5, 3.5],
  [69, 26, 6, 4.4], [76, 32, 14, 2.6], [87, 25, 4, 1.1], [94, 31, 7, 3.8],
  [4, 48, 10, 4.2], [12, 43, 4, 1.6], [30, 46, 7, 3.2], [83, 41, 5, 0.6],
  [91, 48, 4, 2.7], [95, 55, 16, 0.9], [8, 61, 6, 2.8], [20, 66, 4, 4.5],
  [5, 76, 8, 1.9], [71, 67, 8, 2.2], [88, 70, 5, 3.7], [93, 79, 7, 1.2],
  [10, 92, 12, 1.7], [28, 95, 4, 3.9], [63, 91, 6, 4.3], [82, 93, 15, 2.5]
];

function renderHome(main) {
  const plan = dayPlanHtml(); // первым: награды за выполненные задания должны попасть в счётчики ниже
  const s = store.state, c = G.counts(), lv = G.levelInfo(), tx = G.todayXp();
  const { TEXTS, SET_INFO, firstSet } = L();
  const goalPct = Math.min(100, Math.round((tx / s.goal) * 100));
  const pim = satiety(pimLog(s.xpLog, s.applesBought, s.goal), s.goal), mood = pim.mood;
  const fresh = G.freshTexts(TEXTS), nextText = fresh.find(t => !s.readTexts[t.id]) || fresh[0] || TEXTS[0];
  const ready = c.new + c.learning;
  const due = G.dueWords().length;
  const { lessons, g, track } = grammarState(), gp = grammarPlan(lessons, g, Date.now(), track);
  const R = 70, CIRC = 2 * Math.PI * R;
  main.innerHTML = `${levelUpBanner()}
  <section class="hero festive-home">
    <div class="home-stars" aria-hidden="true">${HOME_STARS.map(([x, y, size, delay]) => `<i style="--star-x:${x}%;--star-y:${y}%;--star-size:${size}px;--star-delay:-${delay}s"></i>`).join('')}</div>
    <div class="hero-pic pim-${pim.state}" role="button" tabindex="0" title="Нажмите — Кирпи заговорит или споёт" aria-label="Ёжик Кирпи: нажмите, чтобы услышать реплику или песенку">
      <svg class="ring" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="${R}" class="ring-bg"/><circle cx="90" cy="90" r="${R}" class="ring-fg" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC * (1 - goalPct / 100)}"/></svg>
      ${mascot(mood, 150)}${pim.state === 'hungry' || pim.state === 'starving' ? '<span class="rumble" aria-hidden="true">урр…</span>' : ''}
      <span class="kirpi-tap-say" role="status"></span>
    </div>
    <div class="hero-text">
      <h1>${tx > 0 || pim.state === 'starving' ? pim.title : 'Привет, ' + esc(s.name) + '!'}</h1>
      <p class="lang-line">Учим ${L().acc} · ${myLevel() ? `<a href="#test" title="Тест на уровень">уровень ${myLevel()}</a> · ` : ''}<button class="link" id="home-lang">сменить язык</button></p>${L().beta ? `<p class="beta-note">${L().beta}. Озвучки для этого языка в браузерах нет.</p>` : ''}
      <a class="feed" href="#progress" title="Сытость Кирпи — подробнее на странице «Прогресс»"><span class="apples">${appleRow(pim)}</span><span>${pim.apples} из ${APPLES} яблок</span></a>
      <div class="hero-bubble st-${pim.state}"><p>${esc(plea(pim, new Date(), 'home'))}</p>${pim.xp < s.goal ? `<div class="row gap"><a class="btn feed-btn" href="${feedHref()}">${icon('heart')} Покормить Кирпи</a>${canBuyApple(s.coins, pim) ? `<button class="btn ghost buy-apple" id="buy-apple" title="Яблоко в миску Кирпи за ${APPLE_PRICE} монеток. Опыт за него не начисляется">${apple(1, 22)} Яблоко за ${COIN} ${APPLE_PRICE}</button>` : ''}<span>до полной миски — <b>${pim.left} XP</b></span></div>` : ''}</div>
      <div class="stat-row">
        <div class="stat"><b>${G.currentStreak()}</b><span>${plural(G.currentStreak(), 'день', 'дня', 'дней')} подряд</span></div>
        <div class="stat"><b>${lv.level}</b><span>уровень</span><i class="bar"><i style="width:${lv.pct}%"></i></i></div>
        <div class="stat"><b>${s.xp}</b><span>XP всего</span></div>
      </div>
    </div>
  </section>
  <div id="home-holiday"></div>
  ${giftOfferCard()}
  ${plan}
  ${homeTower()}
  ${homeGarden(c, due)}
  <section class="band" id="home-rating" hidden></section>
  ${placementBanner()}
  ${levelGuideHtml(myLevel())}
  ${installCard()}
  ${reminderCard()}
  <section class="band">
    <div class="grid-3 grid-4">
      <a class="action primary" href="${due ? '#train-tw' : '#train'}">
        ${icon('cards')}<div><b>${due ? `Повторить ${due} ${plural(due, 'слово', 'слова', 'слов')}` : 'Тренировки'}</b><span>${due ? 'Слова, которые пора вспомнить' : ready ? `${ready} ${plural(ready, 'слово ждёт', 'слова ждут', 'слов ждут')} тренировки` : 'Добавьте слова, чтобы начать'}</span></div>
      </a>
      <a class="action" href="#read-${nextText.id}">${icon('read')}<div><b>${esc(nextText.title)}</b><span>${nextText.level} · ${esc(nextText.topic)}</span></div></a>
      <a class="action" href="${gp.href}">${icon('grammar')}<div><b>${gp.kind === 'review' ? `Повторить ${gp.count} ${plural(gp.count, 'правило', 'правила', 'правил')}` : gp.kind === 'lesson' ? esc(gp.lesson.title) : 'Грамматика вперемешку'}</b><span>${gp.kind === 'review' ? `Грамматика · ${esc(gp.lesson.title)}${gp.count > 1 ? ' и др.' : ''}` : gp.kind === 'lesson' ? `Грамматика · ${g[gp.lesson.id] ? 'урок не сдан — попробуйте ещё раз' : 'следующий урок'}` : `Подтянуть: ${esc(gp.lesson.title)}`}</span></div></a>
      <a class="action" href="#sets">${icon('sets')}<div><b>Наборы слов</b><span>${Object.keys(SET_INFO).length} тем — добавьте в словарь одним кликом</span></div></a>
    </div>
  </section>
  ${homeBadges()}
  <section class="band">
    <h2>Мой словарь</h2>
    <div class="dict-meter">
      ${[['new', 'Новые'], ['learning', 'Изучаются'], ['learned', 'Изучены'], ['due', 'На повторение']].map(([k, t]) => `<a href="#dictionary" class="m ${k}"><b>${k === 'due' ? due : c[k]}</b><span>${t}</span></a>`).join('')}
    </div>
    ${c.total === 0 ? `<div class="empty"><p>В словаре пока пусто. Начните с набора «${SET_INFO[firstSet].title}» или откройте текст и нажимайте на незнакомые слова.</p><a class="btn" href="#set-${firstSet}">Открыть набор</a></div>` : ''}
  </section>`;
  $('#home-lang').onclick = pickLang;
  bindLevelUp(main, () => renderHome(main));
  bindKirpiTap($('.hero-pic'), mood);
  renderHolidayCard($('#home-holiday', main));
  bindGiftOffer(main, () => renderHome(main), () => openShop({ onChange: () => renderHome(main) }));
  $('#buy-apple') && ($('#buy-apple').onclick = () => {
    if (!G.buyApple()) return toast(`Нужно ${APPLE_PRICE} монеток`);
    fanfare('step'); toast('Кирпи хрумкает яблоко. Спасибо!', 'xp');
    renderHome(main);
  });
  fillHomeRating();
  fillReminderCard();
  return fillInstallCard();
}

// Вход в башню слов: каждый день новая (views/tower.js)
function homeTower() {
  const c = climbOf(climbToday(store.state, G.today(), L().id));
  const text = c.done ? `Сегодня вы поднялись на ${c.height}-й этаж. Завтра будет новая башня.` : c.i ? `Вы на ${c.floor}-м этаже, осталось жизней: ${c.lives}.` : `Сегодня новая: ${TOP} этажей и три жизни.`;
  return `<section class="band gift-offer quiet home-tower">
    <svg width="44" height="52" viewBox="0 0 44 52" aria-hidden="true"><g stroke-width="2" stroke-linejoin="round"><g fill="#f08a4b" stroke="#b5531c"><rect x="4" y="42" width="24" height="7" rx="3"/><rect x="17" y="30" width="23" height="7" rx="3"/><rect x="6" y="18" width="20" height="7" rx="3"/></g><path d="M20 17V3" stroke="#6b3f22"/><path d="M21 3h15l-4 5 4 5H21z" fill="#ff5a46" stroke="#a32b1c"/></g></svg>
    <div class="go-text"><b>Башня слов</b><span>${text}</span></div>
    <div class="row-btns"><a class="btn ghost" href="#tower">${c.done ? 'Кто выше?' : c.i ? 'Продолжить' : 'Подняться'}</a></div>
  </section>`;
}

// Вход в сад слов: выученные слова растут там растениями (views/garden.js)
function homeGarden(c, due) {
  const grown = c.learned + c.due;
  return `<section class="band gift-offer quiet home-garden">
    <svg width="44" height="52" viewBox="0 0 44 52" aria-hidden="true"><ellipse cx="22" cy="47" rx="16" ry="4" fill="#7b4e2b"/><path d="M22 46V22M22 40q10-1 12-9-10 0-12 9zm0-4Q12 35 10 27q10 0 12 9z" fill="#4fa64a" stroke="#2c7137" stroke-width="2"/><g fill="#f07fb6">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="22" cy="7" rx="5" ry="6" transform="rotate(${a} 22 14)"/>`).join('')}</g><circle cx="22" cy="14" r="4" fill="#ffd34d"/></svg>
    <div class="go-text"><b>Сад слов</b><span>${!grown ? 'Каждое выученное слово станет растением.' : due ? `${due} ${plural(due, 'растение просит', 'растения просят', 'растений просят')} воды` : 'Все растения политы и растут.'}</span></div>
    <div class="row-btns"><a class="btn ghost" href="#garden">Открыть сад</a></div>
  </section>`;
}

// Кратко о достижениях на главной: полученные значки в один ряд (новые сначала), каждый ведёт в профиль
function homeBadges() {
  const s = store.state, { got, total, recent } = badgeSummary(G.BADGES, s.badges, Infinity);
  return `<section class="band home-badges">
    <div class="sec-head"><h2>Достижения <small>${got} из ${total}</small></h2><a class="link" href="#profile-badges">Все достижения</a></div>
    ${got ? `<div class="hb-row">${recent.map(b => `<a class="hb" href="#profile-badges" title="${esc(`${b.title}: ${G.badgeTime(s.badges[b.id])}`)}" aria-label="${esc(b.title)}">${badgeArt(b.id)}</a>`).join('')}</div>` : '<p class="muted small">Пока нет — первое даётся за первое слово в словаре.</p>'}
  </section>`;
}

// Пояснение к уровням на главной: что умеет ученик на каждой тропе и сколько слов примерно нужно знать
function levelGuideHtml(level) {
  const mine = trackOf(level);
  return `<section class="band level-guide">
    <h2>Что означают уровни</h2>
    <p class="muted">Уровни идут по европейской шкале CEFR — от A0 (с нуля) до C1. У каждого уровня в Лингве своя тропа.</p>
    <div class="lg-grid">${TRACKS.map(t => { const g = LEVEL_GUIDE[t.id]; return `<div class="lg-card${t.id === mine ? ' mine' : ''}">
      <div class="lg-head"><b>${t.label}</b><span>${t.name}${t.id === mine ? ' · ваш уровень' : ''}</span></div>
      <p>${g.can}</p>
      <p class="lg-words"><b>${g.words}</b> слов${g.detail ? `<small>${g.detail}</small>` : ''}</p></div>`; }).join('')}</div>
    <p class="muted small">Число слов — примерная оценка: шкала CEFR не задаёт точного объёма словаря, и разные исследования дают разные цифры. Имеются в виду слова, которые вы узнаёте при чтении и на слух; в речи обычно используется меньше.</p>
  </section>`;
}

// ---------- Вход и регистрация ----------
function renderAuth() {
  updateSnow('auth', store.state);
  app.innerHTML = `
  <div class="auth">
    <div class="auth-pic festive-home"><img class="auth-icon" src="icons/icon.svg" width="164" height="164" alt=""><h1>Лингва</h1><p>Новый язык за 15 минут в день. Шесть языков, от английского до карачаево-балкарского: личный словарь, тренировки, тексты и грамматика.</p></div>
    <form class="auth-form" id="auth-form" novalidate>
      <p class="invite-note" id="invite-note" hidden></p>
      <div class="tabs" role="tablist"><button type="button" class="on" data-k="login">Вход</button><button type="button" data-k="register">Регистрация</button></div>
      <label class="reg-only" hidden>Имя<input name="name" autocomplete="nickname" maxlength="40"></label>
      <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
      ${passwordField('Пароль', 'password', 'autocomplete="current-password"')}
      <p class="err" id="auth-err" role="alert"></p>
      <button class="btn big" type="submit" id="auth-submit">Войти</button>
      ${store.canResetPassword ? '<button class="link" type="button" id="forgot">Забыли пароль?</button>' : ''}
      <button class="btn ghost" type="button" id="guest">Попробовать без регистрации</button>
    </form>
  </div>`;
  let kind = 'login';
  $$('.tabs button').forEach(b => b.onclick = () => {
    kind = b.dataset.k; $$('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    $('.reg-only').hidden = kind !== 'register';
    if ($('#forgot')) $('#forgot').hidden = kind !== 'login';
    $('#auth-submit').textContent = kind === 'login' ? 'Войти' : 'Создать аккаунт';
  });
  // Открыли ссылку-приглашение: показываем, кто зовёт, и сразу предлагаем регистрацию
  if (pendingInvite()) inviter().then(name => {
    const note = $('#invite-note'); if (!name || !note) return;
    note.innerHTML = `${icon('heart')}<span><b>${esc(name)}</b> приглашает вас в Лингву. Войдите или создайте аккаунт — и вы сразу станете друзьями.</span>`;
    note.hidden = false;
    $('.tabs [data-k="register"]').click();
  });
  $('#auth-form').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    $('#auth-err').textContent = '';
    try { await store.auth(kind, Object.fromEntries(f)); start(); }
    catch (err) { $('#auth-err').textContent = err.message; }
  };
  $('#guest').onclick = () => { store.startLocal(); start(); };
  if ($('#forgot')) $('#forgot').onclick = () => openForgot($('#auth-form').elements.email.value);
}

// Забытый пароль (views/password.js): экран занимает место формы входа
const passwordView = show => import('./views/password.js').then(show, () => toast('Нет связи с сервером. Проверьте интернет.'));
const openForgot = (email = '') => passwordView(v => v.renderForgot($('#auth-form'), email, renderAuth));

// Ссылка из письма: https://сайт/#reset-КОД. Код сразу убираем из адреса, чтобы он не остался в истории
function takeResetToken() {
  const token = location.hash.match(/^#reset-([0-9a-f]{64})$/)?.[1];
  if (token) history.replaceState(null, '', location.pathname + location.search);
  return token;
}
function openNewPassword(token, back) {
  renderAuth();
  passwordView(v => v.renderNewPassword($('#auth-form'), token, { done: start, back, forgot: () => openForgot() }));
}

// Я сам: имя и аватарка из прогресса (фото — сразу data-URL, без запроса к серверу)
const myPerson = () => ({ name: store.state.name, avatar: ownAvatar(store.state.avatar) });

// ---------- Профиль ----------
function renderProfile(main, param = '') {
  const s = store.state, lv = G.levelInfo();
  const goals = [...new Set([...DAILY_GOAL_PRESETS, s.goal])].sort((a, b) => a - b);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000); return { d, xp: s.xpLog[G.today(d)] || 0 }; });
  const max = Math.max(s.goal, ...days.map(x => x.xp));
  const acc = s.stats.answers ? Math.round((s.stats.correct / s.stats.answers) * 100) : 0;
  main.innerHTML = `
  <section class="band">
    <div class="profile-head">
      <button class="avatar-edit" id="ava-edit" title="Изменить аватарку" aria-label="Изменить аватарку">${avatarHtml(myPerson(), 96)}<span class="ae-pen">${icon('pen')}</span></button>
      <div><h1>${esc(s.name)}</h1>${(() => { const r = rankFor(lv.level); return `<button class="rank" id="rank" title="Все звания">${icon('trophy')}<b>${r.title}</b></button>${r.next ? `<p class="muted small">До звания «${r.next.title}» — ${r.next.from - lv.level} ${plural(r.next.from - lv.level, 'уровень', 'уровня', 'уровней')}</p>` : ''}`; })()}<p class="muted">${store.mode === 'server' ? esc(store.user?.email) : 'Режим без регистрации'}</p>
      ${hasPlacement() ? `<p class="muted">${L().name}: ${myLevel() ? `уровень <b>${myLevel()}</b> · ` : ''}<a href="#test">${myLevel() ? 'пройти тест заново' : 'определить уровень'}</a></p>` : ''}
      <div class="level"><b>Уровень ${lv.level}</b><i class="bar"><i style="width:${lv.pct}%"></i></i><span>${lv.into} / ${lv.need} XP</span></div></div>
    </div>
    <div class="stat-row wide">
      <div class="stat"><b>${s.xp}</b><span>XP всего</span></div>
      <div class="stat"><b>${G.currentStreak()}</b><span>стрик (рекорд ${s.bestStreak})</span></div>
      <div class="stat"><b>${G.counts().trained}</b><span>слов изучено</span></div>
      <div class="stat"><b>${acc}%</b><span>верных ответов</span></div>
    </div>
  </section>
  <section class="band" id="leaders"></section>
  <section class="band">
    <div class="sec-head"><h2>Опыт за две недели</h2><a class="link" href="#progress">Вся статистика</a></div>
    <div class="xp-chart" role="img" aria-label="XP по дням">
      ${days.map(x => `<div class="col ${x.xp >= s.goal ? 'hit' : ''}" title="${x.d.toLocaleDateString('ru-RU')}: ${x.xp} XP"><i style="height:${Math.round((x.xp / max) * 100)}%"></i><span>${x.d.getDate()}</span></div>`).join('')}
      <div class="goal-line" style="bottom:calc(${(s.goal / max).toFixed(3)} * (100% - 22px) + 22px)"><span>цель ${s.goal}</span></div>
    </div>
  </section>
  <section class="band" id="my-badges">
    <h2>Достижения</h2>${store.mode === 'server' ? `<p class="muted small">Друзья и одноклассники могут отмечать ваши достижения реакциями ❤️ 👍 🔥 👏 🎉 ⭐ — они появятся здесь.</p>` : ''}
    <div class="badges">${G.BADGES.map(b => `<div class="badge ${s.badges[b.id] ? 'got' : ''}" data-badge-id="${b.id}"${rareAttrs(b.id)}>${badgeArt(b.id)}${isRareBadge(b.id) ? '<i class="rare-tag">редкое</i>' : ''}<b>${b.title}</b><span>${b.desc}</span>${s.badges[b.id] ? `<time class="got-at">${G.badgeTime(s.badges[b.id])}</time>` : ''}</div>`).join('')}</div>
  </section>
  ${installSettings()}
  ${reminderSettings()}
  <section class="band"><a class="action friends-link" href="#friends">${icon('heart')}<div><b>Друзья и дуэли</b><span>Добавляйте друзей по коду или запросом, сравнивайте опыт за неделю и вызывайте на дуэль по словам</span></div></a><a class="action friends-link" href="#feed">${icon('trophy')}<div><b>Лента событий</b><span>Достижения, новые уровни и серии дней друзей и одноклассников — ставьте реакции и смотрите, кто отметил ваши</span></div></a><a class="action friends-link" href="#messages">${icon('mail')}<div><b>Сообщения</b><span>Переписка с друзьями и одноклассниками и подарки-картинки</span></div></a><a class="action friends-link" href="#students">${icon('chart')}<div><b>Все ученики</b><span>Уровни, опыт, стрики и языки всех учеников Лингвы${s.hideFromAll ? ' · вы сейчас скрыты' : ''}</span></div></a>${store.user?.owner ? `<a class="action friends-link" href="#contests">${icon('trophy')}<div><b>Конкурсы</b><span>Кто сколько слов выучил сегодня и за неделю в каждом языке. Видно только вам</span></div></a><a class="action friends-link" href="#passwords">${icon('user')}<div><b>Новый пароль ученику</b><span>Ссылка для ученика, который забыл пароль. Видно только вам</span></div></a>` : ''}<a class="action friends-link" href="#classes">${icon('user')}<div><b>Классы</b><span>Вступайте в класс по коду учителя и соревнуйтесь с одноклассниками. Учителю — панель с прогрессом учеников</span></div></a><a class="action friends-link" href="#extension">${icon('globe')}<div><b>Расширение для браузера</b><span>Перевод по двойному клику на любом сайте и сохранение слов в словарь</span></div></a></section>
  <section class="band">
    <h2>Настройки</h2>
    <form class="settings" id="settings">
      <label>Имя<input name="name" value="${esc(s.name)}" maxlength="40"></label>
      <label>Дневная цель<select name="goal">${goals.map(g => `<option value="${g}" ${g === s.goal ? 'selected' : ''}>${g} XP — ${g === MIN_DAILY_GOAL ? 'минимум' : 'интенсив'}</option>`).join('')}</select></label>
      <label>Изучаемый язык<select name="lang">${Object.values(LANGS).map(l => `<option value="${l.id}" ${l.id === L().id ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
      <label>Скорость озвучки<select name="rate">${[[0.7, 'медленно'], [0.9, 'обычно'], [1.1, 'быстро']].map(([v, t]) => `<option value="${v}" ${v === s.rate ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" name="sound" ${s.mute ? '' : 'checked'}> Звук: фанфары, песенка и возгласы Кирпи, музыка и автоматическая озвучка слов</label>
      <label class="check"><input type="checkbox" name="snow" ${s.noSnow ? '' : 'checked'}> Падающие снежинки зимой (на уроках и тренировках их нет)</label>
      ${store.mode === 'server' ? `<label class="check"><input type="checkbox" name="shown" ${s.hideFromAll ? '' : 'checked'}> Показывать мой прогресс в списке «Все ученики» и рейтинге недели (видны только имя и учебные цифры)</label>` : ''}
      <button class="btn" type="submit">Сохранить</button>
    </form>
    <div class="row gap">
      <button class="btn ghost" id="export">Экспорт словаря</button>
      <button class="btn ghost" id="import">Импорт слов</button>
      <button class="btn ghost danger" id="reset">Сбросить прогресс</button>
      ${store.mode === 'server' ? `<button class="btn ghost" id="new-password">Сменить пароль</button><button class="btn ghost" id="logout">${icon('logout')} Выйти</button>` : store.serverAvailable ? `<button class="btn ghost" id="login">Войти или создать аккаунт</button>` : ''}
    </div>
    ${store.mode === 'server' && store.user?.passwordAt ? `<p class="muted small">Пароль изменён ${new Date(store.user.passwordAt).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' })}. Если это были не вы, задайте новый.</p>` : ''}
  </section>`;

  $('#ava-edit').onclick = () => openAvatarEditor(() => { updateHud(); renderProfile(main, param); });
  $('#rank').onclick = () => {
    const cur = rankFor(lv.level).index;
    modal(`<h2>Звания</h2><p class="muted">Звание растёт вместе с уровнем: опыт дают тренировки, тексты, уроки и тест на уровень.</p>
      <ol class="ranks">${RANKS.map((r, i) => `<li class="${i < cur ? 'got' : i === cur ? 'now' : ''}"><span>${r.from}+</span><b>${r.title}</b>${i === cur ? '<em>вы здесь</em>' : i < cur ? icon('check') : ''}</li>`).join('')}</ol>
      <button class="btn ghost" data-close>Закрыть</button>`);
  };
  $('#settings').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    s.name = String(f.get('name')).trim() || s.name; s.goal = normalizeDailyGoal(f.get('goal')); s.rate = Number(f.get('rate'));
    const wasMuted = !!s.mute; if (f.get('sound')) delete s.mute; else s.mute = true;
    if (wasMuted && !s.mute) fanfare('done');
    if (f.get('snow')) delete s.noSnow; else s.noSnow = true;
    updateSnow(curView, s);
    if (store.mode === 'server') { if (f.get('shown')) delete s.hideFromAll; else s.hideFromAll = true; }
    switchLang(String(f.get('lang')));
    store.save(); updateHud(); toast('Настройки сохранены'); renderProfile(main);
  };
  $('#export').onclick = () => {
    const csv = G.allWords().map(w => `${w.w};${w.t.replace(/;/g, ',')}`).join('\n');
    modal(`<h2>Экспорт словаря</h2><p class="muted">Формат «слово;перевод». Скопируйте текст — его можно импортировать обратно или в другую программу с карточками.</p><textarea readonly rows="10">${esc(csv)}</textarea><div class="row gap"><button class="btn" id="copy">Скопировать</button><button class="btn ghost" data-close>Закрыть</button></div>`,
      (el) => { $('#copy', el).onclick = async () => { try { await navigator.clipboard.writeText(csv); toast('Скопировано'); } catch { $('textarea', el).select(); } }; });
  };
  $('#import').onclick = () => modal(`<h2>Импорт слов</h2><p class="muted">Слова попадут в словарь языка «${L().name}». По одному слову в строке: <code>word;перевод</code> (разделитель — точка с запятой или табуляция).</p><textarea rows="10" id="imp" placeholder="${L().sampleTr}"></textarea><label class="aw-known"><input type="checkbox" id="imp-known"> Я уже знаю эти слова — поставить отметку «Знаю»</label><div class="row gap"><button class="btn" id="do-imp">Импортировать</button><button class="btn ghost" data-close>Отмена</button></div>`,
    (el, close) => { $('#do-imp', el).onclick = () => {
      let n = 0; const known = $('#imp-known', el).checked;
      for (const line of $('#imp', el).value.split('\n')) { const [w, t] = line.split(/[;\t]/); if (w && t && G.addWord(w, t, '', 'импорт')) { if (known) G.markKnown(w); n++; } }
      toast(`Добавлено ${n} ${plural(n, 'слово', 'слова', 'слов')}`); close();
    }; });
  $('#reset').onclick = () => modal(`<h2>Сбросить прогресс?</h2><p>Словарь, опыт, стрик и достижения будут удалены. Отменить это нельзя.</p><div class="row gap"><button class="btn danger" id="yes">Да, сбросить</button><button class="btn ghost" data-close>Отмена</button></div>`,
    (el, close) => { $('#yes', el).onclick = async () => { await store.resetProgress(); close(); toast('Прогресс сброшен'); renderProfile(main); }; });
  bindInstallSettings();
  bindReminderSettings();
  showMyReactions($('#my-badges'));
  if (param === 'badges') requestAnimationFrame(() => $('#my-badges')?.scrollIntoView({ block: 'start' }));
  $('#logout') && ($('#logout').onclick = logoutNow);
  if ($('#new-password')) $('#new-password').onclick = () => passwordView(v => modal('<form class="mat-form" novalidate></form>',
    (el, close) => v.renderChangePassword($('form', el), close), () => { if (curView === 'profile') renderProfile(main, param); }));
  $('#login') && ($('#login').onclick = () => { location.hash = ''; renderAuth(); });

  // Рейтинг дня и недели (только с сервером) — сразу под статистикой
  const lb = $('#leaders');
  if (store.mode === 'server') {
    let tab = lsGet(LS_BOARD) === 'day' ? 'day' : 'week', data = null;
    const draw = () => {
      const b = BOARDS[tab], rows = data[tab] || [];
      // Рейтинг дня: первые три места — на пьедестале, остальные списком ниже
      const top3 = tab === 'day' ? podium(rows, b.key) : [], shown = top3.length, rest = rows.slice(shown);
      const stage = shown ? `<div class="podium" role="list" aria-label="Пьедестал рейтинга дня">${top3.map(r => `<div role="listitem" class="pd pd-${r.place}${r.me ? ' me' : ''}" aria-label="${r.place}-е место: ${esc(r.name)}, ${r[b.key]} XP">
          <div class="pd-who">${r.place === 1 ? `<span class="pd-crown" aria-hidden="true">${icon('trophy')}</span>` : ''}${avatarHtml(r.me ? myPerson() : r, r.place === 1 ? 76 : 58, 'pd-ava')}<b class="pd-name">${esc(r.name)}</b><span class="pd-xp">${r[b.key]} XP</span></div>
          <div class="pd-step"><span>${r.place}</span></div></div>`).join('')}</div>` : '';
      lb.innerHTML = `<div class="sec-head"><h2>${b.title}</h2><div class="seg" role="tablist" aria-label="Рейтинг">${Object.entries(BOARDS).map(([k, x]) => `<button role="tab" data-board="${k}" aria-selected="${k === tab}">${x.short}</button>`).join('')}</div></div>
        <p class="rating-me">${icon('trophy')}<span>${esc(nudgeText(standing(rows, b.key), b.key))}</span></p>
        ${stage}
        ${rest.length ? `<ol class="leaders" start="${shown + 1}">${rest.map((r, j) => { const i = j + shown; return `<li class="${r.me ? 'me' : ''}"><span class="pos">${i + 1}</span><span class="lb-name">${avatarHtml(r.me ? myPerson() : r, 32)}<b>${esc(r.name)}</b>${r.pid && r.rel !== 'friend' ? reqButton(r.rel, r.pid, r.name) : ''}</span><span>${icon('fire')}${r.streak}</span><span class="num">${r[b.key]} XP</span></li>`; }).join('')}</ol>` : ''}`;
      bindReqButtons(lb, (pid, rel) => { for (const k of Object.keys(BOARDS)) (data[k] || []).forEach(r => { if (r.pid === pid) r.rel = rel; }); draw(); });
      $$('[data-board]', lb).forEach(x => x.onclick = () => { tab = x.dataset.board; lsSet(LS_BOARD, tab); draw(); });
    };
    lb.innerHTML = '<h2>Рейтинг дня и недели</h2><p class="muted">Загрузка…</p>';
    loadBoards(true).then(d => { data = d; draw(); if (param === 'leaders') lb.scrollIntoView({ block: 'start' }); }).catch(() => { lb.innerHTML = ''; });
  } else lb.remove();
}

// ---------- Рейтинг: загрузка и напоминания ----------
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const LS_BOARD = 'lingva-board', LS_RANK = 'lingva-rank-seen';
let boardsCache = null;
function loadBoards(fresh = false) {
  if (!fresh && boardsCache && Date.now() - boardsCache.at < 30000) return boardsCache.p;
  const p = store.saveNow().then(() => store.api('GET', `api/leaderboard?day=${G.today()}`));
  boardsCache = { at: Date.now(), p };
  p.catch(() => { boardsCache = null; });
  return p;
}

// Карточка на главной: место в рейтинге дня и недели, ссылка на таблицу
function fillHomeRating() {
  const el = $('#home-rating');
  if (!el || store.mode !== 'server') return;
  loadBoards().then(d => {
    if (!el.isConnected) return;
    const line = k => { const b = BOARDS[k]; return `<span><b>${b.short}:</b> ${esc(nudgeText(standing(d[k], b.key), b.key))}</span>`; };
    el.innerHTML = `<a class="action rating-card" href="#profile-leaders">${icon('trophy')}<div><b>Рейтинг дня и недели</b>${line('day')}${line('week')}</div></a>`;
    el.hidden = false;
  }).catch(() => {});
}

// Тост-напоминание при входе: раз в день, а если обогнали за неделю — сразу
function remindRating() {
  if (store.mode !== 'server') return;
  setTimeout(() => loadBoards().then(d => {
    let prev = {}; try { prev = JSON.parse(lsGet(LS_RANK) || '{}'); } catch {}
    const r = reminderFor(d, prev, G.today());
    lsSet(LS_RANK, JSON.stringify(r.save));
    if (r.text) toast(r.text, 'level');
  }).catch(() => {}), 4000);
}

// ---------- запуск ----------
function start() {
  shell();
  G.checkBadges();
  initPim(); initSfx();
  watchStudyTime();
  window.onhashchange = route;
  resumeJoin(); // приглашение в класс, открытое до входа
  route();
  pullInbox();
  remindRating();
  syncReminders();
  acceptInvite().then(name => { if (name && location.hash === '#friends') route(); });
  repairWords().then(n => { if (n && location.hash === '#dictionary') route(); });
}

async function boot() {
  captureInvite();
  const resetToken = takeResetToken();
  app.innerHTML = `<div class="loading">${mascot('calm', 120)}<p>Загрузка…</p></div>`;
  const ok = await store.init();
  const enter = ok ? start : renderAuth;
  if (resetToken) openNewPassword(resetToken, enter); else enter();
}

initInstall();
window.addEventListener('keydown', e => { if (e.key === 'Escape' && document.activeElement?.blur) document.activeElement.blur(); });
boot();
