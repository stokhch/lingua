// Забытый пароль: запрос письма, новый пароль по ссылке из него и новый пароль из профиля (сервер — password-reset.js).
// Файл загружается только когда нужен: без сети он бесполезен.
import { $, esc, passwordField, toast } from '../ui.js';
import { store } from '../store.js';

const FAILED = 'Не получилось. Попробуйте ещё раз';

function onSubmit(form, action) {
  form.onsubmit = async e => {
    e.preventDefault();
    const btn = $('[type=submit]', form), err = $('.err', form);
    err.textContent = ''; btn.disabled = true;
    try { await action(new FormData(form)); }
    catch (x) { err.textContent = x.message || FAILED; }
    finally { btn.disabled = false; }
  };
}

/** Просим письмо со ссылкой. back — вернуться ко входу. */
export function renderForgot(form, email, back) {
  form.innerHTML = `
    <h2>Забыли пароль?</h2>
    <p class="muted">Введите e-mail, с которым вы регистрировались. Пришлём ссылку, чтобы задать новый пароль.</p>
    <label>E-mail<input name="email" type="email" autocomplete="email" value="${esc(email)}" required></label>
    <p class="err" role="alert"></p>
    <button class="btn big" type="submit">Прислать ссылку</button>
    <button class="btn ghost" type="button" data-back>Вернуться ко входу</button>`;
  $('[data-back]', form).onclick = back;
  $('input', form).focus();
  onSubmit(form, async f => {
    const to = String(f.get('email')).trim();
    await store.api('POST', 'api/password/forgot', { email: to });
    form.innerHTML = `
      <h2 tabindex="-1">Проверьте почту</h2>
      <p>Если аккаунт с адресом <b>${esc(to)}</b> есть, на него придёт письмо со ссылкой. Она действует один час.</p>
      <p class="muted">Письма нет несколько минут? Загляните в папку «Спам» и проверьте, тот ли это адрес.</p>
      <button class="btn ghost" type="button" data-back>Вернуться ко входу</button>`;
    $('[data-back]', form).onclick = back;
    $('h2', form).focus();
  });
}

/** Открыли ссылку из письма: задаём новый пароль и сразу входим. */
export function renderNewPassword(form, token, { done, back, forgot }) {
  form.innerHTML = `
    <h2>Новый пароль</h2>
    <p class="muted">Придумайте пароль не короче 6 символов. На других устройствах нужно будет войти заново.</p>
    ${passwordField('Новый пароль', 'password', 'autocomplete="new-password"')}
    ${passwordField('Ещё раз', 'again', 'autocomplete="new-password"')}
    <p class="err" role="alert"></p>
    <button class="btn big" type="submit">Сохранить и войти</button>
    ${store.canResetPassword ? '<button class="link" type="button" data-forgot>Запросить новое письмо</button>' : ''}
    <button class="btn ghost" type="button" data-back>Не менять пароль</button>`;
  $('[data-back]', form).onclick = back;
  if (store.canResetPassword) $('[data-forgot]', form).onclick = forgot;
  $('input', form).focus();
  onSubmit(form, async f => {
    const password = String(f.get('password'));
    if (password.length < 6) throw new Error('Пароль должен быть не короче 6 символов');
    if (password !== f.get('again')) throw new Error('Пароли не совпадают');
    await store.auth('reset', { token, password });
    done();
  });
}

/** Новый пароль из профиля. Старый не спрашиваем: сюда приходят и те, кто его забыл. */
export function renderChangePassword(form, close) {
  form.innerHTML = `
    <h2>Новый пароль</h2>
    <p class="muted">Старый пароль вводить не нужно. Посмотреть его нельзя: сайт хранит только зашифрованный отпечаток.</p>
    <input type="email" autocomplete="username" value="${esc(store.user?.email || '')}" readonly hidden>
    ${passwordField('Новый пароль, не короче 6 символов', 'password', 'autocomplete="new-password"')}
    <p class="muted small">Нажмите на глазок, чтобы проверить, что ввели. Устройства, где вошли позже, чем на этом, выйдут из аккаунта.</p>
    <p class="err" role="alert"></p>
    <div class="row gap"><button class="btn" type="submit">Сохранить</button><button class="btn ghost" type="button" data-close>Отмена</button></div>`;
  $('[name=password]', form).focus();
  onSubmit(form, async f => {
    const password = String(f.get('password'));
    if (password.length < 6) throw new Error('Пароль должен быть не короче 6 символов');
    await store.changePassword(password);
    close();
    toast('Пароль изменён');
  });
}
