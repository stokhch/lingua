// Аватарка ученика — одна на всё приложение: шапка, профиль, рейтинг и пьедестал, друзья, ученики, сообщения, лента, класс.
// Своя аватарка лежит в прогрессе: state.avatar = { bg, emoji, frame, photo? } (сервер проверяет её в avatar.js).
// Чужие приходят с сервера в поле avatar: { bg, emoji, frame, img } — вместо фото ссылка на картинку.
// Нет своей — инициалы на постоянном цвете по имени.
//   avatarHtml(person, size, cls) — разметка круглой аватарки; person = { name, avatar } (или myPerson() для себя)

export const AVATAR_BGS = {
  sun: ['#ffd76a', '#f0a92a'], coral: ['#ff9a7a', '#e8573a'], berry: ['#ff8fb8', '#d93d7a'], grape: ['#b89cff', '#7348d9'],
  sky: ['#8fd0ff', '#3a8fe0'], sea: ['#6fe0d6', '#1f9e9a'], mint: ['#a6f0b8', '#3fbf6a'], leaf: ['#8fd16a', '#3f8f2a'],
  sand: ['#f3dcb0', '#c99a5a'], night: ['#6a7a9a', '#2b3550']
};
export const AVATAR_FRAMES = { none: 'Без рамки', gold: 'Золото', silver: 'Серебро', rainbow: 'Радуга', leaf: 'Листья', fire: 'Огонь' };
export const AVATAR_EMOJI = ['🦊', '🐱', '🐶', '🐼', '🐨', '🦁', '🐯', '🐸', '🐵', '🐧', '🦉', '🦄', '🐙', '🐢', '🦔', '🐝',
  '😀', '😎', '🤓', '🥳', '🤠', '👻', '🤖', '👽', '🚀', '⭐', '🌈', '🌻', '🍀', '🍉', '⚽', '🎸', '📚', '🎨', '🧩', '🏆'];
export const PHOTO_MAX = 60 * 1024;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Инициалы (до двух букв) и постоянный цвет по имени
export function initials(name = '') {
  const w = String(name).trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  return (w.length > 1 ? [...w[0]][0] + [...w[1]][0] : [...w[0]][0]).toUpperCase();
}
export function avatarHue(name = '') {
  let h = 0;
  for (const c of String(name)) h = (h * 31 + c.codePointAt(0)) % 360;
  return h;
}

/** Аватарка из прогресса в том же виде, в каком сервер отдаёт чужие (фото — сразу data-URL). */
export function ownAvatar(a) {
  if (!a || typeof a !== 'object') return null;
  const { photo, ...rest } = a;
  return photo ? { ...rest, img: photo } : rest;
}

/** Круглая аватарка. size — px; cls — доп. классы (например, «pd-ava»). */
export function avatarHtml(person = {}, size = 40, cls = '') {
  const a = person.avatar || {}, name = person.name || '';
  const bg = AVATAR_BGS[a.bg];
  const style = [`--av:${size}px`, bg ? `--av-a:${bg[0]};--av-b:${bg[1]}` : `--h:${avatarHue(name)}`].join(';');
  const frame = AVATAR_FRAMES[a.frame] && a.frame !== 'none' ? ` av-f-${a.frame}` : '';
  const inner = a.img ? `<img src="${esc(a.img)}" alt="" loading="lazy" decoding="async">`
    : a.emoji ? `<span class="av-e">${esc(a.emoji)}</span>` : `<span class="av-i">${esc(initials(name))}</span>`;
  return `<span class="av${bg ? '' : ' av-hue'}${frame}${cls ? ' ' + cls : ''}" style="${style}" aria-hidden="true">${inner}</span>`;
}

// ---------- фото: квадрат по центру, уменьшенный до размера, который не утяжеляет прогресс ----------
function loadImage(file) {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('Не получилось открыть картинку')); };
    img.src = url;
  });
}

/** Файл картинки -> data-URL JPEG (квадрат, до 192 px, не больше PHOTO_MAX). zoom ≥ 1 — приблизить к центру. */
export async function photoToAvatar(file, zoom = 1) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Выберите картинку (JPG, PNG, WebP)');
  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight) / Math.max(1, zoom);
  if (!side) throw new Error('Пустая картинка');
  const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
  for (const [px, q] of [[192, 0.85], [160, 0.78], [128, 0.72], [96, 0.65]]) {
    const c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); // прозрачный PNG — на белом
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, side, side, 0, 0, px, px);
    const url = c.toDataURL('image/jpeg', q);
    if (url.length <= PHOTO_MAX) return url;
  }
  throw new Error('Картинка слишком сложная — попробуйте другую');
}
