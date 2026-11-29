// Иллюстрации к теме «Салоники» (data/el/library/part9.js): SVG 640×280, в стиле пейзажей Лингвы.
// Отдельный модуль; text-art.js подключает EL_THESS_ART в общий список.
const W = 640, H = 280;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const sky = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const sun = (x, y, r, c = '#ffd76a', glow = .35) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="${glow * .4}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = .85) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-22" cy="4" rx="22" ry="11"/><ellipse cx="24" cy="5" rx="24" ry="10"/><ellipse cx="4" cy="-10" rx="20" ry="13"/></g>`;
const waves = (y, n = 9, c = '#cfe8f5', o = .55, seed = 0) => Array.from({ length: n }, (_, i) => `<path d="M${(30 + i * 68 + seed * 23) % W} ${y + ((i + seed) % 3) * 12}q12 -6 24 0t24 0" stroke="${c}" stroke-width="2" fill="none" opacity="${o}"/>`).join('');
const water = (y, c1, c2, wc = '#ffffff', seed = 0) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c1}"/><rect x="0" y="${y + (H - y) * .45}" width="${W}" height="${(H - y) * .55}" fill="${c2}" opacity=".6"/>${waves(y + 10, 9, wc, .45, seed)}`;
const hills = (y, c, amp = 30) => `<path d="M0 ${y}q80 ${-amp} 160 -6t160 4t160 -8t160 6V${H}H0z" fill="${c}"/>`;
const birds = (pts, c = '#2d3540') => pts.map(([x, y, s = 1]) => `<path d="M${x - 8 * s} ${y}q${4 * s} ${-5 * s} ${8 * s} 0q${4 * s} ${-5 * s} ${8 * s} 0" stroke="${c}" stroke-width="1.8" fill="none"/>`).join('');
const cypress = (x, y, h, c = '#2f5a3a') => `<path d="M${x} ${y - h}q${h * .16} ${h * .45} ${h * .1} ${h}h${-h * .2}q${-h * .06} ${-h * .55} ${h * .1} ${-h}z" fill="${c}"/>`;
const pine = (x, y, s = 1, c = '#3d6b3a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0q0 -20 2 -34M2 0q2 -18 8 -28" stroke="#6a4a30" stroke-width="3.5" fill="none"/><ellipse cx="-4" cy="-40" rx="28" ry="10" fill="${c}"/><ellipse cx="12" cy="-32" rx="20" ry="8" fill="${c}" opacity=".9"/></g>`;
const column = (x, y, h, c = '#efe8d8', w = 14) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - w * .2} ${y - h + 5}v${h - 9}M${x + w * .2} ${y - h + 5}v${h - 9}" stroke="#00000018" stroke-width="1.5"/><rect x="${x - w * .75}" y="${y - h - 5}" width="${w * 1.5}" height="5" fill="${c}"/>`;
const wins = (x, y, cols, rows, dx, dy, w, h, c = '#3a2f28') => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${x + i * dx}" y="${y + j * dy}" width="${w}" height="${h}" fill="${c}"/>`; return s; };
const crenel = (x, y, w, c, n) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * w / n}" y="${y - 6}" width="${w / n * .55}" height="6" fill="${c}"/>`).join('');
const cross = (x, y, k = 1, c = '#d9a521') => `<path d="M${x} ${y}v${-20 * k}M${x - 6 * k} ${y - 13 * k}h${12 * k}" stroke="${c}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
const person = (x, y, s = 1, c = '#c0392b') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0l1 -16h8l1 16z" fill="${c}"/><circle cx="0" cy="-20" r="4.2" fill="#e8c09a"/><path d="M-4 -12l-5 8M4 -12l5 8" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g>`;
// Белая башня: круглая башня с зубцами, башенка наверху и греческий флаг
const whiteTower = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-40" y="-100" width="80" height="100" fill="#f6f2ea"/><path d="M-22 -100v100M22 -100v100" stroke="#e6dece" stroke-width="2"/>
  ${wins(-30, -84, 4, 3, 18, 24, 5, 11, '#5a6070')}<rect x="-12" y="-24" width="24" height="24" rx="3" fill="#6a7080"/>
  <rect x="-45" y="-108" width="90" height="9" fill="#ece6d8"/>${crenel(-45, -108, 90, '#ece6d8', 9)}
  <rect x="-17" y="-136" width="34" height="28" fill="#f6f2ea"/>${crenel(-17, -136, 34, '#f6f2ea', 4)}
  <path d="M0 -142v-16" stroke="#666" stroke-width="1.5"/><rect x="0" y="-158" width="18" height="11" fill="#0d5eaf"/><path d="M0 -152.5h18" stroke="#fff" stroke-width="2"/></g>`;
// Олимп вдали за заливом
const olympusFar = (x, y, s = 1, c = '#8a9ab8') => `<path d="M${x - 150 * s} ${y}L${x - 60 * s} ${y - 44 * s}L${x - 30 * s} ${y - 36 * s}L${x} ${y - 60 * s}L${x + 40 * s} ${y - 38 * s}L${x + 150 * s} ${y}z" fill="${c}" opacity=".75"/><path d="M${x - 14 * s} ${y - 50 * s}L${x} ${y - 60 * s}L${x + 16 * s} ${y - 50 * s}l-6 4l-5 -3l-6 4z" fill="#f4f6fa" opacity=".9"/>`;
const umbrella = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-22 0q22 -24 44 0q-5.5 -4 -11 0q-5.5 -4 -11 0q-5.5 -4 -11 0q-5.5 -4 -11 0z" fill="#eef1f4"/><path d="M0 -12v26q0 4 -4 4" stroke="#c8cdd4" stroke-width="2" fill="none"/></g>`;
// Византийская церковь из кирпича: купол на барабане
const brickChurch = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-60" y="-50" width="120" height="50" fill="#b65a3c"/>${[-38, -26, -14].map(yy => `<path d="M-60 ${yy}h120" stroke="#e8c9a0" stroke-width="2" opacity=".55"/>`).join('')}
  <path d="M-66 -48L0 -74L66 -48z" fill="#c2603e"/><rect x="-18" y="-104" width="36" height="34" fill="#b65a3c"/>${wins(-12, -98, 3, 1, 10, 0, 5, 16, '#3b2a22')}
  <path d="M-20 -104a20 16 0 0 1 40 0z" fill="#7d8b97"/>${cross(0, -118, 1)}
  ${wins(-48, -38, 5, 1, 22, 0, 8, 20, '#3b2a22')}<path d="M-8 0v-20a8 8 0 0 1 16 0v20z" fill="#4a2a1e"/></g>`;

// ---------- рисунки ----------
const intro = () => `${sky('thI', [[0, '#79b4e4'], [.6, '#cfe6f5'], [1, '#f4e7cc']])}${sun(560, 56, 18, '#fff0b0', .35)}${cloud(120, 50, .9)}${cloud(400, 40, .6)}
  ${olympusFar(130, 186, 1)}
  ${[[230, 70, 46], [290, 96, 40], [350, 62, 34], [400, 110, 50], [470, 80, 42], [530, 104, 46], [590, 74, 50]].map(([x, h, w], i) => `<rect x="${x}" y="${190 - h}" width="${w}" height="${h}" fill="${['#e8dccb', '#d9cdb8', '#efe5d4'][i % 3]}"/>${wins(x + 6, 196 - h, Math.floor(w / 12), Math.floor(h / 18), 12, 18, 5, 8, '#8a8f9a')}`).join('')}
  ${water(190, '#3f86c2', '#2f6ea8', '#cfe8f5')}<rect x="0" y="184" width="640" height="8" fill="#d8ccb6"/>
  ${whiteTower(180, 188, .85)}${birds([[300, 50], [320, 42, .8], [470, 60]])}
  <path d="M520 226h70l-8 10h-56z" fill="#f4f1ea"/><path d="M548 226v-34l26 30z" fill="#fff"/><path d="M548 226v-34" stroke="#666" stroke-width="1.5"/>`;

const paralia = () => `${sky('thP', [[0, '#5a6fa8'], [.45, '#e8907a'], [.8, '#f8c890'], [1, '#fde2b8']])}${sun(470, 186, 24, '#fff0b8', .5)}
  ${olympusFar(470, 196, 1.2, '#6e6a98')}
  ${water(196, '#c97a6a', '#8a5a78', '#fde2b8')}<rect x="0" y="236" width="640" height="44" fill="#d8ccb6"/><path d="M0 236h640" stroke="#b8a88e" stroke-width="3"/>
  <g>${[[80, 236, 140], [120, 236, 170], [158, 236, 120]].map(([x, y, h]) => `<path d="M${x} ${y}v${-h}" stroke="#b9c0c8" stroke-width="3"/>`).join('')}
  ${umbrella(80, 96, 1.1, -12)}${umbrella(120, 66, 1.25, 8)}${umbrella(158, 116, 1, -4)}
  ${[[60, 46, .8, 20], [104, 28, .7, -15], [150, 40, .9, 30], [196, 62, .75, -8], [36, 80, .6, 12], [200, 20, .6, 18]].map(([x, y, s, r]) => umbrella(x, y, s, r)).join('')}</g>
  ${person(300, 236, 1.2, '#2f5f8a')}${person(316, 236, 1.15, '#c0392b')}<path d="M380 230h50M384 230v6M426 230v6" stroke="#5a4636" stroke-width="3"/>
  ${birds([[360, 90], [380, 80, .8], [560, 70]], '#3a2a3a')}`;

const agora = () => `${sky('thA', [[0, '#9cc8ea'], [1, '#eef4f8']])}
  <rect x="0" y="40" width="640" height="200" fill="#e3d6be"/>${wins(20, 56, 16, 2, 40, 40, 14, 22, '#a08a6a')}
  ${[0, 1, 2, 3].map(i => { const x = 20 + i * 155, c = ['#c0392b', '#2f7a4a', '#d9a521', '#2f6fb5'][i]; return `<path d="M${x} 140h140l-14 -30h-112z" fill="${c}"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${x + 14 + k * 16} 110l-${k % 2 ? 0 : 2} 30" stroke="#fff" stroke-width="5" opacity=".5"/>`).join('')}
    <rect x="${x + 6}" y="176" width="128" height="40" fill="#8a5a34"/><path d="M${x} 140v76M${x + 140} 140v76" stroke="#5a3e28" stroke-width="3"/>
    ${Array.from({ length: 6 }, (_, k) => `<circle cx="${x + 20 + k * 20}" cy="172" r="9" fill="${[['#d8402a', '#e8562e'], ['#3f7a2a', '#5a8a3a'], ['#f0b42a', '#e89a20'], ['#7a3a8a', '#d8402a']][i][k % 2]}"/>`).join('')}`; }).join('')}
  <rect x="0" y="216" width="640" height="64" fill="#b8a88e"/>${person(250, 250, 1.4, '#6a4a8a')}${person(380, 250, 1.4, '#2f5f8a')}
  <rect x="246" y="226" width="14" height="10" rx="2" fill="#c9a26a"/>`;

const anopoli = () => `${sky('thN', [[0, '#e88a6a'], [.5, '#f6c08a'], [1, '#fde6c0']])}${sun(110, 120, 20, '#fff0b8', .45)}
  ${water(200, '#7a8ab0', '#5a6a98', '#fde6c0')}${olympusFar(130, 202, .9, '#8a7a98')}
  <path d="M200 280V130l40 -10v-20h40v24l60 -12v-30h46v30l70 -14v-24h40v26l144 -20V280z" fill="#c7a882"/>
  ${[[244, 100], [344, 82], [480, 72]].map(([x, y]) => `${crenel(x - 4, y, 46, '#c7a882', 4)}`).join('')}
  <path d="M200 130l40 -10M280 124l60 -12M386 112l70 -14M496 98l144 -20" stroke="#a88a66" stroke-width="2"/>
  ${[[230, 190, '#e8b05a'], [290, 180, '#d96a4a'], [350, 196, '#f0d8a8'], [420, 186, '#7ab0c8'], [480, 196, '#e89a7a'], [550, 184, '#f2e0b0']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="54" height="${280 - y}" fill="${c}"/><path d="M${x - 4} ${y}L${x + 27} ${y - 18}L${x + 58} ${y}z" fill="#a8502e"/><rect x="${x + 8}" y="${y + 14}" width="38" height="5" fill="#6a4a30"/>${wins(x + 10, y + 20, 3, 1, 14, 0, 7, 12, '#3a2f28')}`).join('')}
  ${cypress(330, 182, 46)}${birds([[150, 60], [170, 52, .8]], '#5a3a2a')}`;

const kamara = () => `${sky('thK', [[0, '#7fb6e6'], [1, '#e8f2f8']])}${cloud(560, 50, .9)}${cloud(100, 40, .7)}
  <path d="M380 150a70 64 0 0 1 140 0z" fill="#c9a588"/><rect x="380" y="150" width="140" height="70" fill="#d4b498"/>${wins(392, 166, 6, 2, 22, 26, 8, 16, '#5a4636')}
  <path d="M440 86l10 -40l10 40z" fill="#9aa4b0"/><rect x="560" y="70" width="12" height="150" fill="#ece4d6"/><path d="M556 70l10 -26l10 26z" fill="#8a96a2"/><rect x="554" y="110" width="24" height="5" fill="#ece4d6"/>
  <rect x="0" y="220" width="640" height="60" fill="#a8a29a"/><path d="M0 220h640" stroke="#8a8478" stroke-width="3"/>
  <g fill="#c49a6c">
    <rect x="80" y="70" width="70" height="150"/><rect x="250" y="70" width="70" height="150"/>
    <path d="M150 70h100v40a50 50 0 0 0 -100 0z"/>
  </g>
  <path d="M150 220v-110a50 50 0 0 1 100 0v110" fill="none" stroke="#a87a4e" stroke-width="3"/>
  ${[0, 1, 2, 3].map(r => `<rect x="84" y="${82 + r * 34}" width="62" height="24" fill="#d9b88a"/><rect x="254" y="${82 + r * 34}" width="62" height="24" fill="#d9b88a"/>
    ${[0, 1, 2].map(k => person(96 + k * 20, 104 + r * 34, .7, '#a07040') + person(266 + k * 20, 104 + r * 34, .7, '#a07040')).join('')}`).join('')}
  <path d="M74 70h252" stroke="#a87a4e" stroke-width="6"/>
  ${person(200, 240, 1.3, '#2f5f8a')}${person(360, 246, 1.3, '#c0392b')}${person(560, 244, 1.2, '#2f7a4a')}`;

const dimitrios = () => `${sky('thD', [[0, '#2a3a6a'], [.6, '#6a5a8a'], [1, '#d8a890']])}${Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 131 + 40) % W}" cy="${(i * 53 + 11) % 100}" r="${1 + (i % 3) * .5}" fill="#fff" opacity=".6"/>`).join('')}
  <rect x="120" y="110" width="400" height="120" fill="#b65a3c"/>${[130, 150, 170, 190, 210].map(yy => `<path d="M120 ${yy}h400" stroke="#e8c9a0" stroke-width="2" opacity=".5"/>`).join('')}
  <path d="M110 112L320 60L530 112z" fill="#c2603e"/><path d="M200 110v-26h240v26" fill="#b65a3c"/>
  ${wins(140, 140, 12, 2, 32, 40, 12, 26, '#f4c26a')}<path d="M300 230v-50a20 20 0 0 1 40 0v50z" fill="#f4c26a"/><path d="M304 230v-48a16 16 0 0 1 32 0v48z" fill="#e8a84a"/>
  ${cross(320, 60, 1.4, '#f4d46a')}
  <rect x="0" y="230" width="640" height="50" fill="#5a4a5a"/>${[60, 580].map(x => `<path d="M${x} 230v-40" stroke="#333" stroke-width="2"/><circle cx="${x}" cy="186" r="6" fill="#ffd98a"/><circle cx="${x}" cy="186" r="14" fill="#ffd98a" opacity=".25"/>`).join('')}
  ${[230, 250, 400, 420].map((x, i) => person(x, 256, 1.1, ['#2f5f8a', '#8a3a3a', '#3a6a4a', '#6a4a8a'][i])).join('')}`;

const istoria = () => `${sky('thH', [[0, '#d8c8a8'], [1, '#f2e8d2']])}
  <rect x="40" y="30" width="560" height="220" rx="8" fill="#efe2c4" stroke="#b89a6a" stroke-width="3"/>
  ${water(170, '#8ab0c8', '#6a94b4', '#efe2c4')}
  <rect x="40" y="250" width="560" height="30" fill="#d8c8a8"/>
  <path d="M60 170h520" stroke="#b89a6a" stroke-width="2"/>
  ${[[90, '#c49a6c', 'arch'], [170, '#b65a3c', 'church'], [260, '#e4ddd0', 'minaret'], [340, '#f6f2ea', 'tower'], [440, '#d9cdb8', 'houses'], [530, '#c7a882', 'wall']].map(([x, c, k]) => k === 'arch'
    ? `<rect x="${x - 26}" y="110" width="16" height="60" fill="${c}"/><rect x="${x + 10}" y="110" width="16" height="60" fill="${c}"/><path d="M${x - 26} 110h52v14a16 16 0 0 0 -36 0h-16z" fill="${c}"/>`
    : k === 'church' ? `<rect x="${x - 30}" y="130" width="60" height="40" fill="${c}"/><path d="M${x - 34} 130L${x} 116L${x + 34} 130z" fill="#c2603e"/><rect x="${x - 10}" y="100" width="20" height="18" fill="${c}"/><path d="M${x - 11} 100a11 9 0 0 1 22 0z" fill="#7d8b97"/>${cross(x, 92, .6)}`
    : k === 'minaret' ? `<path d="M${x - 26} 170a26 24 0 0 1 52 0z" fill="#d8cfc0"/><rect x="${x + 30}" y="90" width="8" height="80" fill="${c}"/><path d="M${x + 30} 90l4 -16l4 16z" fill="#7d8b97"/><rect x="${x + 27}" y="118" width="14" height="4" fill="${c}"/>`
    : k === 'tower' ? `<rect x="${x - 18}" y="110" width="36" height="60" fill="${c}"/>${crenel(x - 20, 110, 40, c, 4)}<rect x="${x - 8}" y="94" width="16" height="16" fill="${c}"/><rect x="${x}" y="80" width="10" height="7" fill="#0d5eaf"/><path d="M${x} 80v14" stroke="#666"/>`
    : k === 'houses' ? [0, 1, 2].map(i => `<rect x="${x - 36 + i * 24}" y="${132 + (i % 2) * 8}" width="22" height="${38 - (i % 2) * 8}" fill="${['#e8b05a', '#d96a4a', '#7ab0c8'][i]}"/><path d="M${x - 38 + i * 24} ${132 + (i % 2) * 8}l13 -10l13 10z" fill="#a8502e"/>`).join('')
    : `<path d="M${x - 40} 170v-50h16v-8h12v8h24v-8h12v8h16v50z" fill="${c}"/>`).join('')}
  ${[90, 170, 260, 340, 440, 530].map((x, i) => `<text x="${x}" y="200" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#6a4a2a">${['300', '500', '1430', '1912', '1917', '2000'][i]}</text>`).join('')}
  <path d="M70 216h500" stroke="#b89a6a" stroke-width="2" stroke-dasharray="6 5"/>${[90, 170, 260, 340, 440, 530].map(x => `<circle cx="${x}" cy="216" r="5" fill="#b65a3c"/>`).join('')}`;

const vergina = () => `${sky('thV', [[0, '#6aa8dc'], [1, '#e6f0f6']])}${cloud(110, 50, .9)}${cloud(520, 36, .7)}
  ${hills(160, '#8aa86a', 26)}<path d="M120 230q200 -130 400 0z" fill="#6f9a4e"/><path d="M150 230q170 -100 340 0z" fill="#7da85a" opacity=".6"/>
  <rect x="0" y="228" width="640" height="52" fill="#5c7c42"/>
  <path d="M290 230v-40h60v40" fill="#6a5a48"/><rect x="296" y="196" width="48" height="34" fill="#efe8d8"/>${[302, 314, 326, 338].map(x => `<rect x="${x - 2}" y="200" width="4" height="30" fill="#d8cfbe"/>`).join('')}<path d="M292 196h56l-28 -10z" fill="#e4dccb"/>
  <g transform="translate(320 92)"><circle r="16" fill="#e8b830"/>${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${(Math.cos(a) * 18).toFixed(1)} ${(Math.sin(a) * 18).toFixed(1)}L${(Math.cos(a) * (i % 2 ? 30 : 40)).toFixed(1)} ${(Math.sin(a) * (i % 2 ? 30 : 40)).toFixed(1)}" stroke="#e8b830" stroke-width="${i % 2 ? 3 : 4}" stroke-linecap="round"/>`; }).join('')}<circle r="6" fill="#c8961a"/></g>
  ${cypress(120, 230, 46)}${cypress(540, 230, 52)}${cypress(560, 230, 38)}${person(420, 250, 1.2, '#2f5f8a')}`;

const pella = () => `<rect width="${W}" height="${H}" fill="#d8ccb4"/><rect x="20" y="18" width="600" height="244" fill="#ece2cc"/>
  <rect x="34" y="32" width="572" height="216" fill="none" stroke="#5a4a3a" stroke-width="5"/>
  <g stroke="#5a4a3a" stroke-width="3" fill="none" opacity=".8">${Array.from({ length: 28 }, (_, i) => `<path d="M${44 + i * 20} 240v-8h12v6h-6"/>`).join('')}</g>
  <path d="M260 196q30 -40 80 -36q40 4 60 -10l24 8q-10 20 -40 26l10 34h-12l-14 -28q-30 6 -54 -2l-16 30h-12z" fill="#c9a87a"/><path d="M404 152q18 -14 30 -4q4 10 -10 14z" fill="#8a6a46"/>
  <circle cx="420" cy="150" r="14" fill="#a88456"/>
  ${[[180, '#f2ece0'], [470, '#f2ece0']].map(([x, c], i) => `<g transform="translate(${x} 220)"><path d="M-12 0l4 -56h16l4 56z" fill="${c}"/><circle cx="0" cy="-64" r="10" fill="#e8d0b0"/><path d="M-6 -50q${i ? -30 : 30} -10 ${i ? -50 : 50} -24" stroke="#5a4a3a" stroke-width="4" stroke-linecap="round"/><path d="M8 -52l${i ? -14 : 14} 26" stroke="#e8d0b0" stroke-width="5" stroke-linecap="round"/>${i ? '' : `<path d="M-10 -56q-20 20 -10 40" stroke="#b05a3a" stroke-width="5" fill="none"/>`}</g>`).join('')}
  ${[[110, 80], [530, 80]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#7d9a5a"><ellipse rx="22" ry="8"/><ellipse cx="-10" cy="10" rx="14" ry="6"/><ellipse cx="12" cy="9" rx="14" ry="6"/></g>`).join('')}`;

const dion = () => `${sky('thO', [[0, '#7ab0dc'], [1, '#e4f0f6']])}${cloud(330, 70, 1.2, '#fff', .9)}
  <path d="M120 200L250 70L300 96L350 40L420 90L470 80L600 200z" fill="#6a7a8e"/><path d="M330 56L350 40L372 58l-8 6l-8 -6l-8 8z" fill="#f2f5f8"/><path d="M238 82L250 70L262 84l-6 4z" fill="#f2f5f8"/>
  ${hills(190, '#5c8a4a', 18)}<rect x="0" y="212" width="640" height="68" fill="#7aa0b8"/>${waves(222, 9, '#e4f0f6', .55)}
  <rect x="0" y="206" width="640" height="8" fill="#8aa86a"/>
  ${[150, 200, 250, 390, 440].map((x, i) => `${column(x, 246, [70, 56, 74, 40, 64][i])}<rect x="${x - 7}" y="246" width="14" height="${[40, 30, 44, 22, 36][i]}" fill="#efe8d8" opacity=".35"/>`).join('')}
  ${[90, 100, 320, 520, 540, 560].map((x, i) => `<path d="M${x} 232v-${24 + (i % 3) * 8}" stroke="#7a8a4a" stroke-width="2.5"/><ellipse cx="${x}" cy="${230 - 24 - (i % 3) * 8}" rx="2.5" ry="7" fill="#8a6a3a"/>`).join('')}
  ${birds([[500, 120], [520, 110, .8]])}`;

const edessa = () => `${sky('thE', [[0, '#8ac0e6'], [1, '#e8f4fa']])}${cloud(110, 44, .8)}
  <path d="M0 0h640v120q-60 10 -110 0h-60q-30 8 -60 0H0z" fill="#e8f4fa" opacity="0"/>
  <path d="M0 100h300q20 -6 40 0h300v180H0z" fill="#6a7a5a"/><path d="M0 100h300v180H0z" fill="#7a6a5a"/><path d="M340 100h300v180H340z" fill="#7a6a5a"/>
  ${[0, 1, 2, 3, 4].map(i => `<path d="M${20 + i * 56} ${130 + (i % 2) * 30}h40" stroke="#5a4a3e" stroke-width="3" opacity=".6"/><path d="M${380 + i * 56} ${140 + (i % 2) * 30}h40" stroke="#5a4a3e" stroke-width="3" opacity=".6"/>`).join('')}
  <rect x="296" y="100" width="48" height="150" fill="#e8f6ff"/>${[302, 312, 322, 332].map(x => `<path d="M${x} 104v140" stroke="#b5dcf2" stroke-width="3"/>`).join('')}
  <path d="M240 98q80 -10 160 0v8H240z" fill="#4a8ac0"/>
  <ellipse cx="320" cy="252" rx="90" ry="16" fill="#e8f6ff"/><rect x="0" y="252" width="640" height="28" fill="#4a8ac0"/>${waves(258, 8, '#e8f6ff', .6)}
  ${[0, 1, 2, 3, 4, 5].map(i => `<g fill="#3d6b3a"><ellipse cx="${40 + i * 40}" cy="${92 - (i % 2) * 6}" rx="26" ry="16"/><ellipse cx="${400 + i * 40}" cy="${92 - ((i + 1) % 2) * 6}" rx="26" ry="16"/></g>`).join('')}
  <g fill="#e05a3a">${[[50, 86], [120, 80], [440, 84], [520, 82], [590, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/><circle cx="${x + 6}" cy="${y + 2}" r="3.5"/>`).join('')}</g>
  <ellipse cx="320" cy="200" rx="14" ry="20" fill="#3a2f28" opacity=".35"/>`;

const chalkidiki = () => `${sky('thX', [[0, '#5aa8e6'], [1, '#d6eefa']])}${sun(560, 50, 18, '#fff4b8', .35)}${cloud(150, 44, .8)}
  ${water(120, '#2a8ac8', '#1a6aa8', '#d6f0fa')}
  <path d="M60 120h520v-6H60z" fill="#7a9a5a" opacity=".8"/>
  ${[[150, 70], [320, 90], [500, 110]].map(([x, len], i) => `<path d="M${x - 30} 120q-6 ${len * .6} ${10 + i * 6} ${len}q30 10 40 -6q-4 ${-len * .5} 10 ${-len + 6}z" fill="${['#7a9a5a', '#6a8a4a', '#5a7a46'][i]}"/>${i === 2 ? `<path d="M${x + 6} ${120 + len - 30}l8 -18l8 18z" fill="#8a9aa8"/><path d="M${x + 10} ${120 + len - 40}l4 -8l4 8z" fill="#fff"/>` : ''}`).join('')}
  <path d="M0 230q160 -14 320 -4t320 2V280H0z" fill="#f4e4b8"/>${pine(70, 236, 1.1)}${pine(580, 236, 1.2)}
  <path d="M250 232l60 -8" stroke="#6a4a30" stroke-width="2"/><path d="M280 228q-30 -30 -60 0z" fill="#e05a3a"/><path d="M280 228q30 -30 60 0z" fill="#fff"/>
  ${person(420, 250, 1.2, '#e05a3a')}<rect x="440" y="244" width="40" height="8" rx="3" fill="#2a8ac8"/>`;

const fr = () => `${sky('thF', [[0, '#9cc8ea'], [1, '#f2f6f8']])}${cloud(520, 44, .9)}
  ${water(150, '#4a8ac0', '#2f6ea8', '#cfe8f5')}${whiteTower(470, 152, .7)}
  <rect x="0" y="150" width="640" height="130" fill="#e8dcc6" opacity="0"/>
  <rect x="40" y="196" width="560" height="84" fill="#c9a26a"/><rect x="40" y="190" width="560" height="10" fill="#b08a54"/>
  <ellipse cx="200" cy="208" rx="70" ry="14" fill="#fff"/><path d="M150 206q50 -24 100 0q-50 10 -100 0z" fill="#f2cc7a"/><path d="M160 200q40 -12 80 0" stroke="#e8a840" stroke-width="2" fill="none"/>
  ${Array.from({ length: 8 }, (_, i) => `<circle cx="${168 + i * 9}" cy="${198 - (i % 2) * 3}" r="1.6" fill="#fff"/>`).join('')}
  <rect x="320" y="166" width="34" height="42" rx="4" fill="#f4f1ea"/><path d="M354 176q14 0 14 12t-14 12" stroke="#f4f1ea" stroke-width="5" fill="none"/><ellipse cx="337" cy="168" rx="16" ry="4" fill="#6a4026"/>
  <rect x="90" y="236" width="120" height="24" rx="3" fill="#fbfaf6"/><path d="M100 244h70M100 252h50" stroke="#2f6fb5" stroke-width="3"/>
  <rect x="380" y="232" width="150" height="34" rx="4" fill="#f4e8c8"/><path d="M392 242h120M392 252h90" stroke="#8a6a46" stroke-width="2.5"/>`;

export const EL_THESS_ART = {
  'thess-intro': { draw: intro, label: 'Набережная Салоник: Белая башня, дома над заливом и Олимп вдали' },
  'thess-paralia': { draw: paralia, label: 'Скульптура «Зонтики» на набережной на закате, гуляющая пара' },
  'thess-agora': { draw: agora, label: 'Рынок Капани: прилавки с полосатыми навесами, овощи и фрукты' },
  'thess-anopoli': { draw: anopoli, label: 'Верхний город: крепостные стены, разноцветные дома и вид на залив' },
  'thess-kamara': { draw: kamara, label: 'Арка Галерия с рельефами, за ней Ротонда и минарет' },
  'thess-dimitrios': { draw: dimitrios, label: 'Кирпичная базилика Святого Димитрия вечером, светятся окна' },
  'thess-istoria': { draw: istoria, label: 'Лента истории города: римская арка, церковь, мечеть, башня, дома, стены' },
  'thess-vergina': { draw: vergina, label: 'Курган Вергины с входом в гробницу и шестнадцатилучевое Солнце Вергины' },
  'thess-pella': { draw: pella, label: 'Галечная мозаика Пеллы: двое юношей охотятся на льва' },
  'thess-dion': { draw: dion, label: 'Колонны Диона у воды, тростник и снежный Олимп' },
  'thess-edessa': { draw: edessa, label: 'Водопад Каранос в Эдессе, черешневые деревья на краю скалы' },
  'thess-chalkidiki': { draw: chalkidiki, label: 'Три «пальца» Халкидики, пляж с соснами и зонтиком' },
  'thess-fr': { draw: fr, label: 'Бугаца и кофе на столике, билет и карта, вдали Белая башня' }
};
