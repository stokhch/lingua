// Напоминания на телефон от ёжика Кирпи (Web Push). Сервер — push.js, показ уведомления — sw.js.
//  • Только для аккаунта: напоминание шлёт сервер, когда ученик сегодня ещё не занимался.
//  • Android (Chrome, Firefox, Samsung) и компьютер — прямо из браузера.
//    iPhone/iPad (iOS 16.4+) — только когда Лингва добавлена на экран «Домой»: так устроен Safari.
//  • Карточка на главной предлагает включить один раз (после первого опыта), настройка — в профиле.
import { $, icon, esc, toast } from './ui.js';
import { store } from './store.js';
import { isIOS, isStandalone, showHowTo } from './install.js';

const LS_HIDE = 'lingva-remind-hidden';
export const TIMES = ['08:00', '12:00', '15:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

/** Что умеет это устройство: 'ok' | 'ios-install' (iPhone без иконки на экране) | 'no'. */
export function support(w = globalThis, ios = isIOS(), standalone = isStandalone()) {
  const ok = 'serviceWorker' in (w.navigator || {}) && 'PushManager' in w && 'Notification' in w;
  if (ok && (!ios || standalone)) return 'ok';
  return ios && !standalone ? 'ios-install' : 'no';
}

const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
const keyBytes = k => { const s = atob(k.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (k.length % 4)) % 4)); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function deviceSub() {
  try { return await (await navigator.serviceWorker.ready).pushManager.getSubscription(); } catch { return null; }
}

/** Включить на этом устройстве. Вызывать прямо из нажатия кнопки: iPhone спрашивает разрешение только так. */
export async function enable(time = '19:00', streak = true) {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error(perm === 'denied'
    ? 'Уведомления запрещены. Разрешите их для Лингвы в настройках браузера или телефона и попробуйте снова.'
    : 'Без разрешения на уведомления Кирпи не сможет напомнить о занятиях.');
  const reg = await navigator.serviceWorker.ready;
  const { key } = await store.api('GET', 'api/push/key');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
  return store.api('POST', 'api/push/subscribe', { subscription: sub.toJSON(), time, tz: tz(), streak });
}

export async function disable() {
  const sub = await deviceSub();
  const r = await store.api('POST', 'api/push/unsubscribe', { endpoint: sub?.endpoint });
  await sub?.unsubscribe().catch(() => {});
  return r;
}

// Часовой пояс мог смениться (поездка) — при запуске тихо сообщаем серверу
export async function syncReminders() {
  if (store.mode !== 'server' || support() !== 'ok' || Notification.permission !== 'granted') return;
  if (await deviceSub()) store.api('POST', 'api/push/settings', { tz: tz() }).catch(() => {});
}

// ---------- карточка на главной ----------
const hidden = () => { try { return Number(localStorage.getItem(LS_HIDE)) > Date.now(); } catch { return false; } };
export const reminderCard = () => `<section class="band" id="remind-card" hidden></section>`;

export async function fillReminderCard() {
  const el = $('#remind-card');
  if (!el || store.mode !== 'server' || store.offline || support() !== 'ok' || hidden() || !(store.state?.xp > 0)) return;
  if (Notification.permission !== 'default' || await deviceSub()) return;
  if (!el.isConnected) return;
  el.hidden = false;
  el.innerHTML = `<div class="action install-cta remind-cta">${icon('bell')}<div><b>Напоминания от Кирпи</b><span>Раз в день, если вы ещё не занимались, — чтобы не терять серию. Время выберете сами</span></div><div class="row gap"><button class="btn" id="remind-go">${icon('bell')} Включить</button><button class="btn ghost" id="remind-no" aria-label="Скрыть">${icon('x')}</button></div></div>`;
  $('#remind-go', el).onclick = async () => {
    try { await enable(); el.hidden = true; toast('Готово! Кирпи напомнит в 19:00. Время можно поменять в профиле'); }
    catch (e) { toast(e.message); }
  };
  $('#remind-no', el).onclick = () => { try { localStorage.setItem(LS_HIDE, String(Date.now() + 30 * 86400000)); } catch {} el.hidden = true; toast('Напоминания можно включить в профиле'); };
}

// ---------- блок в профиле ----------
export const reminderSettings = () => store.mode === 'server' ? `<section class="band" id="remind-prof"></section>` : '';

export async function bindReminderSettings() {
  const el = $('#remind-prof'); if (!el) return;
  const head = `<h2>${icon('bell')} Напоминания</h2>`;
  const sup = support();
  if (sup === 'ios-install') {
    el.innerHTML = `${head}<p class="muted">На iPhone и iPad напоминания приходят, когда Лингва добавлена на экран «Домой». Добавьте иконку, откройте Лингву с неё и включите напоминания здесь.</p><button class="btn" id="remind-ios">${icon('plus')} Как добавить</button>`;
    $('#remind-ios', el).onclick = showHowTo; return;
  }
  if (sup === 'no') { el.innerHTML = `${head}<p class="muted">Этот браузер не умеет присылать уведомления. Откройте Лингву в Chrome, Edge, Firefox или Safari на телефоне.</p>`; return; }

  let st = { on: false, time: '19:00', streak: true, devices: 0 }, here = null;
  try { [st, here] = await Promise.all([store.api('GET', 'api/push'), deviceSub()]); }
  catch { el.innerHTML = `${head}<p class="muted">Настройки напоминаний доступны, когда есть связь с сервером.</p>`; return; }
  const denied = Notification.permission === 'denied';
  const draw = () => {
    if (!el.isConnected) return;
    const on = !!here;
    el.innerHTML = `${head}
      <p class="muted">${on ? 'Кирпи напомнит о занятиях, если в этот день вы ещё не занимались. Позанимались — напоминаний не будет.' : st.on ? 'Напоминания включены на другом устройстве. Можно включить и на этом.' : 'Кирпи пришлёт уведомление на телефон, если вы сегодня ещё не занимались. Не чаще двух раз в день.'}</p>
      ${denied && !on ? `<p class="remind-warn">${icon('x')} Уведомления для Лингвы запрещены в настройках браузера. Разрешите их там — и включите напоминания здесь.</p>` : ''}
      <form class="settings" id="remind-form">
        <label>Время напоминания<select name="time">${TIMES.map(t => `<option ${t === st.time ? 'selected' : ''}>${t}</option>`).join('')}${TIMES.includes(st.time) ? '' : `<option selected>${esc(st.time)}</option>`}</select></label>
        <label class="check"><input type="checkbox" name="streak" ${st.streak ? 'checked' : ''}> Вечером ещё раз, если серия дней под угрозой</label>
      </form>
      <div class="row gap">
        ${on ? `<button class="btn ghost" id="remind-test">Проверить</button><button class="btn ghost" id="remind-off">Выключить</button>` : `<button class="btn" id="remind-on" ${denied ? 'disabled' : ''}>${icon('bell')} Включить напоминания</button>`}
      </div>`;
    const form = $('#remind-form', el), vals = () => ({ time: form.time.value, streak: form.streak.checked });
    form.onchange = async () => {
      if (!here) return;
      try { st = await store.api('POST', 'api/push/settings', vals()); toast('Напоминания: ' + st.time); } catch (e) { toast(e.message); }
    };
    const btn = (id, f) => { const b = $(id, el); if (b) b.onclick = async () => { b.disabled = true; try { await f(); } catch (e) { toast(e.message); } draw(); }; };
    btn('#remind-on', async () => { const v = vals(); st = await enable(v.time, v.streak); here = await deviceSub(); toast(`Готово! Кирпи напомнит в ${st.time}`); });
    btn('#remind-off', async () => { st = await disable(); here = null; toast('Напоминания на этом устройстве выключены'); });
    btn('#remind-test', async () => { await store.api('POST', 'api/push/test'); toast('Отправили — уведомление придёт через несколько секунд'); });
  };
  draw();
}
