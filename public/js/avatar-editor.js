// Редактор своей аватарки (открывается из профиля): эмодзи, фото или инициалы, цвет фона и рамка.
// Результат — store.state.avatar = { bg, emoji, frame, photo? }; уходит на сервер вместе с прогрессом.
import { store } from './store.js';
import { $, $$, icon, toast, modal, esc } from './ui.js';
import { AVATAR_BGS, AVATAR_FRAMES, AVATAR_EMOJI, avatarHtml, ownAvatar, photoToAvatar } from './avatar.js';

export function openAvatarEditor(onSaved) {
  const cur = store.state.avatar || {};
  const d = { bg: cur.bg || '', emoji: cur.emoji || '', frame: cur.frame || 'none', photo: cur.photo || '' };
  let mode = d.photo ? 'photo' : d.emoji ? 'emoji' : 'initials', file = null, zoom = 1, busy = false;

  // То, что получится: в режиме «инициалы» эмодзи и фото не показываются, в «эмодзи» — фото
  const result = () => {
    const a = { frame: d.frame };
    if (d.bg) a.bg = d.bg;
    if (mode !== 'initials' && d.emoji) a.emoji = d.emoji;
    if (mode === 'photo' && d.photo) a.photo = d.photo;
    if (a.frame === 'none') delete a.frame;
    return a;
  };
  const person = (a = result()) => ({ name: store.state.name, avatar: ownAvatar(a) });

  modal(`<h2>Моя аватарка</h2><div class="ae" id="ae"></div>`, (el, close) => {
    const box = $('#ae', el);
    const draw = () => {
      box.innerHTML = `
        <div class="ae-top">${avatarHtml(person(), 96)}<p class="muted small">Аватарку видят друзья, одноклассники и все в рейтинге — на пьедестале, в списках и в переписке.</p></div>
        <div class="ae-tabs seg" role="tablist" aria-label="Что на аватарке">${[['emoji', 'Эмодзи'], ['photo', 'Фото'], ['initials', 'Инициалы']].map(([k, t]) => `<button role="tab" data-mode="${k}" aria-selected="${mode === k}">${t}</button>`).join('')}</div>
        ${mode === 'emoji' ? `<div class="ae-grid" role="group" aria-label="Эмодзи">${AVATAR_EMOJI.map(e => `<button type="button" data-emoji="${e}" aria-pressed="${d.emoji === e}" aria-label="${e}">${e}</button>`).join('')}</div>` : ''}
        ${mode === 'photo' ? `<div class="ae-photo">
            <label class="btn ghost small">${icon('plus')} ${d.photo ? 'Другое фото' : 'Выбрать фото'}<input type="file" accept="image/*" id="ae-file" hidden></label>
            ${file ? `<label class="ae-zoom">Приблизить <input type="range" id="ae-zoom" min="1" max="2.5" step="0.1" value="${zoom}"></label>` : ''}
            ${d.photo ? `<button type="button" class="btn ghost small" id="ae-nophoto">${icon('trash')} Убрать фото</button>` : ''}
          </div><p class="muted small" style="margin:0">Фото обрежется по центру в круг и уменьшится. Не выкладывайте то, что не хотели бы показать всем ученикам.</p><p class="err" id="ae-err" role="alert"></p>` : ''}
        ${mode !== 'photo' ? `<h3>Фон</h3><div class="ae-grid" role="group" aria-label="Цвет фона">
            <button type="button" data-bg="" aria-pressed="${!d.bg}" title="Цвет по имени" aria-label="Цвет по имени">${avatarHtml({ name: store.state.name }, 30)}</button>
            ${Object.entries(AVATAR_BGS).map(([k, [a, b]]) => `<button type="button" data-bg="${k}" aria-pressed="${d.bg === k}" aria-label="Фон ${k}"><i class="sw" style="background:linear-gradient(160deg,${a},${b})"></i></button>`).join('')}</div>` : ''}
        <h3>Рамка</h3><div class="ae-grid ae-frames" role="group" aria-label="Рамка">${Object.entries(AVATAR_FRAMES).map(([k, t]) => `<button type="button" data-frame="${k}" aria-pressed="${d.frame === k}">${avatarHtml(person({ ...result(), frame: k }), 34)}<span>${esc(t)}</span></button>`).join('')}</div>
        <div class="row gap ae-actions"><button class="btn" id="ae-save">Сохранить</button><button class="btn ghost" data-close>Отмена</button></div>`;

      $$('[data-mode]', box).forEach(b => b.onclick = () => {
        mode = b.dataset.mode;
        if (mode === 'emoji' && !d.emoji) d.emoji = AVATAR_EMOJI[0];
        draw();
      });
      $$('[data-emoji]', box).forEach(b => b.onclick = () => { d.emoji = b.dataset.emoji; draw(); });
      $$('[data-bg]', box).forEach(b => b.onclick = () => { d.bg = b.dataset.bg; draw(); });
      $$('[data-frame]', box).forEach(b => b.onclick = () => { d.frame = b.dataset.frame; draw(); });
      const encode = async () => {
        busy = true;
        try { d.photo = await photoToAvatar(file, zoom); draw(); }
        catch (e) { file = null; draw(); $('#ae-err', box).textContent = e.message; }
        finally { busy = false; }
      };
      $('#ae-file', box)?.addEventListener('change', e => { file = e.target.files?.[0] || null; zoom = 1; if (file) encode(); });
      $('#ae-zoom', box)?.addEventListener('change', e => { zoom = Number(e.target.value) || 1; encode(); });
      $('#ae-nophoto', box)?.addEventListener('click', () => { d.photo = ''; file = null; draw(); });
      $('#ae-save', box).onclick = () => {
        if (busy) return;
        const a = result();
        if (Object.keys(a).length) store.state.avatar = a; else delete store.state.avatar;
        store.save(); close(); toast('Аватарка сохранена'); onSaved?.();
      };
    };
    draw();
  });
}
