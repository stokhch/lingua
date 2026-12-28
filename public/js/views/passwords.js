// «Новый пароль ученику» (#passwords): владелец находит ученика и отправляет ему одноразовую ссылку.
// Страница только для владельца сайта, поэтому модуль загружается, лишь когда её открывают. Сервер — password-reset.js.
import { store } from '../store.js';
import { $, $$, esc, toast } from '../ui.js';

const day = t => new Date(t).toLocaleDateString('ru-RU');

export function renderPasswords(main) {
  main.innerHTML = `<section class="band narrow">
    <h1>Новый пароль ученику</h1>
    <p>Если ученик забыл пароль, найдите его и отправьте ему ссылку. По ней он сам придумает новый пароль и сразу войдёт. Вы этот пароль не увидите.</p>
    <form class="mat-form" id="pw-find">
      <label>Имя или e-mail<input name="q" autocomplete="off" maxlength="254" required></label>
      <p class="err" role="alert"></p>
      <div><button class="btn" type="submit">Найти</button></div>
    </form>
    <div id="pw-list" style="margin-top:20px" aria-live="polite"></div>
  </section>`;
  const form = $('#pw-find'), err = $('.err', form), list = $('#pw-list');

  const showLink = (u, { url }) => {
    list.innerHTML = `<h2>Ссылка для ученика ${esc(u.name)}</h2>
      <p>Отправьте её только самому ученику (${esc(u.email)}): кто откроет ссылку, тот и задаст пароль. Она действует 24 часа и срабатывает один раз. До этого старый пароль продолжает работать.</p>
      <div class="mat-form"><label>Ссылка<input id="pw-url" readonly value="${esc(url)}"></label></div>
      <div class="row gap" style="margin-top:12px"><button class="btn" id="pw-copy">Скопировать ссылку</button>${navigator.share ? '<button class="btn ghost" id="pw-share">Поделиться</button>' : ''}</div>`;
    $('#pw-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована'); } catch { $('#pw-url').select(); }
    };
    if ($('#pw-share')) $('#pw-share').onclick = () => navigator.share({ text: `Новый пароль для Лингвы: ${url}` }).catch(() => {});
  };

  form.onsubmit = async e => {
    e.preventDefault();
    err.textContent = '';
    try {
      const { users, more } = await store.api('POST', 'api/password/find', { q: new FormData(form).get('q') });
      list.innerHTML = users.length ? `${users.map((u, i) => `<div class="action" style="margin-bottom:10px"><div><b>${esc(u.name)}</b><span>${esc(u.email)}<br>С ${day(u.createdAt)} · ${u.xp} XP</span><br><button class="btn small" style="margin-top:8px" data-i="${i}">Создать ссылку</button></div></div>`).join('')}
        ${more ? '<p class="muted">Показаны первые 20. Уточните имя или введите e-mail.</p>' : ''}` : '<p class="muted">Никого не нашлось. Попробуйте часть имени или e-mail.</p>';
      $$('[data-i]', list).forEach(b => b.onclick = async () => {
        const u = users[b.dataset.i];
        b.disabled = true; err.textContent = '';
        try { showLink(u, await store.api('POST', 'api/password/link', { id: u.id })); }
        catch (x) { err.textContent = x.message; b.disabled = false; }
      });
    } catch (x) { err.textContent = x.message; }
  };
}
