// Личные сообщения: переписки с друзьями и одноклассниками, реакции на достижения и подарки-картинки.
//   #messages        — список переписок, кому можно написать, свежие достижения, полученные подарки, настройки
//   #messages-КОД    — переписка с учеником (КОД — его код для друзей)
//   #reports         — жалобы (только модераторам из LINGVA_ADMINS)
// Правила безопасности — в messages.js на сервере.
import { store } from '../store.js';
import { avatarHtml } from '../avatar.js';
import { esc, $, $$, icon, toast, modal, plural } from '../ui.js';
import { GIFTS, giftById, BADGE_TITLES, CHEERS, REACTIONS, reactionById, badgeIcon, rareAttrs } from '../kudos.js';
import { badgeArt } from '../badge-art.js';
import { reqButton, bindReqButtons } from '../friendreq.js';
import { badgeTime } from '../stats.js';

const POLL_MS = 6000;
const DM_FROM = [['contacts', 'Друзья и одноклассники'], ['friends', 'Только друзья'], ['nobody', 'Никто']];
const SAFETY = 'Не сообщайте в переписке адрес, телефон, школу и пароль, не отправляйте фото и не договаривайтесь о встрече. Если пишут что-то неприятное — заблокируйте и пожалуйтесь, а детям стоит рассказать взрослым.';
const KIND = { friend: 'друг', class: 'из класса' };

const time = at => {
  const d = new Date(at), now = new Date();
  const hm = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return hm;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `вчера, ${hm}`;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + ', ' + hm;
};
const giftImg = (id, cls = '') => { const g = giftById(id); return g ? `<span class="gift-pic ${cls}" title="${esc(g.title)}">${g.svg}</span>` : ''; };
const head = (title, back = '') => `${back}<h1>${title}</h1>`;

function needAccount(main) {
  main.innerHTML = `<section class="band narrow">${head('Сообщения')}<div class="empty"><p>Переписка работает только с аккаунтом: писать можно друзьям и одноклассникам.</p>${store.serverAvailable ? '<a class="btn" href="#profile">Войти или создать аккаунт</a>' : ''}</div></section>`;
}

// ---------- Счётчик непрочитанных в шапке ----------
let unreadTimer = null, unreadTick = null, listening = false;
let seenReqs = -1; // -1: первый опрос — о старых запросах тостом не напоминаем, их видно по сердечку
let seenReacts = 0;
export function watchUnread() {
  const tick = async () => {
    const el = $('#hud-msg');
    if (!el) return;
    el.hidden = store.mode !== 'server';
    if (el.hidden) for (const id of ['#hud-fr', '#hud-feed']) if ($(id)) $(id).hidden = true;
    if (store.mode !== 'server' || document.hidden) return;
    try {
      const { n, reqs = 0, reacts = 0, feed = 0 } = await store.api('GET', 'api/messages/unread');
      // новые реакции на мои события: тост один раз, пока не открыли профиль или свою ленту
      if (reacts > seenReacts && !['#profile', '#feed', '#feed-mine'].includes(location.hash)) toast(reacts === 1 ? 'Кто-то оценил ваше достижение 🎉 Загляните в «Ленту» → «Мои события»' : `Новые реакции на ваши события: ${reacts} 🎉 Загляните в «Ленту» → «Мои события»`);
      seenReacts = reacts;
      const b = $('b', el); b.textContent = n > 99 ? '99+' : n; b.hidden = !n;
      el.title = n ? `Сообщения: ${n} ${plural(n, 'непрочитанное', 'непрочитанных', 'непрочитанных')}` : 'Сообщения';
      // новые события друзей и одноклассников: кубок со счётчиком ведёт в ленту
      const fd = $('#hud-feed');
      if (fd) {
        fd.hidden = !feed || location.hash === '#feed'; $('b', fd).textContent = feed > 99 ? '99+' : feed;
        fd.title = `Лента: ${feed} ${plural(feed, 'новое событие', 'новых события', 'новых событий')}`; fd.setAttribute('aria-label', fd.title);
      }
      // входящие запросы в друзья: сердечко со счётчиком и тост, когда пришёл новый
      const fr = $('#hud-fr');
      if (fr) {
        fr.hidden = !reqs; $('b', fr).textContent = reqs > 99 ? '99+' : reqs;
        fr.title = `Запросы в друзья: ${reqs}`; fr.setAttribute('aria-label', fr.title);
        if (seenReqs >= 0 && reqs > seenReqs && location.hash !== '#friends') toast(reqs - seenReqs === 1 ? 'Новый запрос в друзья — откройте «Друзья»' : `Новые запросы в друзья: ${reqs - seenReqs}`);
        seenReqs = reqs;
      }
    } catch {}
  };
  clearInterval(unreadTimer);
  unreadTimer = setInterval(tick, 45000);
  unreadTick = tick;
  if (!listening) { listening = true; for (const [t, ev] of [[document, 'visibilitychange'], [window, 'lingva:unread'], [window, 'hashchange']]) t.addEventListener(ev, () => unreadTick?.()); }
  tick();
}
const refreshUnread = () => window.dispatchEvent(new Event('lingva:unread'));

// ---------- Реакции на достижения ----------
// Полоска реакций: все варианты, у выбранных — счётчик, моя подсвечена; нажатие ставит, повторное — снимает
export function reactBar(sum = {}, code, badge) {
  const counts = sum.counts || {};
  return `<div class="reacts" role="group" aria-label="Реакции">${REACTIONS.map(x => `<button type="button" class="react${sum.mine === x.id ? ' on' : ''}" data-react="${x.id}" data-code="${esc(code)}" data-badge="${esc(badge)}" title="${esc(x.t)}" aria-label="${esc(x.t)}" aria-pressed="${sum.mine === x.id}"><span>${x.e}</span>${counts[x.id] ? `<b>${counts[x.id]}</b>` : ''}</button>`).join('')}</div>`;
}
export function bindReactBars(root) {
  $$('[data-react]', root).forEach(b => b.onclick = async () => {
    const bar = b.closest('.reacts'), r = b.classList.contains('on') ? null : b.dataset.react;
    $$('[data-react]', bar).forEach(x => x.disabled = true);
    try {
      const { reactions } = await store.api('POST', 'api/messages/react', { code: b.dataset.code, badge: b.dataset.badge, r });
      bar.outerHTML = reactBar(reactions, b.dataset.code, b.dataset.badge);
      bindReactBars(root);
      if (r) toast(`${reactionById(r).e} Реакция отправлена`);
    } catch (e) { $$('[data-react]', bar).forEach(x => x.disabled = false); toast(e.message); }
  });
}
// Мои достижения в профиле: под каждым полученным — кто как отреагировал
export async function showMyReactions(root) {
  if (store.mode !== 'server' || !root) return;
  try {
    const { badges } = await store.api('GET', 'api/messages/reactions');
    for (const [id, x] of Object.entries(badges)) {
      const el = root.querySelector(`[data-badge-id="${CSS.escape(id)}"]`);
      if (!el) continue;
      const who = x.who.map(w => `${w.name} ${reactionById(w.r)?.e || ''}`).join(', ');
      const many = x.total > 3;
      el.insertAdjacentHTML('beforeend', `${many ? `<span class="my-reacts">${Object.entries(x.counts).map(([r, n]) => `<i>${reactionById(r)?.e || ''}<b>${n}</b></i>`).join('')}</span>` : ''}<small class="my-reacts-who">${esc(many ? x.who.slice(0, 3).map(w => w.name).join(', ') + ` и ещё ${x.total - 3}` : who)}</small>`);
    }
    refreshUnread();
  } catch {}
}

// ---------- Окно поздравления и подарка ----------
// badge — id достижения (поздравление) или null (просто подарок)
export function kudosModal({ code, name, badge = null, onSent }) {
  let gift = badge ? null : GIFTS[0].id;
  modal(`<h2>${badge ? 'Поздравление' : 'Подарок'}</h2><p class="muted">Кому: <b>${esc(name)}</b></p>
    ${badge ? `<p class="kudos-badge"${rareAttrs(badge)}>${badgeArt(badge)} Достижение «${esc(BADGE_TITLES[badge] || badge)}»</p>` : ''}
    <p class="muted small">${badge ? 'Можно приложить картинку-подарок:' : 'Выберите картинку:'}</p>
    <div class="gift-grid" role="radiogroup" aria-label="Подарок">
      ${badge ? `<button type="button" class="gift-opt none on" data-g="" role="radio" aria-checked="true"><span>Без подарка</span></button>` : ''}
      ${GIFTS.map((g, i) => `<button type="button" class="gift-opt ${!badge && i === 0 ? 'on' : ''}" data-g="${g.id}" role="radio" aria-checked="${!badge && i === 0}" title="${esc(g.title)}">${g.svg}<span>${esc(g.title)}</span></button>`).join('')}
    </div>
    <div class="cheers">${CHEERS.map(c => `<button type="button" class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <textarea id="k-text" rows="2" maxlength="1000" placeholder="Пара слов от себя (необязательно)">${badge ? esc(CHEERS[0]) : ''}</textarea>
    <div class="row gap"><button class="btn" id="k-send">${icon(badge ? badgeIcon(badge) : 'gift')} Отправить</button><button class="btn ghost" data-close>Отмена</button></div>`,
  (el, close) => {
    $$('.gift-opt', el).forEach(b => b.onclick = () => {
      gift = b.dataset.g || null;
      $$('.gift-opt', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    });
    $$('[data-c]', el).forEach(b => b.onclick = () => { $('#k-text', el).value = b.dataset.c; });
    $('#k-send', el).onclick = async () => {
      const btn = $('#k-send', el); btn.disabled = true;
      try {
        const r = await store.api('POST', 'api/messages/send', { to: code, text: $('#k-text', el).value, gift, badge });
        close(); toast(badge ? 'Поздравление отправлено' : 'Подарок отправлен'); onSent?.(r.msg);
      } catch (e) { btn.disabled = false; toast(e.message); }
    };
  });
}

// ---------- Список переписок ----------
// Переписки — первыми: счётчик на конверте ведёт сюда, и непрочитанные должны быть видны сразу,
// а не под длинным списком достижений друзей. Достижений на странице — несколько, остальные в «Ленте».
const NEWS_ON_PAGE = 3;
export function renderMessages(main, code) {
  if (store.mode !== 'server') return needAccount(main);
  if (code) return renderThread(main, code);
  main.innerHTML = `<section class="band narrow">${head('Сообщения')}<p class="muted">Загрузка…</p></section>`;
  let alive = true;
  const load = async () => {
    try { const d = await store.api('GET', 'api/messages'); if (alive) draw(d); }
    catch (e) { if (alive) { main.innerHTML = `<section class="band narrow">${head('Сообщения')}<div class="empty"><p>${esc(e.message)}</p><button class="btn" id="retry">Повторить</button></div></section>`; $('#retry').onclick = load; } }
  };
  const draw = d => {
    const talked = new Set(d.convs.map(c => c.with.code));
    const fresh = d.contacts.filter(c => !talked.has(c.code));
    const news = d.news;
    const gifts = Object.entries(d.gifts || {}).filter(([id]) => giftById(id));
    main.innerHTML = `
    <section class="band narrow">
      <div class="toolbar"><h1>Сообщения</h1><span class="row gap"><a class="btn ghost small" href="#feed">${icon('trophy')} Лента</a><a class="btn ghost small" href="#friends">${icon('heart')} Друзья</a>${d.admin ? `<a class="btn ghost small" href="#reports">Жалобы</a>` : ''}</span></div>
      <p class="lead">Пишите друзьям и одноклассникам, отмечайте достижения друзей реакциями и дарите картинки.</p>
      ${d.muted ? `<p class="note bad">Отправка сообщений у вас временно отключена после жалоб других учеников. Читать переписки можно, а отправку вернёт модератор.</p>` : ''}
      <h2 class="sets-h">Переписки</h2>
      ${d.convs.length ? `<ul class="convs">${d.convs.map(c => `<li><a href="#messages-${esc(c.with.code)}" class="${c.unread ? 'unread' : ''}${c.blocked ? ' blocked' : ''}">
          ${avatarHtml(c.with, 40)}
          <div><b>${esc(c.with.name)}${c.blocked ? ' · заблокирован(а)' : ''}</b><span>${c.last.mine ? 'Вы: ' : ''}${esc(c.last.text)}</span></div>
          <span class="when">${time(c.last.at)}${c.unread ? `<i class="dot">${c.unread}</i>` : ''}</span></a></li>`).join('')}</ul>`
        : `<div class="empty"><p>${d.contacts.length ? 'Переписок пока нет — напишите кому-нибудь из списка ниже.' : 'Писать можно друзьям и одноклассникам. Добавьте друга на странице «Друзья» или вступите в класс.'}</p>${d.contacts.length ? '' : '<a class="btn" href="#friends">К друзьям</a>'}</div>`}
      ${news.length ? `<h2 class="sets-h">${icon('trophy')} Достижения друзей <a class="small more-link" href="#feed">${news.length > NEWS_ON_PAGE ? `Ещё ${news.length - NEWS_ON_PAGE} в ленте →` : 'Вся лента →'}</a></h2><ul class="kudos-news">${news.slice(0, NEWS_ON_PAGE).map(n => `<li${rareAttrs(n.badge)}><i class="news-ic">${badgeArt(n.badge)}</i><div><b>${esc(n.name)}</b><span>получил(а) достижение «${esc(n.title)}»</span><time>${badgeTime(n.at)}</time></div>${reactBar(n.reactions, n.code, n.badge)}</li>`).join('')}</ul>` : ''}
      ${fresh.length ? `<h2 class="sets-h">Написать</h2><ul class="contacts">${fresh.map(c => `<li>${avatarHtml(c, 40)}<div><b>${esc(c.name)}</b><span>${KIND[c.kind] || ''}${c.can ? '' : ' · не принимает сообщения'}</span></div>
          ${c.can ? `<span class="row gap"><button class="icon-btn" data-gift="${esc(c.code)}" data-name="${esc(c.name)}" title="Подарить картинку" aria-label="Подарить картинку ${esc(c.name)}">${icon('gift')}</button><a class="btn small" href="#messages-${esc(c.code)}">Написать</a></span>` : ''}</li>`).join('')}</ul>` : ''}
    </section>
    <section class="band narrow">
      <h2>Мои подарки</h2>
      ${gifts.length ? `<div class="gift-shelf">${gifts.map(([id, n]) => `<div>${giftImg(id)}<span>${esc(giftById(id).title)}${n > 1 ? ` ×${n}` : ''}</span></div>`).join('')}</div>` : '<p class="muted">Пока подарков нет. Подарите что-нибудь другу — вдруг ответит тем же.</p>'}
    </section>
    <section class="band narrow">
      <h2>Безопасность</h2>
      <p class="muted">${SAFETY}</p>
      <label class="field">Кто может мне писать
        <select id="dm-from">${DM_FROM.map(([v, t]) => `<option value="${v}" ${d.dmFrom === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <p class="muted small">Незнакомые ученики из общего списка написать вам не могут. Друзья и одноклассники — только если вы это разрешили.</p>
      ${d.blocked.length ? `<h3>Заблокированы</h3><ul class="contacts">${d.blocked.map(b => `<li>${avatarHtml(b, 40)}<div><b>${esc(b.name)}</b></div><button class="btn ghost small" data-unblock="${esc(b.code)}">Разблокировать</button></li>`).join('')}</ul>` : ''}
    </section>`;
    $('#dm-from').onchange = async e => {
      try { await store.api('POST', 'api/messages/settings', { dmFrom: e.target.value }); toast('Сохранено'); } catch (err) { toast(err.message); }
    };
    $$('[data-unblock]').forEach(b => b.onclick = async () => { try { await store.api('POST', 'api/messages/block', { code: b.dataset.unblock, block: false }); toast('Разблокировано'); load(); } catch (e) { toast(e.message); } });
    bindReactBars(main);
    $$('[data-gift]').forEach(b => b.onclick = () => kudosModal({ code: b.dataset.gift, name: b.dataset.name, onSent: load }));
  };
  load();
  return () => { alive = false; };
}

// ---------- Переписка ----------
function renderThread(main, code) {
  const back = `<a class="back" href="#messages">${icon('back')} Сообщения</a>`;
  main.innerHTML = `<section class="band narrow">${back}<p class="muted">Загрузка…</p></section>`;
  let alive = true, data = null, timer = null, draft = '';
  let editing = null; // { id, text } — своё сообщение, которое сейчас исправляют; черновик нового при этом сохраняется

  const load = async (quiet = false) => {
    try {
      const d = await store.api('GET', 'api/messages/thread?with=' + encodeURIComponent(code));
      if (!alive) return;
      const added = !data || d.msgs.length !== data.msgs.length || d.msgs.at(-1)?.id !== data.msgs.at(-1)?.id || d.canSend !== data.canSend;
      const edited = !added && d.msgs.some((m, i) => m.edited !== data.msgs[i].edited);
      for (const m of d.msgs) if (m.edit) m.until = Date.now() + m.edit;
      data = d;
      if (!quiet || added || edited) draw(quiet && !added);
      refreshUnread();
    } catch (e) {
      if (alive && !quiet) { main.innerHTML = `<section class="band narrow">${back}<div class="empty"><p>${esc(e.message)}</p></div></section>`; }
    }
  };

  const bubble = m => `<li class="msg ${m.mine ? 'mine' : ''}${m.gift || m.badge ? ' kudos' : ''}">
    ${m.badge ? `<p class="kudos-badge"${rareAttrs(m.badge)}>${badgeArt(m.badge)} ${m.mine ? 'Вы поздравили' : 'Поздравляет'} с достижением «${esc(BADGE_TITLES[m.badge] || m.badge)}»</p>` : ''}
    ${m.gift ? giftImg(m.gift, 'big') : ''}
    ${m.text ? `<p>${esc(m.text)}</p>` : ''}
    <time>${m.until > Date.now() && data.canSend ? `<button type="button" class="msg-edit" data-edit="${esc(m.id)}" title="Исправить (в течение 5 минут)" aria-label="Исправить сообщение">${icon('pen')}</button>` : ''}${m.edited ? 'изменено · ' : ''}${time(m.at)}</time></li>`;

  // keepScroll — не прокручивать к последнему сообщению (собеседник исправил старое, а новых нет)
  const draw = (keepScroll = false) => {
    const d = data, w = d.with;
    // перерисовка не должна сбивать набор текста
    const old = $('#send textarea'), caret = old && document.activeElement === old ? [old.selectionStart, old.selectionEnd] : null;
    const top = keepScroll ? $('#msgs')?.scrollTop : null;
    main.innerHTML = `
    <section class="band narrow chat">
      ${back}
      <div class="chat-head">
        ${avatarHtml(w, 48)}
        <div><h1>${esc(w.name)}</h1><span class="muted small">${KIND[w.kind] || 'больше не в друзьях и не в одном классе'}</span></div>
        <span class="row gap">
          ${w.pid && w.req !== 'friend' && !d.blocked ? reqButton(w.req, w.pid, w.name) : ''}
          <button class="btn ghost small" id="block">${d.blocked ? 'Разблокировать' : 'Заблокировать'}</button>
          <button class="btn ghost danger small" id="report">Пожаловаться</button>
        </span>
      </div>
      <ol class="msgs" id="msgs">${d.msgs.length ? d.msgs.map(bubble).join('') : `<li class="muted center small">Сообщений пока нет. Напишите первым — например, на изучаемом языке!</li>`}</ol>
      ${d.canSend ? `${editing ? '<p class="muted small edit-note">Исправление сообщения</p>' : ''}<form class="composer" id="send">
          ${editing ? `<button type="button" class="icon-btn" id="edit-off" title="Не исправлять" aria-label="Не исправлять">${icon('x')}</button>`
            : `<button type="button" class="icon-btn" id="gift" title="Подарить картинку" aria-label="Подарить картинку">${icon('gift')}</button>`}
          <textarea name="text" rows="1" maxlength="1000" placeholder="Сообщение" aria-label="${editing ? 'Исправленный текст' : 'Сообщение'}">${esc(editing ? editing.text : draft)}</textarea>
          <button class="btn">${editing ? 'Сохранить' : 'Отправить'}</button>
        </form>` : `<p class="note">${esc(d.reason || 'Сюда сейчас нельзя написать')}</p>`}
      <p class="muted small">${SAFETY}</p>
    </section>`;
    const list = $('#msgs'); list.scrollTop = top ?? list.scrollHeight;
    bindReqButtons($('.chat-head'), (pid, rel) => { if (rel === 'friend') load(); else { w.req = rel; draw(); } });
    $('#block').onclick = async () => {
      try { await store.api('POST', 'api/messages/block', { code, block: !d.blocked }); toast(d.blocked ? 'Разблокировано' : 'Заблокировано: писать вам и добавлять вас в друзья этот ученик больше не сможет'); load(); } catch (e) { toast(e.message); }
    };
    $('#report').onclick = () => modal(`<h2>Пожаловаться?</h2>
      <p class="muted">Собеседник: <b>${esc(w.name)}</b>. Модератор увидит последние сообщения этой переписки, а собеседник будет заблокирован для вас: писать вам и добавлять в друзья он больше не сможет.</p>
      <textarea id="why" rows="3" maxlength="500" placeholder="Что случилось? (необязательно)"></textarea>
      <div class="row gap"><button class="btn danger" id="yes">Пожаловаться</button><button class="btn ghost" data-close>Отмена</button></div>`,
      (el, close) => { $('#yes', el).onclick = async () => {
        try { await store.api('POST', 'api/messages/report', { code, reason: $('#why', el).value }); close(); toast('Жалоба отправлена. Спасибо, что сообщили'); load(); }
        catch (e) { toast(e.message); }
      }; });
    const form = $('#send');
    if (!form) return;
    const ta = form.text;
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px'; };
    const edit = m => { editing = m && { id: m.id, text: m.text }; draw(true); const t = $('#send textarea'); t?.focus(); t?.setSelectionRange(t.value.length, t.value.length); };
    $$('[data-edit]', list).forEach(b => {
      const m = d.msgs.find(x => x.id === b.dataset.edit);
      b.onclick = () => edit(m);
      setTimeout(() => b.remove(), m.until - Date.now()); // время вышло — карандаш исчезает
    });
    if ($('#edit-off')) $('#edit-off').onclick = () => edit(null);
    if (caret) { ta.focus(); ta.setSelectionRange(...caret); }
    ta.oninput = () => { if (editing) editing.text = ta.value; else draft = ta.value; grow(); };
    ta.onkeydown = e => { if (e.key === 'Escape' && editing) return edit(null); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
    grow();
    if ($('#gift')) $('#gift').onclick = () => kudosModal({ code, name: w.name, onSent: () => load() });
    form.onsubmit = async e => {
      e.preventDefault();
      const text = ta.value.trim();
      const btn = $('button.btn', form);
      if (editing) {
        const { id } = editing, m = d.msgs.find(x => x.id === id);
        if (!text && !m?.gift && !m?.badge) return;
        btn.disabled = true;
        try { await store.api('POST', 'api/messages/edit', { to: code, id, text }); editing = null; await load(); $('#send textarea')?.focus(); }
        catch (err) { btn.disabled = false; toast(err.message); }
        return;
      }
      if (!text) return;
      btn.disabled = true;
      try { await store.api('POST', 'api/messages/send', { to: code, text }); draft = ''; await load(); $('#send textarea')?.focus(); }
      catch (err) { btn.disabled = false; toast(err.message); }
    };
  };

  load();
  timer = setInterval(() => { if (!document.hidden && !$('.modal-wrap')) load(true); }, POLL_MS);
  return () => { alive = false; clearInterval(timer); };
}

// ---------- Жалобы (модератор) ----------
export function renderReports(main) {
  const back = `<a class="back" href="#messages">${icon('back')} Сообщения</a>`;
  if (store.mode !== 'server') return needAccount(main);
  main.innerHTML = `<section class="band narrow">${back}<h1>Жалобы</h1><p class="muted">Загрузка…</p></section>`;
  let alive = true;
  const load = async () => {
    try {
      const { reports } = await store.api('GET', 'api/reports');
      if (!alive) return;
      main.innerHTML = `<section class="band narrow">${back}<h1>Жалобы</h1>
        ${reports.length ? reports.map(r => `<div class="report ${r.status}">
          <p><b>${esc(r.byName)}</b> жалуется на <b>${esc(r.againstName)}</b> · ${time(r.at)} · ${r.status === 'open' ? 'открыта' : r.status === 'resolved' ? 'приняты меры' : 'отклонена'}${r.againstMuted ? ' · отправка отключена' : ''}</p>
          ${r.reason ? `<p class="muted">«${esc(r.reason)}»</p>` : ''}
          <details><summary>Сообщения (${r.msgs.length})</summary><ol class="msgs plain">${r.msgs.map(m => `<li><b>${esc(m.fromName)}</b> <time>${time(m.at)}</time>${m.badge ? ` · поздравление «${esc(BADGE_TITLES[m.badge] || m.badge)}»` : ''}${m.gift ? ` · подарок «${esc(giftById(m.gift)?.title || m.gift)}»` : ''}<p>${esc(m.text)}</p>${(m.was || []).map(x => `<p class="muted small">до исправления (${time(x.at)}): ${esc(x.text) || '—'}</p>`).join('')}</li>`).join('')}</ol></details>
          <div class="row gap">${r.status === 'open' ? `<button class="btn danger small" data-act="mute" data-id="${r.id}">Отключить отправку</button><button class="btn ghost small" data-act="dismiss" data-id="${r.id}">Отклонить</button>` : ''}${r.againstMuted ? `<button class="btn ghost small" data-act="unmute" data-id="${r.id}">Вернуть отправку</button>` : ''}</div>
        </div>`).join('') : '<div class="empty"><p>Жалоб нет.</p></div>'}</section>`;
      $$('[data-act]').forEach(b => b.onclick = async () => { try { await store.api('POST', 'api/reports/resolve', { id: b.dataset.id, action: b.dataset.act }); load(); } catch (e) { toast(e.message); } });
    } catch (e) { if (alive) main.innerHTML = `<section class="band narrow">${back}<h1>Жалобы</h1><div class="empty"><p>${esc(e.message)}</p></div></section>`; }
  };
  load();
  return () => { alive = false; };
}
