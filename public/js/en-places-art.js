// Иллюстрации к текстам о необычных местах планеты (data/en/library/part8.js): SVG 640×280, в стиле пейзажей Лингвы.
// Отдельный модуль; text-art.js подключает EN_PLACES_ART в общий список.
const W = 640, H = 280;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const sky = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const sun = (x, y, r, c = '#ffd76a', glow = .35) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="${glow * .4}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = .85) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-22" cy="4" rx="22" ry="11"/><ellipse cx="24" cy="5" rx="24" ry="10"/><ellipse cx="4" cy="-10" rx="20" ry="13"/></g>`;
const stars = (n, seed = 1, maxY = 150, c = '#fff') => Array.from({ length: n }, (_, i) => { const x = (i * 131 + seed * 37) % W, y = (i * 53 + seed * 11) % maxY; return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .5}" fill="${c}" opacity="${.5 + (i % 4) * .12}"/>`; }).join('');
const waves = (y, n = 9, c = '#cfe8f5', o = .55, seed = 0) => Array.from({ length: n }, (_, i) => `<path d="M${(30 + i * 68 + seed * 23) % W} ${y + ((i + seed) % 3) * 12}q12 -6 24 0t24 0" stroke="${c}" stroke-width="2" fill="none" opacity="${o}"/>`).join('');
const birds = (pts, c = '#2d3540') => pts.map(([x, y, s = 1]) => `<path d="M${x - 8 * s} ${y}q${4 * s} ${-5 * s} ${8 * s} 0q${4 * s} ${-5 * s} ${8 * s} 0" stroke="${c}" stroke-width="1.8" fill="none"/>`).join('');
const person = (x, y, s = 1, c = '#c0392b') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0l1 -16h8l1 16z" fill="${c}"/><circle cx="0" cy="-20" r="4.2" fill="#e8c09a"/><path d="M-4 -12l-5 8M4 -12l5 8" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g>`;
// Шестигранник (верх базальтовой колонны)
const hex = (x, y, r, c) => `<path d="M${x - r} ${y}l${r / 2} ${-r * .5}h${r}l${r / 2} ${r * .5}l${-r / 2} ${r * .5}h${-r}z" fill="${c}"/>`;
const tree = (x, y, s = 1, c = '#3f7a3a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-14" width="4" height="14" fill="#6a4a30"/><circle cx="0" cy="-20" r="10" fill="${c}"/><circle cx="-7" cy="-14" r="7" fill="${c}"/><circle cx="7" cy="-14" r="7" fill="${c}"/></g>`;

// ---------- Уюни: небо отражается в соли ----------
const uyuni = () => `${sky('pU', [[0, '#5fa2dd'], [.5, '#cfe7f7'], [.5, '#cfe7f7'], [1, '#5fa2dd']])}
  ${cloud(140, 60, 1.1)}${cloud(420, 44, .8)}${cloud(560, 92, .6)}
  <g transform="translate(0 280) scale(1 -1)" opacity=".7">${cloud(140, 60, 1.1)}${cloud(420, 44, .8)}${cloud(560, 92, .6)}</g>
  <path d="M0 140q60 -14 120 -6t110 -2t80 2H0z" fill="#9aa9c4" opacity=".7"/><path d="M0 140q60 14 120 6t110 2t80 -2H0z" fill="#9aa9c4" opacity=".35"/>
  <rect x="0" y="139" width="${W}" height="2" fill="#f4f8fb" opacity=".9"/>
  ${Array.from({ length: 7 }, (_, i) => `<path d="M${40 + i * 90} ${200 + (i % 3) * 18}l40 -6l26 10l-30 8z" fill="#fff" opacity=".35"/>`).join('')}
  ${person(400, 140, 1.4, '#d8513a')}<g transform="translate(400 140) scale(1.4 -1.4)" opacity=".55"><path d="M-5 0l1 -16h8l1 16z" fill="#d8513a"/><circle cx="0" cy="-20" r="4.2" fill="#e8c09a"/></g>
  ${person(440, 140, 1.4, '#2f6fb5')}<g transform="translate(440 140) scale(1.4 -1.4)" opacity=".55"><path d="M-5 0l1 -16h8l1 16z" fill="#2f6fb5"/><circle cx="0" cy="-20" r="4.2" fill="#e8c09a"/></g>
  <g transform="translate(250 140)"><rect x="-10" y="-14" width="20" height="10" rx="3" fill="#e2b33a"/><circle cx="-5" cy="-3" r="3.5" fill="#333"/><circle cx="6" cy="-3" r="3.5" fill="#333"/></g>`;

// ---------- Хиллиер: розовое озеро у океана ----------
const hillier = () => `${sky('pH', [[0, '#8cc4ec'], [1, '#dff0fa']])}
  <rect x="0" y="0" width="${W}" height="110" fill="#1f5f9e"/>${waves(20, 10, '#cfe8f5', .4)}${waves(70, 9, '#cfe8f5', .35, 3)}
  <path d="M0 110q120 -16 260 -8t380 -4V${H}H0z" fill="#f3ecd6"/>
  <path d="M0 122q140 -12 300 -4t340 -2V${H}H0z" fill="#3f7a3a"/>
  ${Array.from({ length: 22 }, (_, i) => `<circle cx="${14 + i * 30}" cy="${130 + (i % 3) * 5}" r="${12 + (i % 4) * 2}" fill="${['#356a32', '#4a8a42', '#2f5f2c'][i % 3]}"/>`).join('')}
  <ellipse cx="300" cy="206" rx="210" ry="52" fill="#f6efe0"/><ellipse cx="300" cy="206" rx="198" ry="44" fill="#ee86a8"/>
  <ellipse cx="270" cy="198" rx="120" ry="20" fill="#f6a3bf" opacity=".7"/>
  ${Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + i * 55}" cy="${262 - (i % 2) * 6}" r="16" fill="${['#356a32', '#4a8a42'][i % 2]}"/>`).join('')}
  <g transform="translate(520 62)"><path d="M-26 0h46l8 -6h4l-4 10h-54z" fill="#fff"/><path d="M-6 -2l-14 -14h8l18 14zM-6 4l-12 12h8l16 -12z" fill="#e9eef2"/><rect x="-22" y="-2" width="30" height="3" fill="#d84b3a"/></g>`;

// ---------- Памуккале: белые травертиновые террасы ----------
const pamukkale = () => `${sky('pP', [[0, '#76b2e2'], [1, '#e7f1f6']])}${sun(90, 54, 16, '#fff0b0', .3)}${cloud(330, 46, .8)}
  <path d="M0 110q160 -40 320 -30t320 20V${H}H0z" fill="#8aa874"/>
  ${[0, 1, 2, 3, 4, 5].map(r => { const y = 112 + r * 28, n = 4 + r; return Array.from({ length: n }, (_, i) => { const w = W / n, x = i * w; return `<path d="M${x} ${y}h${w}v26q${-w / 2} 6 ${-w} 0z" fill="#fbfbf8"/><ellipse cx="${x + w / 2}" cy="${y + 8}" rx="${w / 2 - 7}" ry="7" fill="${r % 2 ? '#6fc4e2' : '#8fd6ee'}"/><path d="M${x + 10} ${y + 15}q${(w - 20) / 2} 6 ${w - 20} 0" stroke="#e4e6df" stroke-width="3" fill="none"/><path d="M${x + 6} ${y + 18}v${6 + (i % 3) * 2}M${x + w * .6} ${y + 17}v${5 + (i % 2) * 4}" stroke="#e4e6df" stroke-width="2.5" stroke-linecap="round"/>`; }).join(''); }).join('')}
  ${[470, 500, 530].map((x, i) => `<rect x="${x}" y="${66 - i * 4}" width="10" height="${40 + i * 4}" fill="#e7dcc4"/><rect x="${x - 3}" y="${62 - i * 4}" width="16" height="5" fill="#d8cbb0"/>`).join('')}
  <rect x="460" y="104" width="86" height="6" fill="#d8cbb0"/>
  ${person(220, 196, 1.1, '#e06a3a')}${person(400, 168, 1, '#3a78c0')}`;

// ---------- Дорога гигантов: базальтовые шестигранники у моря ----------
const causeway = () => `${sky('pC', [[0, '#8fa9bf'], [1, '#d9e3ea']])}${cloud(110, 50, 1, '#eef2f5')}${cloud(470, 36, .8, '#eef2f5')}
  <path d="M380 140q60 -60 140 -70q60 -6 120 10V140z" fill="#4c6a46"/><path d="M380 140q60 -40 130 -46q70 -4 130 16V140z" fill="#3a5a38"/>
  <rect x="0" y="140" width="${W}" height="${H - 140}" fill="#3c6f96"/>${waves(150, 10, '#d8eaf5', .5)}${waves(190, 9, '#d8eaf5', .4, 2)}
  ${Array.from({ length: 30 }, (_, i) => { const col = i % 10, row = Math.floor(i / 10), x = 40 + col * 34 + (row % 2) * 17, y = 180 + row * 26 - col * 4, h = 14 + ((i * 7) % 4) * 10; return `<rect x="${x - 16}" y="${y}" width="32" height="${h + 60}" fill="${['#3a3a40', '#46464c', '#2f2f35'][i % 3]}"/>${hex(x, y, 16, ['#5a5a62', '#66666e', '#52525a'][i % 3])}`; }).join('')}
  ${person(214, 160, 1.2, '#d8513a')}${birds([[300, 70], [326, 82, .8]])}`;

// ---------- Чжанцзяцзе: каменные столбы в облаках ----------
const pillar = (x, y, w, h, c) => `<path d="M${x - w / 2} ${y}q-4 ${-h * .5} ${w * .08} ${-h}q${w * .42} -8 ${w * .84} 0q6 ${h * .5} ${w * .08} ${h}z" fill="${c}"/>${Array.from({ length: 4 }, (_, i) => `<circle cx="${x - w * .3 + i * w * .2}" cy="${y - h - 2 + (i % 2) * 3}" r="${w * .16}" fill="#3f7a3a"/>`).join('')}<path d="M${x - w * .2} ${y - h * .7}h${w * .2}M${x} ${y - h * .4}h${w * .25}" stroke="#2f6a32" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
const zhangjiajie = () => `${sky('pZ', [[0, '#a8c8d8'], [1, '#eef3f0']])}${sun(540, 60, 16, '#fff3c4', .3)}
  ${[[60, 220, 40, 150], [150, 230, 34, 120], [480, 230, 38, 140], [600, 220, 30, 110]].map(([x, y, w, h]) => pillar(x, y, w, h, '#9a9e98')).join('')}
  ${cloud(110, 160, 1.6, '#fff', .9)}${cloud(520, 150, 1.4, '#fff', .9)}
  ${[[240, 260, 48, 210], [330, 270, 60, 230], [420, 260, 44, 190], [200, 280, 40, 140]].map(([x, y, w, h]) => pillar(x, y, w, h, '#857f74')).join('')}
  ${cloud(300, 210, 2, '#fff', .92)}${cloud(80, 250, 1.6, '#fff', .9)}${cloud(560, 240, 1.6, '#fff', .9)}
  <path d="M410 98L520 110" stroke="#555" stroke-width="1.2"/><rect x="452" y="104" width="14" height="10" rx="2" fill="#d8513a"/>${birds([[180, 60], [204, 52, .8]])}`;

// ---------- Уаитомо: лодка под потолком из голубых огоньков ----------
const waitomo = () => `<defs>${grad('pW', [[0, '#05121c'], [1, '#0b2232']])}<radialGradient id="pWg"><stop offset="0" stop-color="#9ff4ff"/><stop offset="1" stop-color="#9ff4ff" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#pW)"/>
  <path d="M0 0H${W}V60q-80 30 -160 14t-160 20t-160 -16t-160 22z" fill="#0a1a26"/>
  ${Array.from({ length: 70 }, (_, i) => { const x = (i * 97 + 13) % W, y = 40 + (i * 37) % 120; return `<path d="M${x} ${y - 30}v${18 + (i % 4) * 6}" stroke="#9ff4ff" stroke-width=".6" opacity=".35"/><circle cx="${x}" cy="${y}" r="5" fill="url(#pWg)" opacity=".7"/><circle cx="${x}" cy="${y}" r="1.4" fill="#d6fbff"/>`; }).join('')}
  <rect x="0" y="200" width="${W}" height="80" fill="#06141e"/>
  ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97 + 13) % W}" cy="${214 + (i * 13) % 56}" r="1.2" fill="#9ff4ff" opacity=".35"/>`).join('')}
  <path d="M0 190L${W} 186" stroke="#2a4656" stroke-width="1.2"/>
  <g transform="translate(320 214)"><path d="M-90 0h180l-16 16h-148z" fill="#1d3340"/>${[-60, -30, 0, 30, 60].map(x => `<circle cx="${x}" cy="-8" r="7" fill="#132530"/><rect x="${x - 7}" y="-4" width="14" height="6" fill="#132530"/>`).join('')}</g>`;

// ---------- Дарваза: горящий кратер в пустыне ночью ----------
const darvaza = () => `<defs>${grad('pD', [[0, '#0d1230'], [.7, '#3a2a48'], [1, '#7a3d2e']])}<radialGradient id="pDg"><stop offset="0" stop-color="#ffd25a"/><stop offset=".5" stop-color="#ff7a1a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#pD)"/>${stars(40, 3, 120)}<circle cx="80" cy="44" r="10" fill="#f4ecd0"/>
  <path d="M0 170q120 -12 260 -4t380 -2V${H}H0z" fill="#3a2a22"/><path d="M0 200q160 -10 320 0t320 0V${H}H0z" fill="#4a3426"/>
  <ellipse cx="330" cy="196" rx="260" ry="120" fill="url(#pDg)" opacity=".55"/>
  <ellipse cx="330" cy="200" rx="160" ry="30" fill="#2a1a14"/><ellipse cx="330" cy="204" rx="146" ry="22" fill="#ff8a1e"/>
  ${Array.from({ length: 18 }, (_, i) => { const x = 200 + i * 15, h = 10 + (i * 7) % 22; return `<path d="M${x - 5} ${210}q-2 ${-h / 2} 5 ${-h}q6 ${h / 2} 4 ${h}z" fill="${i % 2 ? '#ffd25a' : '#ffb03a'}"/>`; }).join('')}
  <path d="M190 222q140 22 280 0" stroke="#5a3a28" stroke-width="10" fill="none"/>
  <g transform="translate(560 214)"><path d="M-30 0l30 -30l30 30z" fill="#d8833a"/><path d="M0 -30v30" stroke="#a05a24" stroke-width="2"/></g>
  ${person(96, 230, 1.2, '#2a2a2a')}${person(116, 232, 1.1, '#3a3a3a')}`;

// ---------- Сокотра: драконовы деревья ----------
const dragonTree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0q-2 -30 0 -60h12q2 30 0 60z" fill="#8a7a66"/>
  <path d="M0 -58l-26 -22M0 -58l26 -22M0 -60l-10 -28M0 -60l12 -28M0 -58l-40 -12M0 -58l40 -12" stroke="#7a6a56" stroke-width="4" stroke-linecap="round"/>
  <path d="M-62 -78q62 -48 124 0q-62 -14 -124 0z" fill="#3f6d34"/><path d="M-58 -80q58 -40 116 0" stroke="#2f5a28" stroke-width="4" fill="none"/></g>`;
const socotra = () => `${sky('pS', [[0, '#79b8e6'], [1, '#f2e6cf']])}${sun(560, 58, 18, '#fff0b0', .35)}${cloud(220, 50, .8)}
  <path d="M0 170q90 -60 200 -40t200 -30t240 40V${H}H0z" fill="#b8a17e"/>
  <path d="M0 200q160 -30 320 -10t320 -16V${H}H0z" fill="#a88f6a"/>
  ${dragonTree(160, 230, 1.15)}${dragonTree(330, 206, .8)}${dragonTree(480, 240, 1.3)}${dragonTree(260, 190, .5)}
  <g transform="translate(70 246)"><ellipse cx="0" cy="-14" rx="16" ry="14" fill="#a9a08a"/><path d="M-4 -26q-6 -20 -16 -24M4 -26q4 -18 16 -26M0 -28v-16" stroke="#8a806a" stroke-width="3" fill="none"/><circle cx="-20" cy="-50" r="5" fill="#f28fb0"/><circle cx="16" cy="-52" r="5" fill="#f28fb0"/><circle cx="0" cy="-46" r="5" fill="#f5a6c2"/></g>`;

// ---------- Данакиль: кислотные озёра Даллола и караван ----------
const danakil = () => `${sky('pK', [[0, '#9cc6e4'], [1, '#f5ead2']])}${sun(80, 56, 20, '#ffe08a', .45)}
  <path d="M0 150q140 -30 300 -20t340 0V${H}H0z" fill="#e9e1cf"/>
  <path d="M440 150l40 -40l30 18l30 -34l40 34l60 22z" fill="#8a7a70" opacity=".8"/>
  ${[[150, 196, 70, 22, '#c9d84a'], [290, 214, 60, 18, '#5ec29a'], [420, 200, 80, 24, '#e9a63a'], [210, 244, 50, 16, '#7dd0b0'], [370, 250, 64, 18, '#e8d23a'], [530, 240, 54, 16, '#c97a2a']].map(([x, y, rx, ry, c]) => `<ellipse cx="${x}" cy="${y}" rx="${rx + 8}" ry="${ry + 6}" fill="#f7f2e4"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x - rx * .3}" cy="${y - ry * .2}" rx="${rx * .4}" ry="${ry * .3}" fill="#fff" opacity=".35"/>`).join('')}
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${120 + i * 50} ${170 - (i % 3) * 4}q4 -10 8 0" stroke="#f0d060" stroke-width="3" fill="none"/>`).join('')}
  ${[0, 1, 2].map(i => `<g transform="translate(${490 + i * 44} 160) scale(.8)" fill="#a8743e"><path d="M-12 -16v16M-4 -16v16M8 -16v16M14 -16v16" stroke="#a8743e" stroke-width="3.5"/><ellipse cx="0" cy="-22" rx="18" ry="9"/><ellipse cx="-2" cy="-30" rx="9" ry="7"/><path d="M14 -26q10 -6 10 -18q0 -4 6 -4h6l-2 5h-4q0 14 -12 22z"/><rect x="-10" y="-38" width="14" height="7" fill="#f4f0e6"/></g>`).join('')}
  ${person(456, 162, 1, '#2a6ab0')}`;

// ---------- Шондонг: джунгли под провалом в своде пещеры ----------
const sondoong = () => `<defs>${grad('pN', [[0, '#1a1e1c'], [1, '#2c302a']])}<linearGradient id="pNb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".85"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#pN)"/>
  <path d="M250 0h170l-20 36q-60 14 -130 0z" fill="#bfe2f2"/>${cloud(330, 18, .7, '#fff', .9)}
  <path d="M260 30L140 280H560L410 30z" fill="url(#pNb)" opacity=".55"/>
  <path d="M0 0H250q10 40 30 44q-60 30 -160 50q-60 12 -120 0z" fill="#3a3c36"/><path d="M640 0H420q-10 40 -26 44q60 40 170 56q40 4 76 -6z" fill="#3a3c36"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${20 + i * 46} ${40 + (i % 3) * 12}l6 ${18 + (i % 4) * 8}l6 ${-18 - (i % 4) * 8}z" fill="#4a4c44"/>`).join('')}
  <path d="M0 230q160 -30 320 -10t320 -14V${H}H0z" fill="#3c3a30"/>
  ${[[190, 236, 1.6], [240, 222, 2.2], [300, 228, 2.6], [360, 220, 2.3], [420, 232, 2], [470, 240, 1.5], [270, 250, 1.3], [400, 252, 1.4]].map(([x, y, s], i) => tree(x, y, s, ['#3f8a3a', '#4f9a44', '#2f7030'][i % 3])).join('')}
  ${cloud(520, 130, 1.2, '#dfe6e0', .35)}
  ${person(130, 262, 1, '#e0a030')}${person(152, 264, .95, '#d8513a')}<circle cx="130" cy="240" r="2.5" fill="#fff6c8"/><circle cx="152" cy="243" r="2.5" fill="#fff6c8"/>`;

export const EN_PLACES_ART = {
  'en-place-uyuni': { draw: uyuni, label: 'Солончак Уюни после дождя: небо, облака и люди отражаются в воде, как в зеркале' },
  'en-place-hillier': { draw: hillier, label: 'Розовое озеро Хиллиер среди леса, белая полоска песка и синий океан, над ними самолёт' },
  'en-place-pamukkale': { draw: pamukkale, label: 'Белые террасы Памуккале с голубыми бассейнами, наверху колонны Иераполя' },
  'en-place-causeway': { draw: causeway, label: 'Дорога гигантов: шестигранные базальтовые колонны уходят в море' },
  'en-place-zhangjiajie': { draw: zhangjiajie, label: 'Каменные столбы Чжанцзяцзе с деревьями на вершинах, между ними облака' },
  'en-place-waitomo': { draw: waitomo, label: 'Лодка в тёмной пещере Уаитомо под потолком из голубых огоньков-светлячков' },
  'en-place-darvaza': { draw: darvaza, label: 'Горящий газовый кратер Дарваза ночью в пустыне, палатка и путешественники' },
  'en-place-socotra': { draw: socotra, label: 'Драконовы деревья в форме зонтика на каменистом плато Сокотры, пустынная роза' },
  'en-place-danakil': { draw: danakil, label: 'Жёлтые, зелёные и оранжевые озёра Даллола среди соли и караван верблюдов' },
  'en-place-sondoong': { draw: sondoong, label: 'Пещера Шондонг: луч света из провала в своде и джунгли внутри, маленькие фигуры людей' }
};
