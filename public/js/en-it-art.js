// Иллюстрации к текстам о работе в IT и командной работе (data/en/library/it-team.js): SVG 640×280, в стиле Лингвы.
// Отдельный модуль; text-art.js подключает EN_IT_ART в общий список.
const W = 640, H = 280;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const bg = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
// Человек по пояс (сидит за столом или стоит): x — центр, y — линия плеч
const bust = (x, y, s = 1, shirt = '#2f6fb5', hair = '#4a3020', skin = '#e8c09a') => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-26 40q0 -34 26 -36q26 2 26 36z" fill="${shirt}"/><rect x="-5" y="-8" width="10" height="10" fill="${skin}"/>
  <circle cx="0" cy="-22" r="16" fill="${skin}"/><path d="M-16 -24q0 -18 16 -18q16 0 16 18q-6 -10 -16 -10q-10 0 -16 10z" fill="${hair}"/>
  <circle cx="-5" cy="-21" r="1.8" fill="#333"/><circle cx="5" cy="-21" r="1.8" fill="#333"/><path d="M-5 -13q5 4 10 0" stroke="#a0543a" stroke-width="1.6" fill="none"/></g>`;
// Человек в рост
const standing = (x, y, s = 1, shirt = '#2f6fb5', hair = '#4a3020', legs = '#34425a') => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-9" y="-40" width="8" height="40" rx="3" fill="${legs}"/><rect x="1" y="-40" width="8" height="40" rx="3" fill="${legs}"/>
  <path d="M-14 -40v-34q0 -10 14 -10q14 0 14 10v34z" fill="${shirt}"/>
  <circle cx="0" cy="-96" r="11" fill="#e8c09a"/><path d="M-11 -98q0 -13 11 -13q11 0 11 13q-5 -7 -11 -7q-6 0 -11 7z" fill="${hair}"/></g>`;
const codeLines = (x, y, w, n, seed = 0, cs = ['#7fc8ff', '#ffd76a', '#9be39b', '#f59ac0', '#c8d0dc']) => Array.from({ length: n }, (_, i) => {
  const ind = ((i + seed) % 4 === 1 || (i + seed) % 4 === 2) ? 12 : 0, len = (w - ind) * (.35 + (((i * 7 + seed * 3) % 6) / 10));
  return `<rect x="${x + ind}" y="${y + i * 9}" width="${len}" height="4" rx="2" fill="${cs[(i + seed) % cs.length]}" opacity=".9"/>`;
}).join('');
const monitor = (x, y, w = 120, h = 78, seed = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#2a2f3a"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="2" fill="#1b2130"/>
  ${codeLines(x + 12, y + 13, w - 24, Math.floor((h - 18) / 9), seed)}<rect x="${x + w / 2 - 5}" y="${y + h}" width="10" height="14" fill="#4b5262"/><rect x="${x + w / 2 - 22}" y="${y + h + 12}" width="44" height="5" rx="2" fill="#4b5262"/>`;
const laptop = (x, y, s = 1, seed = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 -52h80v50h-80z" fill="#3a4150"/><rect x="-36" y="-48" width="72" height="42" fill="#1b2130"/>
  ${codeLines(-30, -42, 60, 4, seed)}<path d="M-50 0h100l-6 6h-88z" fill="#9aa3b2"/></g>`;
const mug = (x, y, c = '#d8513a') => `<g transform="translate(${x} ${y})"><rect x="-8" y="-16" width="16" height="16" rx="2" fill="${c}"/><path d="M8 -12q7 0 7 5t-7 5" stroke="${c}" stroke-width="3" fill="none"/><path d="M-3 -20q-3 -5 0 -9M3 -20q-3 -5 0 -9" stroke="#bbb" stroke-width="1.4" fill="none"/></g>`;
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0l3 -22h18l3 22z" fill="#c77a4a"/>${[-30, -12, 8, 26].map((a, i) => `<ellipse cx="${Math.sin(a / 40) * 16}" cy="${-34 - (i % 2) * 8}" rx="6" ry="18" fill="${['#3f8a3a', '#4f9a44'][i % 2]}" transform="rotate(${a} ${Math.sin(a / 40) * 16} ${-30})"/>`).join('')}</g>`;
const sticky = (x, y, c, r = 0) => `<g transform="rotate(${r} ${x + 17} ${y + 15})"><rect x="${x}" y="${y}" width="34" height="30" fill="${c}"/><rect x="${x + 5}" y="${y + 8}" width="22" height="3" fill="#00000030"/><rect x="${x + 5}" y="${y + 15}" width="16" height="3" fill="#00000030"/></g>`;
const bubble = (x, y, w, txt, c = '#fff', tc = '#333') => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="26" rx="13" fill="${c}"/><path d="M14 26l-4 10l14 -10z" fill="${c}"/><text x="${w / 2}" y="17" font-family="sans-serif" font-size="13" font-weight="bold" fill="${tc}" text-anchor="middle">${txt}</text></g>`;
const desk = (y = 214, c = '#c9a27a') => `<rect x="0" y="${y}" width="${W}" height="10" fill="${c}"/><rect x="0" y="${y + 10}" width="${W}" height="${H - y - 10}" fill="#a98563"/>`;
const windowFrame = (x, y, w, h, sky = '#bfe2f7') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-width="6"/><rect x="${x + w / 2 - 2}" y="${y}" width="4" height="${h}" fill="#fff"/>`;

// ---------- Первый день: светлый офис, новенькая с ноутбуком, коллега машет ----------
const firstday = () => `${bg('iF', [[0, '#f5efe4'], [1, '#e9dfcf']])}
  ${windowFrame(40, 30, 170, 110)}<path d="M40 120l40 -30l30 18l40 -34l60 46v20H40z" fill="#9cc78a" opacity=".8"/>
  ${windowFrame(430, 30, 170, 110)}<rect x="450" y="80" width="30" height="60" fill="#c6d2df"/><rect x="490" y="64" width="40" height="76" fill="#b2c1d2"/><rect x="540" y="90" width="34" height="50" fill="#c6d2df"/>
  <text x="320" y="98" font-family="sans-serif" font-size="22" font-weight="bold" fill="#5a6b8a" text-anchor="middle">Welcome, Anna!</text>
  <path d="M230 46h180" stroke="#e2b33a" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${236 + i * 20} 46l10 14l10 -14" fill="${['#d8513a', '#2f6fb5', '#3f8a3a'][i % 3]}"/>`).join('')}
  ${bust(250, 170, 1.15, '#e07a5f', '#7a4a2a')}${bust(450, 168, 1.1, '#3f8a3a', '#222')}
  <path d="M478 150l18 -30" stroke="#3f8a3a" stroke-width="9" stroke-linecap="round"/><circle cx="498" cy="117" r="7" fill="#e8c09a"/>
  ${desk()}${laptop(250, 214, 1.1, 1)}${mug(330, 214)}${laptop(450, 214, 1, 3)}${plant(590, 214, 1.1)}${plant(60, 214, .9)}`;

// ---------- Стендап: команда стоит у доски с задачами ----------
const board = (x, y, w, h, cols = ['TO DO', 'IN PROGRESS', 'DONE']) => {
  const cw = w / cols.length;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fdfdfb" stroke="#b7bcc6" stroke-width="4"/>
  ${cols.map((c, i) => `<text x="${x + cw * i + cw / 2}" y="${y + 20}" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5a6b8a" text-anchor="middle">${c}</text>${i ? `<path d="M${x + cw * i} ${y + 8}V${y + h - 8}" stroke="#d6dae2" stroke-width="2"/>` : ''}`).join('')}`;
};
const standup = () => `${bg('iS', [[0, '#eef3f8'], [1, '#dde6ef']])}<rect x="0" y="236" width="${W}" height="44" fill="#b9a58c"/>
  ${board(150, 24, 340, 150)}
  ${[[164, 54, '#ffe27a', -3], [206, 58, '#9fd8f5', 2], [170, 96, '#f6a5c0', 1], [210, 104, '#ffe27a', -2], [170, 138, '#9fd8f5', 3]].map(a => sticky(...a)).join('')}
  ${[[280, 54, '#f6a5c0', 2], [322, 62, '#ffe27a', -2], [290, 104, '#9fd8f5', -1]].map(a => sticky(...a)).join('')}
  ${[[392, 54, '#b5e3a1', -2], [434, 60, '#b5e3a1', 3], [400, 102, '#b5e3a1', 1], [440, 110, '#b5e3a1', -3]].map(a => sticky(...a)).join('')}
  <g transform="translate(560 40)"><circle r="26" fill="#fff" stroke="#5a6b8a" stroke-width="4"/><path d="M0 0V-16M0 0H-12" stroke="#333" stroke-width="3" stroke-linecap="round"/></g>
  ${standing(90, 262, 1.3, '#e07a5f', '#7a4a2a')}${standing(200, 266, 1.35, '#2f6fb5', '#222')}${standing(310, 264, 1.3, '#8e5fb5', '#c8902a')}
  ${standing(420, 266, 1.38, '#3f8a3a', '#4a3020')}${standing(540, 262, 1.3, '#e2b33a', '#222')}
  ${bubble(26, 74, 100, 'Yesterday…', '#fff', '#5a6b8a')}${bubble(470, 186, 80, 'Today…', '#fff', '#5a6b8a')}`;

// ---------- Баг: жук на экране с кнопкой Pay, лупа ----------
const beetle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${[-14, 0, 14].map(d => `<path d="M-14 ${d}l-16 ${d / 2 - 6}M14 ${d}l16 ${d / 2 - 6}" stroke="#2a2f3a" stroke-width="3" stroke-linecap="round"/>`).join('')}
  <ellipse cx="0" cy="4" rx="18" ry="24" fill="#d8513a"/><path d="M0 -20V28" stroke="#2a2f3a" stroke-width="2"/>
  <circle cx="-8" cy="-2" r="4" fill="#2a2f3a"/><circle cx="8" cy="12" r="4" fill="#2a2f3a"/><circle cx="7" cy="-8" r="3" fill="#2a2f3a"/>
  <circle cx="0" cy="-24" r="10" fill="#2a2f3a"/><path d="M-4 -32l-8 -12M4 -32l8 -12" stroke="#2a2f3a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-4" cy="-26" r="2.4" fill="#fff"/><circle cx="4" cy="-26" r="2.4" fill="#fff"/></g>`;
const bug = () => `${bg('iB', [[0, '#fbeee2'], [1, '#f1dccb']])}
  <g transform="translate(110 30)"><rect width="150" height="230" rx="18" fill="#2a2f3a"/><rect x="10" y="16" width="130" height="198" rx="6" fill="#fff"/>
  <rect x="22" y="30" width="106" height="60" rx="4" fill="#9fd8f5"/><path d="M50 40h30v40h-30z" fill="#e2b33a"/><path d="M50 40l15 6v40l-15 -6z" fill="#c8902a"/>
  <rect x="22" y="100" width="80" height="6" rx="3" fill="#c8d0dc"/><rect x="22" y="112" width="56" height="6" rx="3" fill="#c8d0dc"/>
  <rect x="22" y="160" width="106" height="34" rx="8" fill="#3f8a3a"/><text x="75" y="183" font-family="sans-serif" font-size="16" font-weight="bold" fill="#fff" text-anchor="middle">PAY</text>
  <circle cx="110" cy="168" r="14" fill="none" stroke="#e2b33a" stroke-width="3" opacity=".9"/><circle cx="110" cy="168" r="22" fill="none" stroke="#e2b33a" stroke-width="2" opacity=".6"/></g>
  <text x="300" y="80" font-family="sans-serif" font-size="30" font-weight="bold" fill="#d8513a">×2 !</text>
  ${beetle(410, 150, 1.6)}
  <g transform="translate(500 150) rotate(-30)"><circle r="44" fill="#ffffff55" stroke="#5a6b8a" stroke-width="8"/><rect x="-6" y="44" width="12" height="54" rx="5" fill="#7a5a3a"/></g>
  <g transform="translate(290 200)"><rect width="110" height="54" rx="6" fill="#fff" stroke="#c8d0dc" stroke-width="2"/><text x="10" y="20" font-family="sans-serif" font-size="11" font-weight="bold" fill="#d8513a">BUG REPORT</text>
  <rect x="10" y="28" width="80" height="4" fill="#c8d0dc"/><rect x="10" y="36" width="60" height="4" fill="#c8d0dc"/><rect x="10" y="44" width="70" height="4" fill="#c8d0dc"/></g>`;

// ---------- Удалённая работа: дом у моря, видеозвонок, кот на клавиатуре ----------
const remote = () => `${bg('iR', [[0, '#fff3e3'], [1, '#f2e2cc']])}
  <rect x="380" y="24" width="220" height="140" fill="#8cc4ec"/><rect x="380" y="110" width="220" height="54" fill="#2f6fb5"/><path d="M380 150q60 -10 120 -2t100 -4V164H380z" fill="#f3e2b8"/>
  <circle cx="540" cy="62" r="18" fill="#ffd76a"/>${[0, 1, 2].map(i => `<path d="M${400 + i * 60} ${124 + (i % 2) * 8}q8 -4 16 0t16 0" stroke="#cfe8f5" stroke-width="2" fill="none"/>`).join('')}
  <rect x="380" y="24" width="220" height="140" fill="none" stroke="#fff" stroke-width="8"/><rect x="487" y="24" width="6" height="140" fill="#fff"/>
  <rect x="60" y="40" width="270" height="160" rx="8" fill="#2a2f3a"/><rect x="68" y="48" width="254" height="144" fill="#1b2130"/>
  ${[[68, 48, '#3a4a66', '#e07a5f', '#7a4a2a'], [195, 48, '#3a5a4a', '#3f8a3a', '#222'], [68, 120, '#5a3a4a', '#8e5fb5', '#c8902a'], [195, 120, '#4a4a3a', '#e2b33a', '#222']].map(([x, y, c, sh, hr]) => `<rect x="${x + 2}" y="${y + 2}" width="123" height="68" fill="${c}"/><g transform="translate(${x + 64} ${y + 52}) scale(.55)">${bust(0, 0, 1, sh, hr)}</g>`).join('')}
  <rect x="180" y="200" width="30" height="16" fill="#4b5262"/><rect x="150" y="214" width="90" height="6" rx="2" fill="#4b5262"/>
  ${desk(222)}<rect x="120" y="226" width="160" height="12" rx="3" fill="#ced4dc"/>
  <g transform="translate(200 224)"><ellipse cx="0" cy="-6" rx="34" ry="14" fill="#e08a3a"/><circle cx="30" cy="-18" r="12" fill="#e08a3a"/><path d="M22 -28l3 -10l6 8M34 -28l5 -9l3 10" fill="#e08a3a"/><circle cx="34" cy="-19" r="2" fill="#333"/><path d="M-34 -8q-20 -6 -16 -24" stroke="#e08a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-10 -14l6 4M4 -16l6 4" stroke="#b8622a" stroke-width="3"/></g>
  ${mug(330, 222, '#2f6fb5')}${plant(580, 222, 1)}`;

// ---------- Спринт: доска задач, стрелка цикла, календарь на две недели ----------
const sprint = () => `${bg('iP', [[0, '#eaf2f6'], [1, '#d9e6ee']])}
  ${board(30, 30, 380, 220)}
  ${[0, 1, 2, 3].map(i => sticky(48 + (i % 2) * 48, 60 + Math.floor(i / 2) * 44, ['#ffe27a', '#f6a5c0', '#9fd8f5', '#ffe27a'][i], (i % 3) - 1)).join('')}
  ${sticky(52, 164, '#f6a5c0', 2)}
  ${[0, 1, 2].map(i => sticky(168 + (i % 2) * 44, 60 + Math.floor(i / 2) * 44, ['#9fd8f5', '#ffe27a', '#f6a5c0'][i], 1 - i)).join('')}
  ${[0, 1, 2, 3, 4].map(i => sticky(296 + (i % 2) * 48, 60 + Math.floor(i / 2) * 44, '#b5e3a1', (i % 3) - 1)).join('')}
  <path d="M120 222q80 26 180 0" stroke="#e2b33a" stroke-width="4" fill="none"/><path d="M300 222l-12 -6l2 12z" fill="#e2b33a"/>
  <g transform="translate(520 140)"><circle r="78" fill="none" stroke="#2f6fb5" stroke-width="10" stroke-dasharray="380 110"/><path d="M58 -54l22 2l-6 22z" fill="#2f6fb5"/>
  <rect x="-48" y="-40" width="96" height="78" rx="6" fill="#fff" stroke="#c8d0dc" stroke-width="2"/><rect x="-48" y="-40" width="96" height="16" rx="6" fill="#d8513a"/>
  ${Array.from({ length: 14 }, (_, i) => `<rect x="${-40 + (i % 7) * 12}" y="${-16 + Math.floor(i / 7) * 22}" width="9" height="14" rx="1.5" fill="${i < 9 ? '#9be39b' : '#e6e9ee'}"/>`).join('')}
  <text x="0" y="62" font-family="sans-serif" font-size="12" font-weight="bold" fill="#5a6b8a" text-anchor="middle">2 WEEKS</text></g>`;

// ---------- Код-ревью: дифф с плюсами и минусами, комментарии, галочка ----------
const review = () => `${bg('iV', [[0, '#f3f0fa'], [1, '#e4def2']])}
  <rect x="40" y="26" width="360" height="230" rx="8" fill="#fff" stroke="#c8c0dc" stroke-width="2"/><rect x="40" y="26" width="360" height="28" rx="8" fill="#ece8f6"/>
  <text x="56" y="45" font-family="monospace" font-size="13" font-weight="bold" fill="#5a4a8a">Pull request #42</text>
  ${Array.from({ length: 16 }, (_, i) => { const t = [0, 0, 1, 1, 0, 2, 2, 2, 0, 0, 1, 0, 0, 2, 0, 0][i]; const c = ['#fff', '#fde3e3', '#ddf5dd'][t];
    return `<rect x="44" y="${60 + i * 12}" width="352" height="12" fill="${c}"/><text x="52" y="${70 + i * 12}" font-family="monospace" font-size="10" fill="${['#aaa', '#d8513a', '#3f8a3a'][t]}">${[' ', '−', '+'][t]}</text><rect x="${68 + ((i % 4 === 1 || i % 4 === 2) ? 14 : 0)}" y="${63 + i * 12}" width="${80 + ((i * 37) % 170)}" height="5" rx="2" fill="${['#c8d0dc', '#e8a0a0', '#8fd08f'][t]}"/>`; }).join('')}
  <g transform="translate(330 98)"><circle r="13" fill="#3f8a3a"/><text y="5" font-family="sans-serif" font-size="13" font-weight="bold" fill="#fff" text-anchor="middle">K</text></g>
  <g transform="translate(420 70)"><rect width="190" height="58" rx="10" fill="#fff" stroke="#c8c0dc" stroke-width="2"/><path d="M0 22l-14 6l14 6z" fill="#fff"/>
  <text x="14" y="24" font-family="sans-serif" font-size="12" fill="#333">What happens if</text><text x="14" y="42" font-family="sans-serif" font-size="12" fill="#333">the list is empty?</text></g>
  <g transform="translate(420 146)"><rect width="190" height="40" rx="10" fill="#fff" stroke="#c8c0dc" stroke-width="2"/><text x="14" y="25" font-family="sans-serif" font-size="12" fill="#333">Nice name! 👍</text></g>
  <g transform="translate(420 202)"><rect width="190" height="42" rx="21" fill="#3f8a3a"/><path d="M22 21l8 8l14 -16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><text x="112" y="26" font-family="sans-serif" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle">Approved</text></g>`;

// ---------- Дедлайн: календарь с пятницей, часы, команда за работой ----------
const deadline = () => `${bg('iD', [[0, '#fff1e0'], [1, '#f6dcc0']])}
  <g transform="translate(40 26)"><rect width="250" height="120" rx="8" fill="#fff" stroke="#d8c2a8" stroke-width="2"/><rect width="250" height="26" rx="8" fill="#d8513a"/>
  ${['MON', 'TUE', 'WED', 'THU', 'FRI'].map((d, i) => `<text x="${25 + i * 50}" y="48" font-family="sans-serif" font-size="11" font-weight="bold" fill="#8a7a6a" text-anchor="middle">${d}</text><rect x="${6 + i * 50}" y="56" width="38" height="52" rx="4" fill="${i === 4 ? '#ffe27a' : '#f4efe8'}"/>${i < 3 ? `<path d="M${14 + i * 50} 70l22 26M${36 + i * 50} 70l-22 26" stroke="#d8513a" stroke-width="3" stroke-linecap="round"/>` : ''}`).join('')}
  <circle cx="225" cy="82" r="24" fill="none" stroke="#d8513a" stroke-width="3"/><text x="125" y="20" font-family="sans-serif" font-size="13" font-weight="bold" fill="#fff" text-anchor="middle">RELEASE WEEK</text></g>
  <g transform="translate(540 84)"><circle r="54" fill="#fff" stroke="#5a6b8a" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${Math.sin(i * Math.PI / 6) * 44} ${-Math.cos(i * Math.PI / 6) * 44}L${Math.sin(i * Math.PI / 6) * 50} ${-Math.cos(i * Math.PI / 6) * 50}" stroke="#5a6b8a" stroke-width="3"/>`).join('')}
  <path d="M0 0V-38M0 0L22 12" stroke="#333" stroke-width="4" stroke-linecap="round"/><circle r="4" fill="#d8513a"/></g>
  <g transform="translate(340 40)"><rect width="110" height="70" rx="6" fill="#fff" stroke="#d8c2a8" stroke-width="2"/><text x="55" y="20" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5a6b8a" text-anchor="middle">SCOPE</text>
  <rect x="12" y="30" width="86" height="8" rx="3" fill="#9be39b"/><rect x="12" y="44" width="86" height="8" rx="3" fill="#9be39b"/><rect x="12" y="58" width="60" height="6" rx="3" fill="#ccc"/><path d="M10 61h66" stroke="#d8513a" stroke-width="2"/></g>
  ${bust(170, 186, 1, '#e2b33a', '#222')}${bust(260, 186, 1, '#3f8a3a', '#4a3020')}${bust(420, 186, 1, '#8e5fb5', '#c8902a')}
  ${desk(222, '#c9a27a')}${laptop(215, 222, 1.05, 2)}${laptop(420, 222, 1, 4)}${mug(110, 222)}${mug(500, 222, '#2f6fb5')}${mug(530, 222, '#3f8a3a')}`;

// ---------- Разбор инцидента: ночь, график падения, дежурный инженер, документ ----------
const postmortem = () => `${bg('iM', [[0, '#1c2438'], [1, '#2b3550']])}
  ${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 131 + 17) % W}" cy="${(i * 53 + 9) % 90}" r="${1 + (i % 3) * .5}" fill="#fff" opacity="${.4 + (i % 4) * .12}"/>`).join('')}
  <circle cx="590" cy="40" r="20" fill="#f4ecc8"/><circle cx="582" cy="34" r="18" fill="#1f2840"/>
  <g transform="translate(40 50)"><rect width="300" height="160" rx="8" fill="#141a28" stroke="#3a4560" stroke-width="3"/>
  <text x="14" y="22" font-family="monospace" font-size="12" fill="#9aa6c0">orders / minute</text><text x="230" y="22" font-family="monospace" font-size="12" font-weight="bold" fill="#ff6b5a">02:14</text>
  <path d="M14 140H286" stroke="#3a4560" stroke-width="2"/>
  <path d="M14 70l20 -6l20 4l20 -8l20 6l20 -4l20 2l10 70h50l10 -60l20 -6l20 4l20 -4l20 2l12 -2" stroke="#7fc8ff" stroke-width="3" fill="none" stroke-linejoin="round"/>
  <rect x="164" y="40" width="64" height="104" fill="#ff6b5a" opacity=".15"/></g>
  <g transform="translate(400 60)"><rect width="190" height="180" rx="6" fill="#f6f4ee"/><text x="95" y="24" font-family="sans-serif" font-size="13" font-weight="bold" fill="#333" text-anchor="middle">POSTMORTEM</text>
  ${['What happened?', 'Why?', 'Actions'].map((t, i) => `<text x="14" y="${50 + i * 44}" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5a6b8a">${t}</text><rect x="14" y="${57 + i * 44}" width="${140 - i * 20}" height="4" fill="#c8d0dc"/><rect x="14" y="${65 + i * 44}" width="${110 + i * 10}" height="4" fill="#c8d0dc"/>`).join('')}
  ${[0, 1].map(i => `<rect x="14" y="${148 + i * 14 - 10}" width="10" height="10" rx="2" fill="none" stroke="#3f8a3a" stroke-width="2"/><path d="M16 ${143 + i * 14}l3 3l5 -6" stroke="#3f8a3a" stroke-width="2" fill="none"/>`).join('')}</g>
  ${bust(190, 214, .95, '#5a6b8a', '#222')}<rect x="0" y="262" width="${W}" height="18" fill="#3a3040"/>${laptop(190, 266, .9, 1)}${mug(270, 262, '#e2b33a')}`;

export const EN_IT_ART = {
  'en-it-firstday': { draw: firstday, label: 'Светлый офис с растениями, над столами надпись «Welcome, Anna!», новенькая за ноутбуком и машущий коллега' },
  'en-it-standup': { draw: standup, label: 'Команда стоит у доски с задачами в колонках To do, In progress и Done, на стене часы' },
  'en-it-bug': { draw: bug, label: 'Телефон с кнопкой оплаты, рядом большой красный жук под лупой и листок баг-репорта' },
  'en-it-remote': { draw: remote, label: 'Домашнее рабочее место у окна с видом на море: видеозвонок с коллегами, кот лежит на клавиатуре' },
  'en-it-sprint': { draw: sprint, label: 'Доска со стикерами задач в трёх колонках и календарь на две недели внутри стрелки-цикла' },
  'en-it-review': { draw: review, label: 'Пулл-реквест с удалёнными и добавленными строками кода, комментарии коллеги и зелёная кнопка Approved' },
  'en-it-deadline': { draw: deadline, label: 'Календарь недели релиза с отмеченной пятницей, часы, урезанный список задач и команда за ноутбуками' },
  'en-it-postmortem': { draw: postmortem, label: 'Ночью дежурный инженер смотрит на график заказов с провалом в 02:14, рядом документ разбора инцидента' }
};
