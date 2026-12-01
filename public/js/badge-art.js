// Объёмные картинки-предметы для достижений (оригинальные рисунки, SVG без зависимостей).
// Обычные достижения — золотой кубок, у редких (RARE_BADGES в kudos.js) — свой предмет.
// У каждого рисунка свои id градиентов, чтобы несколько картинок на странице не мешали друг другу.
import { badgeIcon } from './kudos.js';

let n = 0;
const lin = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, cx, cy, r, stops, fx = cx, fy = cy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const GOLD = [[0, '#fff3b0'], [0.25, '#ffd34d'], [0.6, '#e0a000'], [1, '#9a6400']];
const shadow = (p, w = 22) => `<ellipse cx="32" cy="58.5" rx="${w}" ry="3.5" fill="url(#${p}sh)"/>`;
const shadowDef = p => rad(`${p}sh`, '50%', '50%', '50%', [[0, '#000', 0.35], [1, '#000', 0]]);

const ART = {
  trophy: p => `<defs>${shadowDef(p)}${lin(`${p}g`, 0, 0, 1, 0, [[0, '#9a6400'], [0.2, '#ffd34d'], [0.42, '#fff6c2'], [0.6, '#f2b800'], [1, '#8a5a00']])}
    ${lin(`${p}gi`, 0, 0, 0, 1, [[0, '#7a4e00'], [1, '#c48a00']])}${lin(`${p}w`, 0, 0, 0, 1, [[0, '#7b4a2a'], [1, '#3f2414']])}${lin(`${p}wt`, 0, 0, 1, 0, [[0, '#5c3820'], [0.5, '#a0663c'], [1, '#5c3820']])}</defs>
    ${shadow(p, 20)}
    <path d="M17 13c-9 0-11 6-9 11 2 6 8 8 12 9" fill="none" stroke="url(#${p}g)" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M47 13c9 0 11 6 9 11-2 6-8 8-12 9" fill="none" stroke="url(#${p}g)" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M15 9h34v8c0 12-7 21-17 21S15 29 15 17z" fill="url(#${p}g)"/>
    <ellipse cx="32" cy="9" rx="17" ry="3.2" fill="url(#${p}gi)"/>
    <path d="M20 14c0 9 3 15 7 18" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M29 37h6l1 6h-8z" fill="url(#${p}g)"/>
    <path d="M23 45c0-2 4-3 9-3s9 1 9 3v2H23z" fill="url(#${p}g)"/>
    <path d="M19 47h26l2 9H17z" fill="url(#${p}w)"/><rect x="19" y="47" width="26" height="2.2" fill="url(#${p}wt)"/>
    <rect x="25" y="50.5" width="14" height="3.5" rx=".8" fill="url(#${p}g)"/>
    <path d="m32 15 1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff6c2" stroke="#b07800" stroke-width=".8"/>`,

  fire: p => `<defs>${shadowDef(p)}${rad(`${p}glow`, '50%', '60%', '50%', [[0, '#ffb347', 0.55], [1, '#ff6a00', 0]])}
    ${lin(`${p}o`, 0, 1, 0, 0, [[0, '#c4161c'], [0.45, '#ff5a1f'], [1, '#ff9f2e']])}${lin(`${p}m`, 0, 1, 0, 0, [[0, '#ff7a00'], [1, '#ffd23f']])}
    ${rad(`${p}c`, '50%', '75%', '60%', [[0, '#ffffff'], [0.35, '#fff6b8'], [1, '#ffd23f']])}
    ${lin(`${p}l`, 0, 0, 0, 1, [[0, '#9b6a43'], [1, '#4a2c17']])}</defs>
    ${shadow(p, 21)}<circle cx="32" cy="34" r="28" fill="url(#${p}glow)"/>
    <g transform="rotate(-14 32 52)"><rect x="10" y="48" width="44" height="8" rx="4" fill="url(#${p}l)"/><ellipse cx="53" cy="52" rx="2.6" ry="4" fill="#d9a877" stroke="#7a4a26" stroke-width="1"/></g>
    <g transform="rotate(14 32 52)"><rect x="10" y="48" width="44" height="8" rx="4" fill="url(#${p}l)"/><ellipse cx="11" cy="52" rx="2.6" ry="4" fill="#d9a877" stroke="#7a4a26" stroke-width="1"/></g>
    <path d="M32 4c3 9 15 15 15 30 0 9-7 16-15 16s-15-7-15-16c0-7 3-11 6-14 0 5 2 8 5 9-2-9 1-17 4-25z" fill="url(#${p}o)"/>
    <path d="M33 16c2 7 9 11 9 20 0 6-4 11-10 11s-10-5-10-11c0-4 2-7 4-9 0 4 2 6 4 7-1-6 1-12 3-18z" fill="url(#${p}m)"/>
    <path d="M32 29c1 4 5 6 5 11 0 3-2 6-5 6s-5-3-5-6c0-4 3-7 5-11z" fill="url(#${p}c)"/>`,

  books: p => `<defs>${shadowDef(p)}${lin(`${p}r`, 0, 0, 0, 1, [[0, '#ff6b6b'], [1, '#a61e24']])}${lin(`${p}b`, 0, 0, 0, 1, [[0, '#6fb1ff'], [1, '#1e4fa8']])}
    ${lin(`${p}gr`, 0, 0, 0, 1, [[0, '#6fdc9c'], [1, '#13703f']])}${lin(`${p}pg`, 0, 0, 0, 1, [[0, '#fffdf4'], [1, '#e2d6b5']])}${lin(`${p}gd`, 0, 0, 1, 0, GOLD)}</defs>
    ${shadow(p, 25)}
    <path d="M8 46h46l3 4v6H11l-3-4z" fill="url(#${p}pg)"/><path d="M8 46h44a3 3 0 0 1 0 6H8z" fill="url(#${p}r)"/><path d="M8 52h44l3 4H11z" fill="#7d1418"/>
    <path d="M15 50h34" stroke="#fff" stroke-opacity=".35" stroke-width="1"/><path d="M13 47v4M47 47v4" stroke="url(#${p}gd)" stroke-width="1.6"/>
    <g transform="rotate(-6 32 40)"><path d="M12 35h40l3 4v6H15l-3-4z" fill="url(#${p}pg)"/><path d="M12 35h38a3 3 0 0 1 0 6H12z" fill="url(#${p}b)"/><path d="M12 41h38l3 4H15z" fill="#173d82"/>
      <rect x="22" y="36.6" width="16" height="2.8" rx=".6" fill="url(#${p}gd)"/></g>
    <g transform="rotate(4 32 28)"><path d="M14 23h36l3 4v6H17l-3-4z" fill="url(#${p}pg)"/><path d="M14 23h34a3 3 0 0 1 0 6H14z" fill="url(#${p}gr)"/><path d="M14 29h34l3 4H17z" fill="#0f5a32"/>
      <path d="M18 24v4M44 24v4" stroke="url(#${p}gd)" stroke-width="1.6"/></g>
    <path d="M40 28.5h3.2l.6 9-2.2-1.8-2.2 1.6z" fill="#e5484d" transform="rotate(-6 32 40)"/>`,

  crown: p => `<defs>${shadowDef(p)}${lin(`${p}g`, 0, 0, 1, 0, [[0, '#8a5a00'], [0.22, '#f2b800'], [0.45, '#fff3b0'], [0.7, '#e0a000'], [1, '#7a4e00']])}
    ${lin(`${p}b`, 0, 0, 0, 1, [[0, '#ffe27a'], [1, '#a36d00']])}${rad(`${p}ru`, '35%', '30%', '70%', [[0, '#ffb3b8'], [0.4, '#e5203a'], [1, '#6e0014']])}
    ${rad(`${p}sa`, '35%', '30%', '70%', [[0, '#bfe0ff'], [0.4, '#2f6fe0'], [1, '#0b2a6b']])}${rad(`${p}em`, '35%', '30%', '70%', [[0, '#c6ffd9'], [0.4, '#18a95a'], [1, '#05502a']])}
    ${rad(`${p}pe`, '35%', '30%', '65%', [[0, '#ffffff'], [0.6, '#f1eadf'], [1, '#b9ab95']])}${lin(`${p}v`, 0, 0, 0, 1, [[0, '#b0303e'], [1, '#5a0c16']])}</defs>
    ${shadow(p, 24)}
    <path d="M12 44c0-4 9-6 20-6s20 2 20 6v4H12z" fill="url(#${p}v)"/>
    <path d="M10 22l10 9 6-17 6 13 6-13 6 17 10-9-4 24H14z" fill="url(#${p}g)" stroke="#7a4e00" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M14 46c4-2 11-3 18-3s14 1 18 3v6c-4-2-11-3-18-3s-14 1-18 3z" fill="url(#${p}b)" stroke="#7a4e00" stroke-width=".8"/>
    <path d="M17 33l2 10" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="10" cy="21" r="3" fill="url(#${p}pe)"/><circle cx="26" cy="13" r="3" fill="url(#${p}pe)"/><circle cx="38" cy="13" r="3" fill="url(#${p}pe)"/><circle cx="54" cy="21" r="3" fill="url(#${p}pe)"/>
    <circle cx="32" cy="25" r="3.4" fill="url(#${p}pe)"/>
    <ellipse cx="32" cy="38" rx="4" ry="5" fill="url(#${p}ru)" stroke="#7a4e00" stroke-width=".8"/>
    <circle cx="21" cy="40" r="2.6" fill="url(#${p}sa)" stroke="#7a4e00" stroke-width=".6"/><circle cx="43" cy="40" r="2.6" fill="url(#${p}em)" stroke="#7a4e00" stroke-width=".6"/>
    <rect x="29" y="46.5" width="6" height="4" rx="1" fill="url(#${p}sa)"/><circle cx="20" cy="48.5" r="1.8" fill="url(#${p}ru)"/><circle cx="44" cy="48.5" r="1.8" fill="url(#${p}ru)"/>`,

  glasses: p => `<defs>${shadowDef(p)}${lin(`${p}c`, 0, 0, 0, 1, [[0, '#4d9a6f'], [1, '#1d5a3a']])}${lin(`${p}pg`, 0, 0, 1, 0, [[0, '#efe4c6'], [0.48, '#fffdf5'], [0.5, '#d9cba6'], [0.52, '#fffdf5'], [1, '#efe4c6']])}
    ${lin(`${p}f`, 0, 0, 1, 1, [[0, '#ffe58a'], [0.5, '#c98f00'], [1, '#7a4e00']])}${lin(`${p}gl`, 0, 0, 1, 1, [[0, '#ffffff', 0.85], [0.4, '#cfe8ff', 0.35], [1, '#7fb6e6', 0.45]])}</defs>
    ${shadow(p, 26)}
    <path d="M4 44 32 48l28-4 1 8-29 4-29-4z" fill="url(#${p}c)"/>
    <path d="M6 42c9-4 18-4 26 2 8-6 17-6 26-2l-1 6c-8-3-17-3-25 3-8-6-17-6-25-3z" fill="url(#${p}pg)"/>
    <path d="M10 41c7-2 14-1 19 2M35 43c5-3 12-4 19-2" stroke="#b9a77a" stroke-width=".8" fill="none"/>
    <path d="M10 30 5 37M54 30l5 7" stroke="url(#${p}f)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="31" r="10" fill="url(#${p}gl)" stroke="url(#${p}f)" stroke-width="3"/>
    <circle cx="44" cy="31" r="10" fill="url(#${p}gl)" stroke="url(#${p}f)" stroke-width="3"/>
    <path d="M29 29c2-2 4-2 6 0" stroke="url(#${p}f)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M14 27c1-3 4-5 7-5M38 27c1-3 4-5 7-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
    <ellipse cx="20" cy="42" rx="7" ry="1.2" fill="#000" opacity=".15"/><ellipse cx="44" cy="42" rx="7" ry="1.2" fill="#000" opacity=".15"/>`,

  target: p => `<defs>${shadowDef(p)}${rad(`${p}d`, '40%', '35%', '70%', [[0, '#3a3a3a'], [1, '#0d0d0d']])}${lin(`${p}rim`, 0, 0, 1, 1, [[0, '#e8e8e8'], [0.5, '#9a9a9a'], [1, '#4a4a4a']])}
    ${rad(`${p}r`, '40%', '35%', '70%', [[0, '#ff6b6b'], [1, '#a10f1a']])}${rad(`${p}w`, '40%', '35%', '70%', [[0, '#fffdf2'], [1, '#d8cfb4']])}
    ${rad(`${p}gl`, '30%', '25%', '60%', [[0, '#fff', 0.45], [1, '#fff', 0]])}${lin(`${p}sh2`, 0, 0, 1, 0, [[0, '#9aa3b2'], [0.5, '#f4f6fa'], [1, '#6b7486']])}</defs>
    ${shadow(p, 20)}
    <circle cx="30" cy="32" r="25" fill="url(#${p}rim)"/><circle cx="30" cy="32" r="22.5" fill="url(#${p}d)"/>
    <circle cx="30" cy="32" r="19" fill="url(#${p}r)"/><circle cx="30" cy="32" r="15" fill="url(#${p}w)"/>
    <circle cx="30" cy="32" r="11" fill="url(#${p}r)"/><circle cx="30" cy="32" r="7" fill="url(#${p}w)"/><circle cx="30" cy="32" r="3.4" fill="url(#${p}r)"/>
    <circle cx="30" cy="32" r="22.5" fill="url(#${p}gl)"/>
    <path d="M30 32l22-18" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" transform="translate(1.5 2)"/>
    <path d="M31 31l17-14" stroke="url(#${p}sh2)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 20l6-5" stroke="#2b2b2b" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M49 15.5l2-9 5 5-9 2zM49 15.5l9-2-5-5" fill="#ff8a00" stroke="#b35a00" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M50 15l3.5-6.5M50.5 15.5l6.5-3.5" stroke="#ffd166" stroke-width="1.2"/>`
};

// Картинка достижения: badgeArt('streak-30') — огонь, badgeArt('first-word') — кубок.
// cls — дополнительный класс (размер задаётся в CSS через .badge-art)
export function badgeArt(id, cls = '') {
  const kind = ART[badgeIcon(id)] ? badgeIcon(id) : 'trophy';
  const p = `ba${++n}`;
  return `<svg class="badge-art ${cls}" viewBox="0 0 64 64" aria-hidden="true">${ART[kind](p)}</svg>`;
}
export const BADGE_ART_KINDS = Object.keys(ART);
