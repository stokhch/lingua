// Иллюстрации к текстам об удивительных историях медицины (data/en/library/part9.js): SVG 640×280, в стиле рисунков Лингвы.
// Отдельный модуль; text-art.js подключает EN_MEDICINE_ART в общий список.
const W = 640, H = 280;
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rgrad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</radialGradient>`;
const bg = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const sun = (x, y, r, c = '#ffd76a', glow = .35) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="${glow * .4}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = .85) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-22" cy="4" rx="22" ry="11"/><ellipse cx="24" cy="5" rx="24" ry="10"/><ellipse cx="4" cy="-10" rx="20" ry="13"/></g>`;
// Человечек: платье/костюм цвета c, голова, руки
const person = (x, y, s = 1, c = '#c0392b', skin = '#e8c09a', hair = '#5a3a24') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0l2 -30h14l2 30z" fill="${c}"/><circle cx="0" cy="-38" r="8" fill="${skin}"/><path d="M-8 -40q8 -12 16 0q-2 -9 -8 -9t-8 9z" fill="${hair}"/><path d="M-7 -26l-8 14M7 -26l8 14" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`;
const heartPath = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30C-40 0 -50 -24 -30 -36C-16 -44 -4 -36 0 -26C4 -36 16 -44 30 -36C50 -24 40 0 0 30z"/>`;
const plus = (x, y, r, c = '#e04848') => `<path d="M${x - r / 3} ${y - r}h${r * 2 / 3}v${r * 2 / 3}h${r * 2 / 3}v${r * 2 / 3}h${-r * 2 / 3}v${r * 2 / 3}h${-r * 2 / 3}v${-r * 2 / 3}h${-r * 2 / 3}v${-r * 2 / 3}h${r * 2 / 3}z" fill="${c}"/>`;
const bed = (x, y, s = 1, blanket = '#d9d4c4') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-14" width="80" height="12" fill="${blanket}"/><ellipse cx="-30" cy="-17" rx="9" ry="5" fill="#f1ede2"/><path d="M-42 -26v32M42 -18v24" stroke="#5a4a3a" stroke-width="3"/><path d="M-42 -2h84" stroke="#5a4a3a" stroke-width="3"/></g>`;

// ---------- Сердце: большое сердце и линия кардиограммы ----------
const heart = () => `${bg('mH', [[0, '#ffe3e3'], [1, '#ffd0d6']])}
  ${Array.from({ length: 9 }, (_, i) => `<circle cx="${40 + i * 72}" cy="${30 + (i % 3) * 90}" r="${10 + (i % 4) * 4}" fill="#ffffff" opacity=".35"/>`).join('')}
  <g fill="#f3a2b0" opacity=".5">${heartPath(320, 140, 3.6)}</g>
  <g fill="#e2454f">${heartPath(320, 136, 2.8)}</g>
  <path d="M250 100q-10 -16 6 -26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
  <path d="M0 214h170l14 -40l20 76l18 -100l18 64h400" stroke="#c22f3c" stroke-width="4" fill="none" stroke-linejoin="round"/>
  ${person(88, 214, 1, '#3a78c0')}${person(560, 214, .9, '#e08a2a', '#c99872', '#2a1a10')}
  <path d="M74 190l-10 6M100 190l10 -6" stroke="#3a78c0" stroke-width="4" stroke-linecap="round"/>
  <rect x="0" y="236" width="${W}" height="44" fill="#f7c2cb"/>
  ${[90, 210, 440, 560].map((x, i) => `<g fill="#e2454f" opacity=".7">${heartPath(x, 258, .32 + (i % 2) * .08)}</g>`).join('')}`;

// ---------- Кости: рентгеновский снимок кисти на световом экране ----------
const fingerBones = (x, y, a, lens) => { let out = '', cx = x, cy = y; const r = a * Math.PI / 180; for (const [i, l] of lens.entries()) { const nx = cx + Math.sin(r) * l, ny = cy - Math.cos(r) * l; out += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#eef6ff" stroke-width="${11 - i * 2}" stroke-linecap="round"/><circle cx="${nx}" cy="${ny}" r="${6 - i}" fill="#eef6ff"/>`; cx = nx + Math.sin(r) * 6; cy = ny - Math.cos(r) * 6; } return out; };
const bones = () => `${bg('mB', [[0, '#16324f'], [1, '#0d2238']])}
  <rect x="150" y="18" width="340" height="244" rx="10" fill="#2a5276" stroke="#8fb4d6" stroke-width="4"/>
  <rect x="164" y="32" width="312" height="216" rx="6" fill="#1b3c5c"/>
  <g opacity=".95">
    <path d="M300 246v-40M340 246v-40" stroke="#eef6ff" stroke-width="16" stroke-linecap="round"/>
    ${Array.from({ length: 8 }, (_, i) => `<circle cx="${296 + (i % 4) * 16}" cy="${196 - Math.floor(i / 4) * 14}" r="7" fill="#eef6ff"/>`).join('')}
    ${fingerBones(284, 170, -28, [34, 22, 16])}
    ${fingerBones(298, 168, -8, [44, 26, 18, 14])}
    ${fingerBones(318, 166, 0, [46, 28, 20, 14])}
    ${fingerBones(338, 168, 9, [44, 26, 18, 13])}
    ${fingerBones(356, 172, 20, [38, 22, 15, 12])}
  </g>
  <g transform="translate(70 150)"><path d="M-16 -60q-10 -6 -8 -14q6 -8 14 -2l20 128q10 2 10 12q-4 10 -14 4q-6 4 -10 -4q-2 -10 6 -10z" fill="#eef6ff" opacity=".85"/></g>
  <g transform="translate(560 140)"><path d="M-14 10l6 -22h16l6 22" stroke="#eef6ff" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M-16 10h32" stroke="#eef6ff" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="40" r="22" fill="none" stroke="#ffd76a" stroke-width="2" stroke-dasharray="4 4"/></g>`;

// ---------- Стетоскоп: дети слушают бревно, врач слушает трубкой ----------
const stethoscope = () => `${bg('mS', [[0, '#efe3c8'], [1, '#e2d1ad']])}
  <rect x="0" y="0" width="300" height="${H}" fill="#cfe2ec"/>${cloud(80, 50, .9)}${cloud(220, 70, .7)}
  <rect x="0" y="214" width="300" height="66" fill="#b9a98a"/>
  <path d="M300 0v${H}" stroke="#8a6a44" stroke-width="10"/>
  <rect x="40" y="196" width="200" height="18" rx="9" fill="#8a5a32"/><ellipse cx="40" cy="205" rx="6" ry="9" fill="#c79a6a"/><ellipse cx="240" cy="205" rx="6" ry="9" fill="#c79a6a"/>
  ${person(26, 220, .9, '#3a78c0')}${person(258, 220, .9, '#d8513a', '#e8c09a', '#c08a3a')}
  <path d="M264 202q8 -4 12 2" stroke="#2d3540" stroke-width="2" fill="none"/><path d="M282 196q10 -2 12 6M284 188q14 -4 16 10" stroke="#2d3540" stroke-width="2" fill="none" opacity=".6"/>
  <rect x="310" y="220" width="330" height="60" fill="#9a7a52"/>
  <rect x="470" y="150" width="70" height="10" fill="#6a4a30"/><path d="M478 160v60M532 160v60" stroke="#6a4a30" stroke-width="6"/>
  ${person(505, 152, 1.3, '#7fb07a', '#e8c09a', '#3a2418')}
  <g transform="translate(420 214)"><path d="M-14 0l2 -44h24l2 44z" fill="#2d3540"/><circle cx="0" cy="-54" r="10" fill="#e8c09a"/><path d="M-10 -56q10 -14 20 0q-2 -10 -10 -10t-10 10z" fill="#8a8a8a"/><rect x="-4" y="-46" width="8" height="6" fill="#fff"/></g>
  <path d="M432 166l52 -6" stroke="#c79a6a" stroke-width="7" stroke-linecap="round"/><ellipse cx="486" cy="160" rx="3" ry="7" fill="#a07a4a"/>
  <g transform="translate(360 248) rotate(-12)"><rect x="-26" y="-8" width="52" height="16" rx="8" fill="#fbf6e8" stroke="#cdbf9e"/><ellipse cx="26" cy="0" rx="4" ry="8" fill="#e6dcc4"/></g>`;

// ---------- Пенициллин: чашка с плесенью и чистым кольцом вокруг ----------
const penicillin = () => `${bg('mP', [[0, '#e6eef0'], [1, '#cdd9dc']])}
  <rect x="0" y="200" width="${W}" height="80" fill="#8a6a4a"/><rect x="0" y="200" width="${W}" height="8" fill="#a5845e"/>
  <rect x="40" y="30" width="150" height="110" fill="#9ec7de" stroke="#6a5a4a" stroke-width="6"/><path d="M115 30v110M40 85h150" stroke="#6a5a4a" stroke-width="4"/>
  <g transform="translate(300 170)">
    <ellipse cx="0" cy="34" rx="150" ry="20" fill="#000" opacity=".12"/>
    <ellipse cx="0" cy="0" rx="140" ry="50" fill="#f3e9b6" stroke="#cfd8db" stroke-width="8"/>
    ${Array.from({ length: 60 }, (_, i) => { const a = i * 2.39, rr = 70 + (i * 37) % 60; const x = Math.cos(a) * rr, y = Math.sin(a) * rr * .36; return Math.hypot(x / 140, y / 50) < .92 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3 + i % 3}" fill="#e0b84a"/>` : ''; }).join('')}
    <ellipse cx="-18" cy="-4" rx="56" ry="22" fill="#fbf4d4"/>
    <ellipse cx="-18" cy="-4" rx="30" ry="12" fill="#5c9a4a"/><ellipse cx="-24" cy="-7" rx="16" ry="6" fill="#8cc46a"/>
    ${Array.from({ length: 8 }, (_, i) => `<circle cx="${-18 + Math.cos(i) * 26}" cy="${-4 + Math.sin(i) * 9}" r="5" fill="#4a8a3c"/>`).join('')}
    <path d="M-120 -16q60 -40 200 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>
  </g>
  <g transform="translate(540 200)"><rect x="-30" y="-8" width="60" height="8" rx="3" fill="#2d3540"/><path d="M-6 -8v-40l20 -30" stroke="#2d3540" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="6" y="-100" width="16" height="34" rx="4" transform="rotate(30 14 -83)" fill="#3a4450"/><rect x="-24" y="-54" width="40" height="6" fill="#3a4450"/></g>
  <g transform="translate(110 200)"><rect x="-8" y="-60" width="16" height="60" rx="6" fill="#d8eef4" stroke="#8aa" stroke-width="2"/><rect x="-7" y="-28" width="14" height="27" rx="5" fill="#7fc07a"/></g>`;

// ---------- Найтингейл: тёмный госпиталь, медсестра с лампой ----------
const nightingale = () => `${bg('mN', [[0, '#1d2333'], [1, '#2c3346']])}
  <defs>${rgrad('mNg', [[0, '#ffd98a', .75], [.45, '#ffb84a', .25], [1, '#ffb84a', 0]])}</defs>
  ${[90, 250, 410, 570].map(x => `<path d="M${x - 40} 150v-90q40 -40 80 0v90z" fill="#141a28"/><path d="M${x - 34} 146v-82q34 -32 68 0v82z" fill="#2c3a5c" opacity=".7"/><circle cx="${x + 10}" cy="80" r="8" fill="#e8eef8" opacity=".5"/>`).join('')}
  <rect x="0" y="150" width="${W}" height="130" fill="#3a3a44"/>
  <circle cx="330" cy="170" r="150" fill="url(#mNg)"/>
  ${bed(110, 214, 1.3)}${bed(520, 214, 1.3)}${bed(190, 260, 1.4, '#cfc8b4')}${bed(470, 262, 1.4, '#cfc8b4')}
  <g transform="translate(330 236)"><path d="M-20 0l4 -70h32l4 70z" fill="#2a2a34"/><path d="M-16 -66h32l2 24h-36z" fill="#f1ede2"/><circle cx="0" cy="-82" r="11" fill="#e8c09a"/><path d="M-12 -84q12 -18 24 0v-4q-12 -14 -24 0z" fill="#4a2e1e"/><path d="M-11 -90h22l-2 -6h-18z" fill="#fff"/>
    <path d="M14 -56l18 6" stroke="#2a2a34" stroke-width="6" stroke-linecap="round"/><path d="M32 -50v-6" stroke="#8a6a3a" stroke-width="2"/><path d="M26 -56h12l-2 22h-8z" fill="#ffe7a8" stroke="#8a6a3a" stroke-width="2"/><circle cx="32" cy="-44" r="4" fill="#fff6c8"/></g>`;

// ---------- Дженнер: корова, доярка с ведром, мальчик и врач ----------
const cow = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-34" rx="44" ry="24" fill="#fbfbf6"/><ellipse cx="-12" cy="-40" rx="14" ry="10" fill="#4a3a30"/><ellipse cx="22" cy="-28" rx="11" ry="8" fill="#4a3a30"/>
  <path d="M-34 -14v22M-20 -12v22M22 -12v22M34 -14v22" stroke="#e8e4d8" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(48 -48)"><ellipse cx="0" cy="0" rx="13" ry="16" fill="#fbfbf6"/><ellipse cx="2" cy="12" rx="10" ry="7" fill="#f2b8b0"/><circle cx="-4" cy="-4" r="2.2" fill="#222"/><circle cx="6" cy="-4" r="2.2" fill="#222"/><path d="M-10 -14l-8 -6M10 -14l8 -6" stroke="#d6c7a8" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M-44 -40q-12 6 -8 26" stroke="#e8e4d8" stroke-width="3" fill="none"/></g>`;
const jenner = () => `${bg('mJ', [[0, '#9fd0ef'], [1, '#e6f4fb']])}${sun(560, 50, 18)}${cloud(150, 50, 1)}${cloud(380, 36, .7)}
  <path d="M0 150q160 -40 320 -14t320 -10V${H}H0z" fill="#8cc46a"/><path d="M0 190q200 -30 400 -6t240 0V${H}H0z" fill="#6fae52"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 72} 168h56" stroke="#a07a4a" stroke-width="4"/><path d="M${i * 72 + 4} 160v24" stroke="#8a6a3a" stroke-width="5"/>`).join('')}
  ${cow(150, 236, 1.3)}
  ${person(270, 240, 1.2, '#7aa0d8', '#e8c09a', '#a0602a')}<path d="M262 204h16l3 22h-22z" fill="#fff" opacity=".9"/>
  <g transform="translate(298 236)"><path d="M-10 0l2 -18h16l2 18z" fill="#b0b8c0"/><path d="M-8 -18q8 -12 16 0" stroke="#7a828a" stroke-width="2" fill="none"/></g>
  <g transform="translate(430 236)"><path d="M-14 0l2 -50h24l2 50z" fill="#3a3a48"/><circle cx="0" cy="-60" r="10" fill="#e8c09a"/><path d="M-10 -62q10 -14 20 0q0 -10 -10 -10t-10 10z" fill="#e8e8e8"/><rect x="-4" y="-52" width="8" height="6" fill="#fff"/><path d="M10 -40l22 10" stroke="#3a3a48" stroke-width="5" stroke-linecap="round"/></g>
  ${person(488, 240, .9, '#c0392b', '#e8c09a', '#3a2418')}
  <circle cx="470" cy="210" r="5" fill="#ffffff" stroke="#c0392b" stroke-width="2"/>`;

// ---------- Рентген: светящаяся трубка и снимок руки с кольцом ----------
const xray = () => `${bg('mX', [[0, '#141826'], [1, '#232a3c']])}
  <defs>${rgrad('mXg', [[0, '#b8f0ff', .9], [.5, '#6fd0ef', .25], [1, '#6fd0ef', 0]])}${rgrad('mXs', [[0, '#c8ffd8', .5], [1, '#c8ffd8', 0]])}</defs>
  <rect x="0" y="210" width="${W}" height="70" fill="#3a2e24"/><rect x="0" y="210" width="${W}" height="6" fill="#5a4634"/>
  <circle cx="150" cy="140" r="110" fill="url(#mXg)"/>
  <g transform="translate(150 140)"><ellipse cx="0" cy="0" rx="62" ry="34" fill="#bfeaf6" opacity=".55" stroke="#e8fbff" stroke-width="3"/><path d="M-62 0h-40M62 0h40" stroke="#c8a070" stroke-width="6"/><circle cx="0" cy="0" r="10" fill="#fff"/><path d="M-102 0v70M102 0v70" stroke="#5a4634" stroke-width="5"/></g>
  <rect x="350" y="40" width="220" height="170" rx="6" fill="#0b1a1e" stroke="#6a7a80" stroke-width="5"/>
  <rect x="358" y="48" width="204" height="154" fill="url(#mXs)"/>
  <g transform="translate(460 196)" stroke="#e8fff0" stroke-linecap="round" fill="none" opacity=".95">
    <path d="M-20 0v-30M10 0v-30" stroke-width="10"/>
    <path d="M-34 -40l-30 -36M-14 -46l-8 -66M2 -48v-74M18 -46l10 -66M32 -40l26 -48" stroke-width="8"/>
    <circle cx="2" cy="-100" r="7" stroke="#ffd76a" stroke-width="5"/>
  </g>
  <path d="M220 200l130 -40" stroke="#6fd0ef" stroke-width="2" stroke-dasharray="6 8" opacity=".6"/>`;

// ---------- Земмельвейс: таз, кувшин и руки в мыльной пене ----------
const semmelweis = () => `${bg('mW', [[0, '#e8f1f4'], [1, '#d4e4ea']])}
  <rect x="40" y="26" width="130" height="150" fill="#b8d8ea" stroke="#7a8a94" stroke-width="6"/><path d="M105 26v150M40 100h130" stroke="#7a8a94" stroke-width="4"/>
  ${[480, 560].map(x => `<rect x="${x - 30}" y="30" width="60" height="80" rx="4" fill="#fff" opacity=".7"/>`).join('')}
  <rect x="0" y="190" width="${W}" height="90" fill="#b49a78"/><rect x="0" y="190" width="${W}" height="8" fill="#c9b08c"/>
  <rect x="230" y="168" width="200" height="22" fill="#7a5a3a"/>
  <path d="M250 168q80 50 160 0z" fill="#f4f8fa" stroke="#9aaab4" stroke-width="4"/><ellipse cx="330" cy="168" rx="80" ry="12" fill="#bfe0ee"/>
  <g transform="translate(450 124) rotate(-38)"><path d="M-20 40l6 -56h28l6 56z" fill="#eef3f6" stroke="#9aaab4" stroke-width="3"/><path d="M14 -10q20 0 18 22" stroke="#9aaab4" stroke-width="5" fill="none"/></g>
  <path d="M408 126q-18 10 -36 34" stroke="#7fc4e2" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
  <g transform="translate(330 150)"><path d="M-70 10q20 -30 56 -18l14 -2q-6 10 -16 14q20 14 0 16z" fill="#e8c09a"/><path d="M70 10q-20 -30 -56 -18l-14 -2q6 10 16 14q-20 14 0 16z" fill="#d9ae86"/><path d="M-110 6h40M110 6h-40" stroke="#2d3540" stroke-width="18" stroke-linecap="round"/></g>
  ${Array.from({ length: 14 }, (_, i) => `<circle cx="${270 + (i * 37) % 130}" cy="${118 + (i * 23) % 40}" r="${4 + i % 4}" fill="#fff" stroke="#b9d8e6" stroke-width="1.5" opacity=".9"/>`).join('')}
  <rect x="200" y="176" width="26" height="14" rx="4" fill="#f2e7c4"/>
  ${plus(580, 160, 20)}`;

// ---------- Гейдж: железная дорога в горах Вермонта, витрина с черепом и стержнем ----------
const gage = () => `${bg('mG', [[0, '#cfe3f0'], [1, '#f2ead8']])}${cloud(90, 40, .8)}${cloud(260, 60, .6)}
  <path d="M0 140l80 -50l70 40l90 -70l90 60l60 -30v${H}H0z" fill="#7c9a6a"/><path d="M0 170l100 -40l120 30l80 -20V${H}H0z" fill="#5e7e50"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${20 + i * 50} ${170 - (i % 2) * 8}l12 -30l12 30z" fill="#3f6a3a"/>`).join('')}
  <path d="M0 236l360 -56" stroke="#6a5a4a" stroke-width="16"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 30} ${236 - i * 4.7}l6 -14" stroke="#5a3a24" stroke-width="5"/>`).join('')}
  <rect x="360" y="0" width="280" height="${H}" fill="#3a2e2a"/>
  <rect x="394" y="30" width="216" height="210" rx="6" fill="#4a3c36" stroke="#b08a5a" stroke-width="6"/><rect x="404" y="40" width="196" height="190" fill="#e9e1cc" opacity=".25"/>
  <rect x="404" y="200" width="196" height="30" fill="#5a3a24"/>
  <g transform="translate(500 150)"><path d="M-36 0q-8 -50 30 -58q44 -6 46 40q0 18 -10 26v14h-52v-12q-12 -2 -14 -10z" fill="#f0e8d4"/><ellipse cx="-12" cy="-6" rx="9" ry="8" fill="#3a2e2a"/><ellipse cx="14" cy="-6" rx="9" ry="8" fill="#3a2e2a"/><path d="M0 8l-4 8h8z" fill="#3a2e2a"/><path d="M-18 26v-6M-8 26v-6M2 26v-6M12 26v-6" stroke="#b8ac94" stroke-width="2"/></g>
  <path d="M440 220l120 -186" stroke="#7a7a80" stroke-width="7" stroke-linecap="round"/><path d="M560 34l4 -8" stroke="#9a9aa0" stroke-width="3" stroke-linecap="round"/>
  ${person(250, 200, .9, '#a04a2a', '#e8c09a', '#3a2418')}<path d="M262 178l20 -22" stroke="#7a7a80" stroke-width="4" stroke-linecap="round"/>`;

// ---------- HeLa: микроскоп и делящиеся светящиеся клетки ----------
const cell = (x, y, r, c = '#ff8fb0') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r * .8}" fill="${c}" opacity=".55"/><circle cx="${x + r * .12}" cy="${y - r * .1}" r="${r * .32}" fill="#7a3aa0" opacity=".8"/>`;
const hela = () => `${bg('mL', [[0, '#1c1f3a'], [1, '#2c2452']])}
  ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 131) % W}" cy="${(i * 53) % 200}" r="${1 + (i % 3) * .6}" fill="#fff" opacity="${.3 + (i % 4) * .1}"/>`).join('')}
  <circle cx="420" cy="140" r="118" fill="#3a2c62" stroke="#c8b8ff" stroke-width="6"/><circle cx="420" cy="140" r="108" fill="#ffe8f0" opacity=".12"/>
  ${[[380, 100, 22], [440, 92, 20], [470, 150, 24], [400, 170, 21], [350, 150, 18], [452, 200, 18], [500, 108, 15]].map(([x, y, r]) => cell(x, y, r)).join('')}
  <g transform="translate(424 136)"><circle cx="-12" cy="0" r="14" fill="#ffb0c8" opacity=".6"/><circle cx="12" cy="0" r="14" fill="#ffb0c8" opacity=".6"/><circle cx="-12" cy="0" r="5" fill="#7a3aa0"/><circle cx="12" cy="0" r="5" fill="#7a3aa0"/></g>
  <rect x="0" y="236" width="${W}" height="44" fill="#14162a"/>
  <g transform="translate(150 236)" fill="#d8dcf0"><rect x="-50" y="-10" width="100" height="10" rx="4"/><path d="M20 -10v-90q0 -20 -20 -24" stroke="#d8dcf0" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="-40" y="-60" width="60" height="8" rx="3"/><rect x="-26" y="-150" width="22" height="70" rx="6" transform="rotate(-18 -15 -115)"/><circle cx="24" cy="-60" r="9" fill="#9aa0c0"/></g>
  <path d="M250 200q20 -30 60 -40" stroke="#c8b8ff" stroke-width="2" stroke-dasharray="5 6" fill="none"/>
  <g transform="translate(590 40)" stroke-width="3" fill="none">${Array.from({ length: 8 }, (_, i) => `<path d="M${-14 * Math.sin(i * .8)} ${i * 22}h${28 * Math.sin(i * .8)}" stroke="#ffd76a" opacity=".8"/>`).join('')}<path d="M0 0q20 40 0 80t0 80" stroke="#8fd6ee"/><path d="M0 0q-20 40 0 80t0 80" stroke="#ff8fb0"/></g>`;

export const EN_MEDICINE_ART = {
  'en-med-heart': { draw: heart, label: 'Большое красное сердце, под ним линия кардиограммы, бегут человечки' },
  'en-med-bones': { draw: bones, label: 'Рентгеновский снимок кисти руки на светящемся экране, рядом бедренная кость и крошечная косточка уха' },
  'en-med-stethoscope': { draw: stethoscope, label: 'Дети слушают звук через бревно, а врач слушает пациентку деревянной трубкой' },
  'en-med-penicillin': { draw: penicillin, label: 'Чашка с бактериями, в центре зелёная плесень и чистое кольцо вокруг неё, рядом микроскоп' },
  'en-med-nightingale': { draw: nightingale, label: 'Ночной госпиталь с кроватями, медсестра идёт с лампой' },
  'en-med-jenner': { draw: jenner, label: 'Зелёный луг, корова, доярка с ведром, врач и мальчик' },
  'en-med-xray': { draw: xray, label: 'Светящаяся трубка в тёмной лаборатории и снимок руки с кольцом на экране' },
  'en-med-semmelweis': { draw: semmelweis, label: 'Руки моются над тазом, из кувшина льётся вода, вокруг мыльные пузыри' },
  'en-med-gage': { draw: gage, label: 'Железная дорога в горах Вермонта и музейная витрина с черепом и железным стержнем' },
  'en-med-hela': { draw: hela, label: 'Под микроскопом светятся и делятся клетки, рядом спираль ДНК' }
};
