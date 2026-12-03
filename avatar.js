// Своя аватарка ученика (серверная часть). Хранится в прогрессе: state.avatar = { bg, emoji, frame, photo? }.
//   bg    — фон из набора (BGS), emoji — картинка-эмодзи (или пусто: тогда инициалы), frame — рамка (FRAMES),
//   photo — своё фото: data:image/jpeg|webp|png;base64,… квадрат, уже уменьшенный в браузере (до PHOTO_MAX байт).
// Чужие аватарки в списках (рейтинг, ученики, друзья, сообщения, лента, класс) отдаются через avatarView():
// вместо самого фото — ссылка api/avatar/<хеш>, чтобы списки оставались лёгкими, а картинка кешировалась.
//   GET /api/avatar/<хеш> -> картинка (без входа; адрес зависит только от содержимого фото)
import crypto from 'node:crypto';

export const BGS = ['sun', 'coral', 'berry', 'grape', 'sky', 'sea', 'mint', 'leaf', 'sand', 'night'];
export const FRAMES = ['none', 'gold', 'silver', 'rainbow', 'leaf', 'fire'];
export const PHOTO_MAX = 60 * 1024; // длина data-URL
const PHOTO_RE = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/;

// Эмодзи: только символы-картинки (с модификаторами цвета кожи, склейками и флагами), без букв и разметки
const EMOJI_RE = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|️|‍)+$/u;
function cleanEmoji(e) {
  const s = String(e || '').trim();
  return s && s.length <= 16 && EMOJI_RE.test(s) ? s : '';
}

/** Проверенная аватарка из прогресса или null, если ничего своего не выбрано. */
export function cleanAvatar(a) {
  if (!a || typeof a !== 'object') return null;
  const out = {};
  if (BGS.includes(a.bg)) out.bg = a.bg;
  const emoji = cleanEmoji(a.emoji);
  if (emoji) out.emoji = emoji;
  if (FRAMES.includes(a.frame) && a.frame !== 'none') out.frame = a.frame;
  if (typeof a.photo === 'string' && a.photo.length <= PHOTO_MAX && PHOTO_RE.test(a.photo)) out.photo = a.photo;
  return Object.keys(out).length ? out : null;
}

// Фото по хешу содержимого: заполняется, когда аватарку кто-то показывает в списке
const photos = new Map();
const keyOf = photo => crypto.createHash('sha256').update(photo).digest('base64url').slice(0, 22);

/** Аватарка для чужих глаз: { bg, emoji, frame, img } или undefined. */
export function avatarView(state) {
  const a = cleanAvatar(state?.avatar);
  if (!a) return undefined;
  const { photo, ...rest } = a;
  if (photo) {
    const key = keyOf(photo);
    photos.set(key, photo);
    rest.img = `api/avatar/${key}`;
  }
  return rest;
}

/** Картинка по хешу: { type, buf } или null. users — все ученики (на случай, если сервер перезапускался). */
export function avatarPhoto(key, users = {}) {
  if (!/^[A-Za-z0-9_-]{22}$/.test(key)) return null;
  if (!photos.has(key)) for (const u of Object.values(users)) avatarView(u?.state);
  const photo = photos.get(key);
  if (!photo) return null;
  const m = photo.match(/^data:(image\/[a-z]+);base64,(.*)$/);
  return { type: m[1], buf: Buffer.from(m[2], 'base64') };
}

/** Перед сохранением прогресса: неверную аватарку убираем, лишнее отбрасываем. */
export function sanitizeStateAvatar(state) {
  if (!state || typeof state !== 'object' || !('avatar' in state)) return state;
  const a = cleanAvatar(state.avatar);
  if (a) state.avatar = a; else delete state.avatar;
  return state;
}
