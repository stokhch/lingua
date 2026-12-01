// Лента событий: достижения, новые уровни и серии дней друзей, одноклассников и свои, с реакциями.
//   #feed       — все события (друзья, одноклассники и мои)
//   #feed-mine  — только мои: кто как отреагировал
// Кто что видит — на сервере (messages.js, GET /api/feed): только друзья и общий класс, без блокировок.
import { store } from '../store.js';
import { esc, $, $$, icon } from '../ui.js';
import { reactionById, rareAttrs } from '../kudos.js';
import { badgeArt } from '../badge-art.js';
import { badgeTime } from '../stats.js';
import { feedText } from '../feed-events.js';
import { reactBar, bindReactBars, kudosModal } from './messages.js';

const ICON = { badge: 'trophy', level: 'star', streak: 'fire' };

const tabs = mine => `<div class="feed-tabs" role="tablist">
  <a href="#feed" role="tab" aria-selected="${!mine}" class="${mine ? '' : 'on'}">Все</a>
  <a href="#feed-mine" role="tab" aria-selected="${mine}" class="${mine ? 'on' : ''}">Мои события</a></div>`;

// Реакции на моё событие: счётчики и имена (ставить реакции самому себе нельзя)
function myReacts(it) {
  const sum = it.reactions || {};
  if (!sum.total) return `<p class="muted small feed-none">Реакций пока нет</p>`;
  const names = it.who.slice(0, 3).map(w => `${esc(w.name)} ${reactionById(w.r)?.e || ''}`).join(', ');
  return `<div class="feed-mine-r"><span class="my-reacts">${Object.entries(sum.counts).map(([r, n]) => `<i>${reactionById(r)?.e || ''}<b>${n}</b></i>`).join('')}</span>
    <small>${names}${sum.total > 3 ? ` и ещё ${sum.total - 3}` : ''}</small></div>`;
}

const item = it => `<li class="feed-item t-${it.t}${it.mine ? ' mine' : ''}"${it.t === 'badge' ? rareAttrs(it.key) : ''}>
  <span class="feed-ic" aria-hidden="true">${it.t === 'badge' ? badgeArt(it.key) : icon(ICON[it.t] || 'trophy')}</span>
  <div class="feed-body">
    <p><b>${it.mine ? 'Вы' : esc(it.name)}</b> ${esc(feedText(it, it.mine))}</p>
    <time>${badgeTime(it.at)}</time>
  </div>
  ${it.t === 'badge' && !it.mine ? (it.done ? `<span class="cong-done">${icon('check')} Вы поздравили</span>` : it.can ? `<button class="btn small" data-cong="${esc(it.code)}" data-badge="${esc(it.key)}" data-name="${esc(it.name)}">Поздравить</button>` : '') : ''}
  <div class="feed-r">${it.mine ? myReacts(it) : reactBar(it.reactions, it.code, it.key)}</div>
</li>`;

export function renderFeed(main, param = '') {
  const mine = param === 'mine';
  const top = `<div class="toolbar"><h1>Лента</h1><span class="row gap"><a class="btn ghost small" href="#friends">${icon('heart')} Друзья</a><a class="btn ghost small" href="#messages">${icon('mail')} Сообщения</a></span></div>`;
  if (store.mode !== 'server') {
    main.innerHTML = `<section class="band narrow">${top}<div class="empty"><p>Лента работает только с аккаунтом: в ней видны достижения, новые уровни и серии дней друзей и одноклассников.</p>${store.serverAvailable ? '<a class="btn" href="#profile">Войти или создать аккаунт</a>' : ''}</div></section>`;
    return;
  }
  main.innerHTML = `<section class="band narrow">${top}${tabs(mine)}<p class="muted">Загрузка…</p></section>`;
  let alive = true, items = [], more = false;

  const draw = () => {
    main.innerHTML = `<section class="band narrow">${top}${tabs(mine)}
      <p class="lead">${mine ? 'Ваши достижения, уровни и серии дней за последний месяц — и кто как на них отреагировал.' : 'Достижения, новые уровни и серии дней друзей и одноклассников. Отмечайте их реакциями ❤️ 👍 🔥 👏 🎉 ⭐ — человеку придёт уведомление.'}</p>
      ${items.length ? `<ul class="feed">${items.map(item).join('')}</ul>${more ? '<button class="btn ghost" id="feed-more">Показать ещё</button>' : ''}`
        : `<div class="empty"><p>${mine ? 'За последний месяц событий нет. Занимайтесь каждый день — серии дней, новые уровни и достижения появятся здесь.' : 'Пока пусто. Здесь появятся события друзей и одноклассников — добавьте друга или вступите в класс.'}</p>${mine ? '<a class="btn" href="#train">К тренировкам</a>' : '<a class="btn" href="#friends">К друзьям</a>'}</div>`}
      <p class="muted small">События видят только ваши друзья и одноклассники. Заблокированные ученики вашу ленту не видят, а вы — их.</p>
    </section>`;
    bindReactBars(main);
    $$('[data-cong]', main).forEach(b => b.onclick = () => kudosModal({ code: b.dataset.cong, name: b.dataset.name, badge: b.dataset.badge, onSent: () => { b.outerHTML = `<span class="cong-done">${icon('check')} Вы поздравили</span>`; } }));
    const btn = $('#feed-more');
    if (btn) btn.onclick = () => load(items.at(-1).at);
  };

  const load = async before => {
    try {
      const d = await store.api('GET', `api/feed?${mine ? 'mine=1&' : ''}${before ? 'before=' + before : ''}`);
      if (!alive) return;
      items = before ? items.concat(d.items) : d.items; more = d.more;
      draw();
      if (!before) window.dispatchEvent(new Event('lingva:unread'));
    } catch (e) {
      if (!alive) return;
      main.innerHTML = `<section class="band narrow">${top}${tabs(mine)}<div class="empty"><p>${esc(e.message)}</p><button class="btn" id="retry">Повторить</button></div></section>`;
      $('#retry').onclick = () => load();
    }
  };
  load();
  return () => { alive = false; };
}

