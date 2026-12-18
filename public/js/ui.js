// Общие помощники интерфейса: экранирование, иконки, уведомления, маскот.
import { scopeGiftPaint } from './gifts.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function youtubePlayer(videoId, title) {
  if (!/^[\w-]{11}$/.test(videoId || '')) return '';
  return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${videoId}" title="${esc(title)}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many; };

const P = {
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  dict: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  sets: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  train: '<path d="M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8"/>',
  read: '<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>',
  grammar: '<path d="M4 20 10 4h1l6 16M6.5 14h8"/><path d="M18 4v6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/>',
  ear: '<path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 10a2 2 0 0 1 4 0"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  quote: '<path d="M4 6h16M4 12h5M15 12h5M4 18h16"/><path d="M10 12h4" stroke-dasharray="1 2"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M12 17v-6M9 14l3 3 3-3"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  login: '<path d="M14 4h5v16h-5M9 8l4 4-4 4M3 12h10"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 19h14"/>',
  books: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="9" y="6" width="5" height="14" rx="1"/><path d="m15 7 4-1 2 13-4 1z"/><path d="M3 8h5M9 10h5"/>',
  glasses: '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14c1-1 3-1 4 0M3 14 4 7h2M21 14l-1-7h-2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  gift: '<rect x="3" y="9" width="18" height="5" rx="1"/><path d="M5 14v6h14v-6M12 9v11M12 9c-2-5-7-5-7-2s4 2 7 2c3 0 7 1 7-2s-5-3-7 2"/>'
};
export const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;

// Маскот проекта — ёжик Кирпи (оригинальный рисунок).
// mood: happy | calm | sing (поёт: глаза зажмурены, рот открыт) | sleepy | hungry (умоляющие глаза и пустая миска) | sad (давно не кормили) | eating (жуёт яблоко)
const INK = '#45271f';
let faceId = 0;

function kirpiFace(mood) {
  const paint = `kirpi-face-${++faceId}`;
  const eye = (x, y, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse rx="6.1" ry="6.6" fill="url(#${paint}-eye)"/>
    <ellipse cx="-1.7" cy="-2.2" rx="1.85" ry="1.7" fill="#fffdf3"/>
    <circle cx="2.1" cy="2.6" r=".85" fill="#ffd7a0" opacity=".8"/>
  </g>`;
  const lids = (d, width = 2.7) => `<path d="${d}" stroke="${INK}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
  const closed = lids('M70 91q6 4 12 0M98 91q6 4 12 0');
  const delighted = lids('M69 92q7-7 14 0M97 92q7-7 14 0');
  const eyes = {
    sleepy: closed,
    sing: delighted,
    eating: delighted,
    hungry: `${lids('M69 81q3.5-3 9-3M111 81q-3.5-3-9-3', 1.8)}${eye(76, 91, 1.16)}${eye(104, 91, 1.16)}`,
    sad: `${lids('M69 83q4-3 9-3M111 83q-4-3-9-3', 1.8)}${closed}<path class="tear" d="M70 98q-3 5 0 8q3-3 0-8z" fill="#7cc4ff"/>`
  };
  const mouth = {
    happy: `<path d="M81 106Q90 112 99 106C97 113 94 118 90 118S83 113 81 106Z" fill="${INK}"/>
      <path d="M85.2 114.2Q90 111 94.8 114.2Q90 119.5 85.2 114.2Z" fill="#e78d80"/>`,
    sleepy: `<ellipse cx="90" cy="110" rx="3.8" ry="2.7" fill="${INK}"/>`,
    hungry: `<ellipse cx="90" cy="110.5" rx="4.3" ry="5.1" fill="${INK}"/><ellipse cx="90" cy="113" rx="2.6" ry="1.6" fill="#e78d80"/>`,
    sad: lids('M84 113q6-5 12 0', 2.2),
    sing: `<g class="sing-mouth"><ellipse cx="90" cy="111" rx="6" ry="7" fill="${INK}"/><ellipse cx="90" cy="115" rx="3.6" ry="2.4" fill="#e78d80"/></g>`,
    eating: `<ellipse class="chew" cx="90" cy="110" rx="7" ry="4" fill="${INK}"/>`
  };
  return `<g class="kirpi-face">
    <defs>
      <radialGradient id="${paint}-skin" cx="45%" cy="36%" r="67%">
        <stop offset="0" stop-color="#fff0d3"/><stop offset=".76" stop-color="#f8d8ae"/><stop offset="1" stop-color="#eab484"/>
      </radialGradient>
      <radialGradient id="${paint}-blush">
        <stop offset="0" stop-color="#e77e68" stop-opacity=".82"/><stop offset=".64" stop-color="#f09b83" stop-opacity=".57"/><stop offset="1" stop-color="#f1a181" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${paint}-eye" cx="58%" cy="77%" r="76%">
        <stop offset="0" stop-color="#754737"/><stop offset=".75" stop-color="#332018"/><stop offset="1" stop-color="#291812"/>
      </radialGradient>
      <radialGradient id="${paint}-nose" cx="40%" cy="26%" r="80%">
        <stop offset="0" stop-color="#a46446"/><stop offset=".64" stop-color="#603427"/><stop offset="1" stop-color="#3e221a"/>
      </radialGradient>
    </defs>
    <ellipse cx="57" cy="85.5" rx="6.6" ry="7.5" fill="#e7b384"/>
    <ellipse cx="123" cy="85.5" rx="6.6" ry="7.5" fill="#e7b384"/>
    <ellipse cx="56" cy="86" rx="3.6" ry="4.5" fill="#d69670"/>
    <ellipse cx="124" cy="86" rx="3.6" ry="4.5" fill="#d69670"/>
    <ellipse class="kirpi-face-shape" cx="90" cy="96" rx="34" ry="32" fill="url(#${paint}-skin)"/>
    <ellipse cx="65" cy="102" rx="10" ry="7" fill="url(#${paint}-blush)"/>
    <ellipse cx="115" cy="102" rx="10" ry="7" fill="url(#${paint}-blush)"/>
    ${eyes[mood] || eye(76, 90) + eye(104, 90)}
    <ellipse cx="90" cy="100" rx="5.5" ry="3.8" fill="url(#${paint}-nose)"/>
    <ellipse cx="88.5" cy="98.6" rx="1.9" ry=".75" fill="#ffd6a9" opacity=".7"/>
    ${mouth[mood] || lids('M83.5 107.5q6.5 7 13 0', 2.2)}
  </g>`;
}

// Подарок, который Кирпи сейчас носит (SVG-фрагмент из gifts.js wearSvg).
let wear = '';
export const setMascotWear = svg => { wear = svg || ''; };
export function mascot(mood = 'calm', size = 160, { outfit = wear, showProp = true } = {}) {
  // что Кирпи держит в лапках: книгу, пустую миску или яблоко
  const prop = mood === 'hungry' || mood === 'sad'
    ? `<g class="bowl"><path d="M112 124h44q-2 18-22 18t-22-18z" fill="#c98a4b" stroke="#7a4a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M114 124h40" stroke="#7a4a2a" stroke-width="2.5" stroke-linecap="round"/><path d="M120 131q14 6 28 0" stroke="#e3ad73" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
    : mood === 'eating'
    ? `<g class="held-apple" transform="translate(90 132) scale(1.7) translate(-134 -124)"><path d="M134 116c-3-3-11-3-12 5-1 8 5 16 9 16 1.5 0 2-1 3-1s1.5 1 3 1c4 0 10-8 9-16-1-8-9-8-12-5z" fill="#e5483a"/><path d="M134 116c0-3 1-5 3-7" stroke="#6b3f22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M136 112c2-3 6-3 8-2-2 3-5 4-8 2z" fill="#3aa055"/><path d="M144 122a4 4 0 0 0-3 6" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/></g>`
    : `<rect x="118" y="112" width="34" height="26" rx="3" fill="#ffcf3f" transform="rotate(12 135 125)"/><path d="M135 113v24" stroke="#c99a12" stroke-width="2" transform="rotate(12 135 125)"/>`;
  const spikes = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.95 + i * 0.11); const x = 90 + Math.cos(a) * 62, y = 100 + Math.sin(a) * 62;
    const x2 = 90 + Math.cos(a) * 88, y2 = 100 + Math.sin(a) * 88;
    const ax = 90 + Math.cos(a - 0.12) * 60, ay = 100 + Math.sin(a - 0.12) * 60, bx = 90 + Math.cos(a + 0.12) * 60, by = 100 + Math.sin(a + 0.12) * 60;
    return `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}Z" fill="${i % 2 ? '#7a4a2a' : '#8f5a35'}"/>`;
  }).join('') + Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (1.4 + i * 0.1); const x2 = 90 + Math.cos(a) * 95, y2 = 100 + Math.sin(a) * 95;
    const ax = 90 + Math.cos(a - 0.1) * 55, ay = 100 + Math.sin(a - 0.1) * 55, bx = 90 + Math.cos(a + 0.1) * 55, by = 100 + Math.sin(a + 0.1) * 55;
    return `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}Z" fill="#6b3f22"/>`;
  }).join('');
  return `<svg class="mascot ${mood}" width="${size}" height="${size}" viewBox="0 0 180 180" role="img" aria-label="Ёжик Кирпи">
  <ellipse cx="90" cy="168" rx="58" ry="8" fill="rgba(0,0,0,.12)"/>
  ${spikes}
  <ellipse cx="90" cy="112" rx="56" ry="50" fill="#8f5a35"/>
  <ellipse cx="90" cy="108" rx="40" ry="42" fill="#f6d7a9"/>
  ${kirpiFace(mood)}
  <ellipse cx="66" cy="152" rx="12" ry="7" fill="#6b3f22"/><ellipse cx="114" cy="152" rx="12" ry="7" fill="#6b3f22"/>
  ${showProp ? prop : ''}
  ${scopeGiftPaint(outfit)}
</svg>`;
}

let toastBox;
// ic — своя иконка: имя из набора выше или готовая SVG-разметка (картинка достижения), иначе по виду уведомления
export function toast(text, kind = 'info', ic = null) {
  if (!toastBox) { toastBox = document.createElement('div'); toastBox.className = 'toasts'; toastBox.setAttribute('role', 'status'); document.body.append(toastBox); }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = (ic ? (ic.startsWith('<') ? ic : icon(ic)) : kind === 'xp' ? icon('star') : kind === 'badge' ? icon('trophy') : kind === 'goal' || kind === 'learned' ? icon('check') : '') + `<span>${esc(text)}</span>`;
  toastBox.append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3100);
}

export function modal(html, onMount, onClose) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { if (!wrap.isConnected) return; wrap.remove(); document.removeEventListener('keydown', onKey); onClose?.(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.append(wrap);
  onMount?.(wrap.firstElementChild, close);
  return close;
}
