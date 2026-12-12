// Иллюстрации к карточкам «Достопримечательности» (data/*/landmarks.js): SVG 640×280, как в text-art.js.
// Рисунки оригинальные, нарисованы для Лингвы кодом — без чужих фотографий, поэтому свободны от авторских прав
// и работают без интернета (модуль попадает в офлайн-кэш вместе с остальным сайтом).
// Ключ рисунка совпадает с id карточки: sightTexts() в views/library.js ставит art: s.id.
const W = 640, H = 280;
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const sky = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const sun = (x, y, r, c = '#ffd76a', glow = .35) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="${glow * .4}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const moon = (x, y, r, bg) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#fff6c8" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c0"/><circle cx="${x + r * .45}" cy="${y - r * .25}" r="${r * .85}" fill="${bg}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = .85) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-22" cy="4" rx="22" ry="11"/><ellipse cx="24" cy="5" rx="24" ry="10"/><ellipse cx="4" cy="-10" rx="20" ry="13"/></g>`;
const stars = (n, seed = 1, maxY = 140) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 131 + seed * 37) % W}" cy="${(i * 53 + seed * 11) % maxY}" r="${1 + (i % 3) * .5}" fill="#fff" opacity="${.45 + (i % 4) * .12}"/>`).join('');
const birds = (pts, c = '#2d3540') => pts.map(([x, y, s = 1]) => `<path d="M${x - 8 * s} ${y}q${4 * s} ${-5 * s} ${8 * s} 0q${4 * s} ${-5 * s} ${8 * s} 0" stroke="${c}" stroke-width="1.8" fill="none"/>`).join('');
const waves = (y, n = 9, c = '#cfe8f5', o = .6, seed = 0) => Array.from({ length: n }, (_, i) => `<path d="M${(30 + i * 68 + seed * 23) % W} ${y + ((i + seed) % 3) * 12}q12 -6 24 0t24 0" stroke="${c}" stroke-width="2" fill="none" opacity="${o}"/>`).join('');
const water = (y, c1, c2, wc = '#ffffff', seed = 0) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c1}"/><rect x="0" y="${y + (H - y) * .45}" width="${W}" height="${(H - y) * .55}" fill="${c2}" opacity=".6"/>${waves(y + 10, 9, wc, .45, seed)}`;
const hills = (y, c, amp = 30, k = 0) => `<path d="M0 ${y}q${80 + k} ${-amp} ${160} -6t160 ${4 + k / 4}t160 -8t160 6V${H}H0z" fill="${c}"/>`;
const peak = (cx, base, h, hw, c = '#5d7186', cap = '#eef2f6') => `<path d="M${cx - hw} ${base}L${cx} ${base - h}L${cx + hw} ${base}z" fill="${c}"/><path d="M${cx - hw * .3} ${base - h * .7}L${cx} ${base - h}L${cx + hw * .3} ${base - h * .7}l${-hw * .1} ${h * .08}l${-hw * .1} ${-h * .06}l${-hw * .1} ${h * .08}z" fill="${cap}"/>`;
const pine = (x, y, h, c = '#2f6a3a') => `<g transform="translate(${x} ${y})">${[0, 1, 2].map(i => { const w = h * (.32 - i * .07), yy = -h * (.25 + i * .25); return `<path d="M${-w} ${yy + h * .22}L0 ${yy - h * .14}L${w} ${yy + h * .22}z" fill="${c}"/>`; }).join('')}<rect x="${-h * .04}" y="${-h * .05}" width="${h * .08}" height="${h * .08}" fill="#5a3e28"/></g>`;
const forest = (y, n, h, c, seed = 1) => Array.from({ length: n }, (_, i) => pine((i * 97 + seed * 41) % W, y + (i % 3) * 6, h * (.75 + (i * seed % 5) * .08), c)).join('');
const cypress = (x, y, h, c = '#2f5a3a') => `<path d="M${x} ${y - h}q${h * .16} ${h * .45} ${h * .1} ${h}h${-h * .2}q${-h * .06} ${-h * .55} ${h * .1} ${-h}z" fill="${c}"/>`;
const olive = (x, y, s = 1, c = '#7d9a5a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0q2 -16 -4 -26M3 0q0 -14 6 -24" stroke="#6a5036" stroke-width="4" fill="none"/><ellipse cx="0" cy="-34" rx="26" ry="14" fill="${c}"/><ellipse cx="-16" cy="-26" rx="14" ry="9" fill="${c}"/><ellipse cx="16" cy="-27" rx="15" ry="9" fill="${c}" opacity=".9"/></g>`;
const column = (x, y, h, c = '#efe8d8', w = 14) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - w * .2} ${y - h + 5}v${h - 9}M${x + w * .2} ${y - h + 5}v${h - 9}" stroke="#00000018" stroke-width="1.5"/><rect x="${x - w * .75}" y="${y - h - 5}" width="${w * 1.5}" height="5" fill="${c}"/>`;
const dome = (x, y, r, c, rib = '#00000022') => `<path d="M${x - r} ${y}a${r} ${r * .9} 0 0 1 ${r * 2} 0z" fill="${c}"/><path d="M${x - r * .5} ${y}q${r * .2} ${-r * .7} ${r * .5} ${-r * .88}M${x + r * .5} ${y}q${-r * .2} ${-r * .7} ${-r * .5} ${-r * .88}" stroke="${rib}" stroke-width="1.5" fill="none"/>`;
const minaret = (x, y, h, c = '#e4ddd0', cap = '#7d8b97') => `<rect x="${x - 4}" y="${y - h}" width="8" height="${h}" fill="${c}"/><rect x="${x - 6.5}" y="${y - h * .72}" width="13" height="4" fill="${c}"/><rect x="${x - 6}" y="${y - h * .42}" width="12" height="3" fill="${c}"/><path d="M${x - 4} ${y - h}l4 ${-h * .2}l4 ${h * .2}z" fill="${cap}"/>`;
const wins = (x, y, cols, rows, dx, dy, w, h, c = '#3a2f28', o = 1) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${x + i * dx}" y="${y + j * dy}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`; return s; };
const lit = (x, y, cols, rows, dx, dy, w, h, seed = 1) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i * 7 + j * 3 + seed) % 4) s += `<rect x="${x + i * dx}" y="${y + j * dy}" width="${w}" height="${h}" fill="#ffd98a" opacity="${.6 + ((i + j) % 3) * .13}"/>`; return s; };
const tower = (x, y, w, h, c, roof, rh = w * .9) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - w / 2 - 3} ${y - h}L${x} ${y - h - rh}L${x + w / 2 + 3} ${y - h}z" fill="${roof}"/>`;
const crenel = (x, y, w, c, n = Math.round(w / 10)) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * w / n}" y="${y - 6}" width="${w / n * .55}" height="6" fill="${c}"/>`).join('');
const fall = (x, y, w, h, o = .9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8f6ff" opacity="${o}"/>${Array.from({ length: Math.max(2, Math.round(w / 9)) }, (_, i) => `<path d="M${x + 3 + i * 9} ${y + 2}v${h - 6}" stroke="#b5dcf2" stroke-width="2" opacity=".8"/>`).join('')}`;
const mist = (x, y, w, o = .7) => `<g fill="#fff" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${w * .55}" ry="12"/><ellipse cx="${x - w * .3}" cy="${y + 6}" rx="${w * .3}" ry="10"/><ellipse cx="${x + w * .32}" cy="${y + 5}" rx="${w * .3}" ry="10"/></g>`;
const person = (x, y, s = 1, c = '#c0392b') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0l1 -16h8l1 16z" fill="${c}"/><circle cx="0" cy="-20" r="4.2" fill="#e8c09a"/><path d="M-4 -12l-5 8M4 -12l5 8" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g>`;
const flag = (x, y, h, c = '#e30a17', star = true) => `<path d="M${x} ${y}v${-h}" stroke="#666" stroke-width="2"/><rect x="${x}" y="${y - h}" width="${h * .55}" height="${h * .36}" fill="${c}"/>${star ? `<circle cx="${x + h * .2}" cy="${y - h * .82}" r="${h * .1}" fill="#fff"/><circle cx="${x + h * .23}" cy="${y - h * .82}" r="${h * .085}" fill="${c}"/><circle cx="${x + h * .33}" cy="${y - h * .82}" r="${h * .035}" fill="#fff"/>` : ''}`;
const balloon = (x, y, r, c, c2 = '#fff') => `<g transform="translate(${x} ${y})"><path d="M${-r * .9} 0a${r} ${r * 1.1} 0 1 1 ${r * 1.8} 0q${-r * .25} ${r * .7} ${-r * .55} ${r * 1.05}h${-r * .7}q${-r * .3} ${-r * .35} ${-r * .55} ${-r * 1.05}z" fill="${c}"/><path d="M${-r * .25} ${-r * 1.08}q${-r * .25} ${r * 1.2} 0 ${r * 2.1}M${r * .25} ${-r * 1.08}q${r * .25} ${r * 1.2} 0 ${r * 2.1}" stroke="${c2}" stroke-width="${r * .18}" fill="none" opacity=".7"/><path d="M${-r * .3} ${r * 1.05}l${r * .05} ${r * .35}M${r * .3} ${r * 1.05}l${-r * .05} ${r * .35}" stroke="#5a3e28" stroke-width="1"/><rect x="${-r * .25}" y="${r * 1.4}" width="${r * .5}" height="${r * .35}" fill="#8a5a34"/></g>`;
const cablecar = (x1, y1, x2, y2, t = .55, c = '#e74c3c') => { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#333" stroke-width="1.4"/><path d="M${x} ${y}v10" stroke="#333" stroke-width="1.5"/><rect x="${x - 9}" y="${y + 10}" width="18" height="13" rx="3" fill="${c}"/><rect x="${x - 6}" y="${y + 13}" width="12" height="5" fill="#cfe8f5"/>`; };

// ---------- английский ----------
const bigben = () => `${sky('bbS', [[0, '#3b4f7a'], [.55, '#d98c6a'], [1, '#f6c98a']])}${sun(520, 160, 22, '#ffe3a0', .3)}
  <path d="M0 196h640" stroke="#6a5a4a"/>
  <rect x="140" y="142" width="440" height="58" fill="#c9a86a"/>${wins(150, 152, 36, 3, 12, 15, 5, 9, '#7a5a3a')}
  ${Array.from({ length: 23 }, (_, i) => `<path d="M${142 + i * 19.5} 142l3 -16l3 16z" fill="#b8955a"/>`).join('')}
  ${tower(560, 200, 26, 92, '#c09a60', '#8a7350', 24)}${tower(300, 200, 18, 80, '#c09a60', '#8a7350', 18)}
  <rect x="88" y="74" width="40" height="126" fill="#d0ad6c"/>${wins(94, 128, 4, 5, 8, 14, 4, 9, '#7a5a3a')}
  <rect x="84" y="70" width="48" height="10" fill="#b8955a"/><rect x="86" y="40" width="44" height="32" fill="#d8b878"/>
  <circle cx="108" cy="56" r="13" fill="#f4eedc" stroke="#7a6038" stroke-width="2.5"/><path d="M108 56v-9M108 56l6 3" stroke="#2a2a2a" stroke-width="2" stroke-linecap="round"/>
  <path d="M84 40l24 -8l24 8z" fill="#5a6a6a"/><path d="M94 32h28l-14 -26z" fill="#4d5e60"/><path d="M108 6v-8" stroke="#d9a521" stroke-width="2"/>
  ${water(200, '#3a5a7a', '#24405e', '#f6c98a')}<path d="M80 205h56l-4 70h-48z" fill="#d0ad6c" opacity=".18"/>`;
const towerLondon = () => `${sky('tlS', [[0, '#9fc3e6'], [1, '#e9f1f7']])}${cloud(110, 50, 1)}${cloud(470, 40, .8)}
  <rect x="0" y="196" width="640" height="84" fill="#7f9b5a"/>
  <rect x="60" y="170" width="520" height="34" fill="#b8ab90"/>${crenel(60, 170, 520, '#b8ab90', 40)}
  ${[80, 200, 440, 560].map(x => `<rect x="${x - 16}" y="150" width="32" height="54" fill="#a99c80"/>${crenel(x - 16, 150, 32, '#a99c80', 3)}`).join('')}
  <rect x="230" y="78" width="180" height="104" fill="#ece6d6"/>${crenel(230, 78, 180, '#ece6d6', 14)}
  ${wins(250, 98, 5, 3, 32, 26, 8, 14, '#6a5a48')}
  ${[230, 410].map(x => `<rect x="${x - 12}" y="62" width="24" height="120" fill="#e2dccb"/>${dome(x, 62, 13, '#6c7b84')}<path d="M${x} 50v-12" stroke="#d9a521" stroke-width="2"/>`).join('')}
  ${[290, 350].map(x => `<rect x="${x - 10}" y="66" width="20" height="16" fill="#e2dccb"/>${dome(x, 66, 11, '#6c7b84')}`).join('')}
  <path d="M290 54v-14" stroke="#555" stroke-width="1.5"/><rect x="290" y="40" width="18" height="11" fill="#fff"/><path d="M290 45.5h18M299 40v11" stroke="#c8102e" stroke-width="2.4"/>
  <g fill="#1d1d24"><ellipse cx="150" cy="230" rx="12" ry="7"/><circle cx="160" cy="223" r="5"/><path d="M164 222l7 2l-7 2z"/><ellipse cx="500" cy="238" rx="11" ry="6"/><circle cx="491" cy="232" r="4.5"/><path d="M487 231l-6 2l6 2z"/></g>`;
const stonehenge = () => `${sky('shS', [[0, '#f6b16a'], [.6, '#f9d79a'], [1, '#fdf0cf']])}${sun(320, 150, 26, '#fff1b8', .45)}
  ${hills(188, '#9bb06a', 14)}<rect x="0" y="205" width="640" height="75" fill="#86a05a"/>
  ${[[130, 70, 44], [200, 84, 46], [270, 92, 48], [370, 92, 48], [440, 84, 46], [510, 70, 44]].map(([x, h, w]) => `<rect x="${x - w / 2}" y="${210 - h}" width="${w * .38}" height="${h}" fill="#8a8578"/><rect x="${x + w * .12}" y="${210 - h}" width="${w * .38}" height="${h}" fill="#7d786c"/><rect x="${x - w / 2 - 3}" y="${210 - h - 12}" width="${w + 6}" height="13" rx="2" fill="#959083"/>`).join('')}
  ${[[90, 40], [580, 36], [235, 30], [410, 28]].map(([x, h]) => `<rect x="${x - 9}" y="${214 - h}" width="18" height="${h}" rx="3" fill="#6f6a60"/>`).join('')}
  <path d="M300 230l20 -40l20 40z" fill="#8a8578" opacity=".0"/><path d="M0 214h640" stroke="#6f8a4a" stroke-width="2" opacity=".5"/>${birds([[120, 70], [150, 60, .8], [520, 80]])}`;
const edinburgh = () => `${sky('edS', [[0, '#8aa6c2'], [1, '#dce6ee']])}${cloud(520, 50, 1.1, '#f4f6f8')}${cloud(150, 40, .8, '#f4f6f8')}
  <path d="M120 280L170 190Q230 150 330 148Q430 146 470 176L560 280z" fill="#5b5f58"/><path d="M170 190Q230 160 330 158L300 280H150z" fill="#6c7066"/>
  <path d="M200 190h290v-14h-290z" fill="#8f8270"/>${crenel(200, 176, 290, '#8f8270', 26)}
  <rect x="230" y="126" width="120" height="52" fill="#a39581"/>${wins(240, 136, 7, 2, 16, 18, 6, 10, '#4a3e34')}${crenel(230, 126, 120, '#a39581', 10)}
  <rect x="360" y="138" width="90" height="40" fill="#9a8c78"/>${wins(370, 148, 5, 2, 16, 14, 6, 8, '#4a3e34')}
  <rect x="300" y="96" width="26" height="34" fill="#a39581"/>${crenel(300, 96, 26, '#a39581', 3)}<path d="M313 96v-18" stroke="#555"/><rect x="313" y="78" width="16" height="10" fill="#0065bd"/><path d="M313 78l16 10M329 78l-16 10" stroke="#fff" stroke-width="2"/>
  <rect x="0" y="236" width="640" height="44" fill="#4c5a4a"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 42}" y="${222 + (i % 3) * 5}" width="34" height="${30 - (i % 3) * 5}" fill="#6d6258"/><path d="M${i * 42 - 2} ${222 + (i % 3) * 5}l19 -10l19 10z" fill="#4a4040"/>`).join('')}`;
const cliffs = () => `${sky('cmS', [[0, '#9cc0d8'], [1, '#e8f0f4']])}${cloud(160, 50, 1.2)}${cloud(450, 70, .9)}
  ${water(190, '#3f7f9a', '#2c6680', '#e0f2f8')}
  <path d="M640 40L470 70L420 120L380 160L360 280H640z" fill="#6a5a46"/>${[90, 110, 130, 150, 170, 190, 210, 230, 250].map((y, i) => `<path d="M${470 - i * 10} ${y}H640" stroke="#4e4232" stroke-width="2" opacity=".6"/>`).join('')}
  <path d="M640 40L470 70L440 90L640 80z" fill="#6f9a4a"/>
  <path d="M0 120L120 110L200 140L220 280H0z" fill="#5f5040"/><path d="M0 120L120 110L150 124L0 132z" fill="#6f9a4a"/>
  <rect x="560" y="36" width="18" height="34" fill="#b0a690"/>${crenel(560, 36, 18, '#b0a690', 2)}
  ${waves(250, 8, '#fff', .8, 2)}<path d="M360 270q20 -10 40 0q-20 4 -40 0zM210 268q16 -8 30 0z" fill="#fff" opacity=".7"/>
  <g transform="translate(300 120)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#222"/><ellipse cx="2" cy="2" rx="5" ry="4" fill="#fff"/><circle cx="7" cy="-5" r="4" fill="#222"/><path d="M10 -5l6 1l-6 3z" fill="#f06a2a"/></g>${birds([[260, 90], [330, 80, .8], [280, 60, .7]], '#fff')}`;
const liberty = () => `${sky('slS', [[0, '#7fb6e6'], [1, '#d6ecf8']])}${cloud(110, 60, 1)}${cloud(520, 44, .8)}
  <g fill="#9fb0bf" opacity=".8">${[[20, 60], [50, 90], [80, 70], [104, 110], [134, 80], [520, 70], [548, 100], [580, 60], [610, 86]].map(([x, h]) => `<rect x="${x}" y="${200 - h}" width="24" height="${h}"/>`).join('')}</g>
  ${water(198, '#3d7ea6', '#2a628a', '#e0f0f8')}
  <path d="M250 212l20 -30h100l20 30z" fill="#8f8a7c"/><rect x="286" y="132" width="68" height="52" fill="#c9bfa8"/><rect x="280" y="126" width="80" height="10" fill="#b8ad94"/>${wins(296, 146, 3, 2, 18, 18, 8, 10, '#8a8070')}
  <g fill="#5fa596"><path d="M300 126q4 -40 6 -56h28q2 16 6 56z"/><circle cx="320" cy="58" r="10"/><path d="M332 76l14 -44l7 2l-11 44z"/><path d="M306 84l-12 22l10 4l8 -18z"/></g>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M320 52l${Math.cos(Math.PI * (1.1 + i * .13)) * 18} ${Math.sin(Math.PI * (1.1 + i * .13)) * 18}" stroke="#5fa596" stroke-width="3" stroke-linecap="round"/>`).join('')}
  <rect x="342" y="22" width="10" height="10" fill="#5fa596"/><path d="M347 22q-9 -10 0 -20q9 10 0 20z" fill="#f2b33a"/><path d="M347 18q-4 -5 0 -10q4 5 0 10z" fill="#ffe08a"/>
  <path d="M470 240h80l-8 10h-64z" fill="#f4f1ea"/><rect x="490" y="230" width="36" height="10" fill="#f4f1ea"/>`;
const grandcanyon = () => `${sky('gcS', [[0, '#7fb0de'], [1, '#f5dcb8']])}${sun(540, 60, 18, '#fff0b0', .3)}
  ${[[110, '#c8794a'], [140, '#b5643a'], [170, '#a2532e'], [200, '#8e4526'], [230, '#7a3a20']].map(([y, c], i) => `<path d="M0 ${y}h${150 - i * 18}l${20 + i * 4} 14h${40}l10 -10h${30 - i * 6}V${H}H0z" fill="${c}"/><path d="M640 ${y}h${-150 + i * 18}l${-20 - i * 4} 14h-40l-10 -10h${-30 + i * 6}V${H}H640z" fill="${c}"/>`).join('')}
  <path d="M260 280q30 -50 60 -40q30 10 60 40z" fill="#6a321c"/><path d="M290 280q20 -22 30 -22q12 0 30 22z" fill="#3f8a9a"/>
  <path d="M250 150h40l6 -24h30l6 24h50l-10 20h-110z" fill="#b5643a"/><path d="M250 150h140" stroke="#e0a070" stroke-width="2" opacity=".6"/>${birds([[200, 70, 1.3], [420, 90]], '#3a2a20')}`;
const goldengate = () => `${sky('ggS', [[0, '#f2a76a'], [.6, '#f7cf98'], [1, '#fbe6c4']])}${sun(110, 140, 24, '#fff2c0', .4)}
  ${hills(178, '#7a8a6a', 24)}${water(196, '#4a6f8a', '#355a76', '#fbe6c4')}
  ${mist(500, 168, 260, .75)}
  <path d="M0 176h640" stroke="#b03a20" stroke-width="5"/>${[[180, 42], [460, 42]].map(([x]) => `<rect x="${x - 9}" y="48" width="6" height="150" fill="#c0442a"/><rect x="${x + 3}" y="48" width="6" height="150" fill="#c0442a"/>${[60, 96, 132].map(y => `<rect x="${x - 9}" y="${y}" width="18" height="6" fill="#c0442a"/>`).join('')}`).join('')}
  <path d="M0 110Q90 176 180 48Q320 200 460 48Q550 176 640 110" stroke="#c0442a" stroke-width="3.5" fill="none"/>
  ${Array.from({ length: 13 }, (_, i) => { const x = 200 + i * 20, t = (x - 180) / 280; return `<path d="M${x} ${(48 + 488 * t * (1 - t)).toFixed(1)}V176" stroke="#c0442a" stroke-width="1"/>`; }).join('')}${[30, 60, 90, 120, 150, 490, 520, 550, 580, 610].map(x => { const t = x < 320 ? x / 180 : (640 - x) / 180; return `<path d="M${x} ${(110 - 62 * t * t + 30 * t * (1 - t)).toFixed(1)}V176" stroke="#c0442a" stroke-width="1"/>`; }).join('')}`;
const niagara = () => `${sky('nfS', [[0, '#8fc4ea'], [1, '#e2f1fa']])}${cloud(520, 40, 1)}
  <path d="M0 96h640v40H0z" fill="#4c8a5a"/><path d="M0 120h640" stroke="#3b7a4a" stroke-width="6"/>
  <path d="M40 132q280 -40 560 0v24q-280 -40 -560 0z" fill="#3f7fb0"/>
  <path d="M40 150q280 -38 560 0l-10 80q-270 -40 -540 0z" fill="#e8f6ff"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${54 + i * 18} ${148 - Math.sin(i / 29 * Math.PI) * 18}v${70}" stroke="#b5dcf2" stroke-width="2.5" opacity=".8"/>`).join('')}
  <path d="M0 150h40l10 90H0zM640 150h-40l-10 90H640z" fill="#5f6a5a"/>
  ${water(226, '#3b7fa8', '#2c6890', '#fff', 1)}${mist(320, 226, 560, .85)}${mist(200, 210, 200, .5)}
  <path d="M120 200a200 200 0 0 1 400 0" stroke="#ff5a5a" stroke-width="5" fill="none" opacity=".35"/><path d="M128 200a192 192 0 0 1 384 0" stroke="#ffd65a" stroke-width="5" fill="none" opacity=".35"/><path d="M136 200a184 184 0 0 1 368 0" stroke="#5ac06a" stroke-width="5" fill="none" opacity=".35"/><path d="M144 200a176 176 0 0 1 352 0" stroke="#5a8aff" stroke-width="5" fill="none" opacity=".35"/>
  <g transform="translate(450 254)"><path d="M-36 0h72l-8 12h-56z" fill="#2a5aa0"/><rect x="-24" y="-12" width="44" height="12" fill="#f4f1ea"/>${[-18, -8, 2, 12].map(x => `<circle cx="${x}" cy="-15" r="3" fill="#4a8ad8"/>`).join('')}</g>`;
const sydney = () => `${sky('soS', [[0, '#6fb3e8'], [1, '#d6eefa']])}${sun(560, 50, 18, '#fff2b0', .3)}
  <g fill="#6f7f8a" opacity=".85"><path d="M360 170a170 110 0 0 1 280 0" stroke="#6f7f8a" stroke-width="7" fill="none"/>${[380, 420, 460, 500, 540, 580, 620].map(x => `<path d="M${x} 170v${-Math.sqrt(Math.max(0, 1 - ((x - 500) / 140) ** 2)) * 100}" stroke="#6f7f8a" stroke-width="2"/>`).join('')}<rect x="350" y="150" width="20" height="30"/><path d="M360 168h280" stroke="#6f7f8a" stroke-width="4"/></g>
  ${water(186, '#2f86b8', '#1f6a98', '#e0f4ff')}
  <rect x="60" y="176" width="300" height="18" fill="#d8b58a"/>
  ${[[100, 90, 40], [150, 120, 52], [205, 104, 46], [250, 80, 36], [290, 100, 42], [325, 72, 30]].map(([x, h, w]) => `<path d="M${x - w} 178Q${x - w * .6} ${178 - h * .9} ${x} ${178 - h}Q${x - w * .1} ${178 - h * .4} ${x + w * .15} 178z" fill="#fbfaf4"/><path d="M${x - w} 178Q${x - w * .6} ${178 - h * .9} ${x} ${178 - h}" stroke="#d6d8d2" stroke-width="2" fill="none"/>`).join('')}
  <g transform="translate(470 236)"><path d="M-40 0h80l-10 10h-60z" fill="#f4f1ea"/><path d="M-10 0v-46l30 40z" fill="#fff"/><path d="M-12 0v-50" stroke="#555" stroke-width="2"/></g>`;

// ---------- немецкий ----------
const tor = () => `${sky('btS', [[0, '#3b4a7a'], [.6, '#9a8ab8'], [1, '#f0c8a0']])}${stars(18, 2, 80)}${moon(560, 50, 14, '#46548a')}
  <rect x="0" y="230" width="640" height="50" fill="#8a7e74"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 44} 230l-30 50" stroke="#7a6e64" stroke-width="1"/>`).join('')}
  <rect x="140" y="104" width="360" height="22" fill="#e2d2aa"/><rect x="130" y="96" width="380" height="10" fill="#d4c294"/>${wins(150, 110, 18, 1, 20, 0, 10, 6, '#c4b080')}
  <path d="M260 96h120l-10 -14h-100z" fill="#d4c294"/>
  ${[155, 195, 245, 285, 355, 395, 445, 485].map(x => column(x, 228, 96, '#e9dcba', 14)).join('')}<rect x="132" y="224" width="376" height="8" fill="#d4c294"/>
  ${[175, 265, 320, 375, 465].map(x => `<rect x="${x - 14}" y="160" width="28" height="68" fill="#2a2a44" opacity=".55"/>`).join('')}
  <g fill="#5a7a5a"><path d="M300 82l4 -18h32l4 18z"/><path d="M302 66q-4 -16 4 -22l4 6l-2 14z M318 64q0 -18 6 -24l4 8l-2 16z M330 66q4 -16 10 -20l2 8l-6 12z"/><path d="M318 44v-20M314 30h8" stroke="#5a7a5a" stroke-width="3"/><circle cx="318" cy="22" r="5"/></g>
  ${lit(150, 110, 18, 1, 20, 0, 10, 6, 1)}`;
const dom = () => `${sky('kdS', [[0, '#7aa4c8'], [1, '#e6eef4']])}${cloud(100, 50, 1)}${cloud(560, 70, .8)}
  <g fill="#5d5a58">
  ${[250, 330].map(x => `<rect x="${x - 26}" y="70" width="52" height="150"/><path d="M${x - 26} 70L${x} -10L${x + 26} 70z"/><rect x="${x - 30}" y="120" width="60" height="6" fill="#4a4846"/>${[x - 14, x, x + 14].map(k => `<path d="M${k - 4} 210v-50q4 -10 8 0v50z" fill="#3a3836"/>`).join('')}<path d="M${x - 12} 70v-30M${x + 12} 70v-30" stroke="#4a4846" stroke-width="2"/>`).join('')}
  <rect x="356" y="120" width="160" height="100"/><path d="M356 120l80 -40l80 40z" fill="#4e4c4a"/>${[376, 406, 436, 466, 496].map(x => `<path d="M${x - 6} 200v-56q6 -14 12 0v56z" fill="#3a3836"/><path d="M${x} 120v-24" stroke="#5d5a58" stroke-width="5"/>`).join('')}
  <path d="M290 60v-40" stroke="#4a4846" stroke-width="3"/></g>
  ${water(222, '#5a7f9a', '#46687f', '#e6eef4')}
  <path d="M0 212h640" stroke="#555" stroke-width="5"/>${[60, 200, 340, 480, 620].map(x => `<path d="M${x - 50} 212q50 -40 100 0" stroke="#666" stroke-width="3" fill="none"/>`).join('')}
  <g transform="translate(120 206)"><rect x="0" y="-8" width="70" height="8" fill="#c0392b"/><rect x="74" y="-8" width="70" height="8" fill="#c0392b"/></g>`;
const neuschwanstein = () => `${sky('nsS', [[0, '#8fc0e8'], [1, '#e8f4fb']])}
  ${peak(110, 200, 150, 140, '#7d8ea0')}${peak(560, 200, 130, 130, '#7d8ea0')}${peak(360, 200, 100, 120, '#8d9db0')}
  <path d="M0 280V190q160 -40 320 -10q160 30 320 -20V280z" fill="#3f6a40"/>${forest(214, 18, 40, '#2f5a32', 3)}
  <path d="M220 200q50 -30 120 -26q60 4 100 26z" fill="#6a7a6a"/>
  <rect x="250" y="120" width="150" height="70" fill="#f4f0e6"/>${wins(262, 132, 8, 3, 17, 16, 6, 9, '#6a7a8a')}
  ${[[260, 34, 14, 50], [330, 70, 18, 64], [380, 50, 16, 56], [420, 40, 14, 40]].map(([x, h, w, rh]) => `<rect x="${x - w / 2}" y="${190 - h - 70}" width="${w}" height="${h + 70}" fill="#f8f4ec"/><path d="M${x - w / 2 - 3} ${120 - h}L${x} ${120 - h - rh * .6}L${x + w / 2 + 3} ${120 - h}z" fill="#3e6fa8"/>`).join('')}
  <path d="M244 124l80 -30l84 30z" fill="#3e6fa8"/>${birds([[480, 80], [500, 70, .8]])}`;
const mauer = () => `${sky('bmS', [[0, '#9cc8e8'], [1, '#eef6fb']])}${cloud(140, 40, .9)}${cloud(480, 56, 1)}
  ${water(200, '#5a8aa8', '#4a7a98', '#fff')}
  ${['#e84a5f', '#ffb400', '#2a9df4', '#6ac06a', '#f2f2f2', '#9b59b6', '#ff7a3a', '#3ac0b0'].map((c, i) => `<rect x="${i * 80}" y="96" width="78" height="108" fill="${c}"/><path d="M${i * 80} 96h78" stroke="#ccc" stroke-width="6"/>${i % 2 ? `<circle cx="${i * 80 + 39}" cy="150" r="22" fill="#fff" opacity=".85"/><circle cx="${i * 80 + 32}" cy="146" r="3.5" fill="#333"/><circle cx="${i * 80 + 46}" cy="146" r="3.5" fill="#333"/><path d="M${i * 80 + 28} 158q11 10 22 0" stroke="#333" stroke-width="3" fill="none"/>` : `<path d="M${i * 80 + 12} 180q20 -60 54 -40" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/><path d="M${i * 80 + 20} 120l40 50" stroke="#222" stroke-width="5" opacity=".4"/>`}`).join('')}
  <rect x="0" y="200" width="640" height="10" fill="#c8c2b6"/>${[100, 330, 560].map(x => person(x, 226, 1.2, ['#2a6fb5', '#c0392b', '#2a9a5a'][x % 3])).join('')}`;
const frauenkirche = () => `${sky('fkS', [[0, '#f2c49a'], [.6, '#f8dcc0'], [1, '#fbeee0']])}${sun(110, 70, 18, '#fff2c0', .3)}
  <rect x="0" y="210" width="640" height="70" fill="#7a9ab0"/>${waves(222, 9, '#fff', .5)}
  <rect x="180" y="150" width="280" height="62" fill="#c9b08a"/>${wins(196, 162, 9, 2, 30, 22, 10, 14, '#6a5a48')}
  ${[200, 440].map(x => `<rect x="${x - 18}" y="110" width="36" height="102" fill="#d6be98"/>${dome(x, 110, 18, '#5f7a6a')}<path d="M${x} 94v-10" stroke="#d9a521" stroke-width="2"/>`).join('')}
  <rect x="240" y="104" width="160" height="50" fill="#d8c09a"/>${wins(256, 116, 6, 1, 24, 0, 8, 22, '#6a5a48')}
  <path d="M244 106Q250 40 320 32Q390 40 396 106z" fill="#c4a982"/><path d="M262 106Q270 54 320 44M378 106Q370 54 320 44" stroke="#a88e68" stroke-width="2" fill="none"/>
  <rect x="308" y="22" width="24" height="14" fill="#d8c09a"/>${dome(320, 22, 12, '#5f7a6a')}<path d="M320 12v-8M316 7h8" stroke="#d9a521" stroke-width="2"/>
  <path d="M220 154h200" stroke="#3a2f28" stroke-width="3" opacity=".25"/>`;
const speicherstadt = () => `${sky('ssS', [[0, '#1d2848'], [.7, '#3e4a78'], [1, '#6a6aa0']])}${stars(24, 5, 90)}${moon(110, 46, 14, '#232e52')}
  ${[[20, 150], [170, 160], [320, 150], [470, 160]].map(([x, w], k) => `<rect x="${x}" y="80" width="${w - 10}" height="130" fill="${['#8a3a2a', '#9a4430', '#86382a', '#94402e'][k]}"/>${[0, 1, 2].map(i => `<path d="M${x + i * (w - 10) / 3} 80l${(w - 10) / 6} -26l${(w - 10) / 6} 26z" fill="${['#8a3a2a', '#9a4430', '#86382a', '#94402e'][k]}"/><path d="M${x + i * (w - 10) / 3 + (w - 10) / 6} 54v-8" stroke="#3a8a6a" stroke-width="3"/>`).join('')}${lit(x + 8, 92, 6, 5, (w - 26) / 6, 22, 8, 12, k + 1)}`).join('')}
  <rect x="0" y="210" width="640" height="70" fill="#15203a"/>${[[20, 150], [170, 160], [320, 150], [470, 160]].map(([x, w], k) => lit(x + 8, 222, 6, 2, (w - 26) / 6, 16, 8, 5, k + 3)).join('')}
  <path d="M0 210h640" stroke="#4a5070" stroke-width="3"/><path d="M200 210q60 -30 120 0" stroke="#2f6a5a" stroke-width="6" fill="none"/><path d="M200 210q60 -30 120 0" stroke="#5aa07a" stroke-width="2" fill="none"/>`;
const zugspitze = () => `${sky('zsS', [[0, '#3f86d0'], [1, '#cde6f8']])}${cloud(560, 110, 1.2)}${cloud(90, 140, 1)}
  ${peak(140, 280, 170, 200, '#6a7a8a')}${peak(330, 280, 230, 210, '#5a6878')}${peak(520, 280, 180, 200, '#6a7a8a')}
  <path d="M330 50v-22M322 36h16" stroke="#d9a521" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="352" y="62" width="40" height="14" fill="#c8c2b6"/><rect x="356" y="56" width="32" height="6" fill="#8a3a2a"/>
  ${cablecar(392, 70, 640, 240, .4)}
  <path d="M0 280v-40q120 -10 220 10q130 20 240 -6q100 -20 180 10V280z" fill="#f4f7fb"/>${forest(268, 12, 30, '#2f5a3a', 2)}`;
const schoenbrunn = () => `${sky('sbS', [[0, '#8fc0e8'], [1, '#e8f4fb']])}${cloud(150, 40, .8)}${cloud(500, 30, .7)}
  <path d="M380 70q90 -40 220 0v20H380z" fill="#7a9a5a"/><rect x="440" y="44" width="100" height="22" fill="#f4f0e6"/>${[450, 470, 490, 510, 530].map(x => `<path d="M${x - 5} 66v-14q5 -8 10 0v14z" fill="#9aa6b0"/>`).join('')}<rect x="436" y="40" width="108" height="5" fill="#f4f0e6"/>
  <rect x="40" y="96" width="560" height="86" fill="#f2c94a"/><rect x="36" y="90" width="568" height="8" fill="#e0b438"/>${wins(54, 106, 27, 3, 20, 24, 9, 15, '#6f8a6a')}
  <rect x="260" y="74" width="120" height="108" fill="#f6d260"/><path d="M256 76l64 -24l64 24z" fill="#e0b438"/>${wins(274, 86, 6, 4, 18, 24, 9, 15, '#6f8a6a')}
  <path d="M280 182q40 -26 80 0z" fill="#e0b438"/>
  <rect x="0" y="182" width="640" height="98" fill="#7fae5a"/><path d="M320 182L120 280h400z" fill="#e8dcc0"/>${[60, 160, 480, 580].map(x => `<rect x="${x - 26}" y="200" width="52" height="${x < 320 ? 64 : 64}" rx="4" fill="#5f9a46"/>`).join('')}
  <circle cx="320" cy="232" r="22" fill="#9ad0e8"/><path d="M320 232v-18" stroke="#e8f6ff" stroke-width="4"/>${cypress(250, 200, 30, '#3f7a3a')}${cypress(390, 200, 30, '#3f7a3a')}`;
const matterhorn = () => `${sky('mhS', [[0, '#5a9ad8'], [1, '#e0eefa']])}${cloud(480, 70, .8)}
  <path d="M120 200L250 120L300 40L330 20L350 60L410 110L520 200z" fill="#6f6a66"/><path d="M300 40L330 20L350 60L380 90L330 70L310 90z" fill="#f4f7fb"/><path d="M250 120L300 40L290 110L260 130z" fill="#f0f3f8"/><path d="M330 20L350 60L410 110L520 200H420L360 100z" fill="#5a5552"/>
  ${peak(70, 200, 70, 110, '#7d8ea0')}${peak(590, 200, 80, 120, '#7d8ea0')}
  <path d="M0 200q160 -20 320 -6q160 14 320 -6V220H0z" fill="#4a7a4a"/>${forest(216, 10, 24, '#2f5a3a', 4)}
  <rect x="0" y="220" width="640" height="60" fill="#4f88b0"/>
  <g transform="matrix(1 0 0 -.5 0 330)" opacity=".35"><path d="M120 200L250 120L300 40L330 20L350 60L410 110L520 200z" fill="#6f6a66"/><path d="M300 40L330 20L350 60L380 90L330 70L310 90z" fill="#fff"/></g>${waves(232, 8, '#fff', .4)}`;
const rheinfall = () => `${sky('rfS', [[0, '#8fc4ea'], [1, '#e8f4fb']])}${cloud(520, 40, .9)}
  <path d="M0 100h640v40H0z" fill="#3f7a4a"/>${forest(112, 16, 30, '#2f5a32', 6)}
  <path d="M20 128h600v14H20z" fill="#3a8a9a"/>
  ${fall(30, 140, 580, 80)}
  <path d="M290 140q30 -60 60 0l6 90h-72z" fill="#6a6a5a"/><path d="M300 104q20 -24 40 0" fill="#3f7a4a"/><path d="M320 86v-16" stroke="#555"/><rect x="320" y="70" width="14" height="8" fill="#da291c"/><path d="M327 71v6M324 74h6" stroke="#fff" stroke-width="1.5"/>
  ${water(220, '#3a8aa0', '#2c7088', '#fff', 2)}${mist(160, 222, 240, .85)}${mist(470, 222, 240, .85)}
  <g transform="translate(70 60)"><rect x="0" y="0" width="60" height="48" fill="#f2ead8"/><path d="M-4 0l34 -22l34 22z" fill="#a0402a"/><rect x="44" y="-30" width="14" height="40" fill="#f2ead8"/><path d="M42 -30l9 -18l9 18z" fill="#a0402a"/>${wins(8, 12, 4, 2, 12, 16, 6, 8, '#5a4a3a')}</g>
  <g transform="translate(540 250)"><path d="M-30 0h60l-8 8h-44z" fill="#d23a2a"/><rect x="-14" y="-10" width="28" height="10" fill="#fff"/></g>`;

// ---------- греческий ----------
const akropoli = () => `${sky('akS', [[0, '#4f9ee0'], [1, '#d8ecfa']])}${sun(540, 50, 18, '#fff4c0', .35)}${cloud(120, 50, .8)}
  <path d="M0 280V230q120 -10 160 -60q40 -40 160 -44q120 4 160 44q40 50 160 60V280z" fill="#c8b48a"/><path d="M160 170q40 -40 160 -44q120 4 160 44z" fill="#b8a27a"/>
  <rect x="190" y="118" width="260" height="10" fill="#efe6d0"/><rect x="196" y="110" width="248" height="10" fill="#e6dcc2"/>
  ${Array.from({ length: 12 }, (_, i) => column(210 + i * 20, 118, 52, i === 4 || i === 9 ? '#ddd2b6' : '#f1e9d6', 12)).join('')}
  <path d="M196 64l124 -22l124 22z" fill="#e6dcc2" opacity=".55"/><rect x="196" y="58" width="248" height="8" fill="#e6dcc2"/>
<path d="M0 280v-30q60 0 90 -20h460q30 20 90 20v30z" fill="#7a9a5a" opacity=".7"/>
  ${olive(60, 262, 1)}${olive(590, 266, .9)}${cypress(130, 250, 50)}${cypress(510, 250, 46)}`;
const delfoi = () => `${sky('dlS', [[0, '#6aa6dc'], [1, '#eef4f6']])}
  <path d="M0 160L90 80L170 120L260 50L360 110L450 60L560 120L640 90V280H0z" fill="#8a8070"/><path d="M0 200L120 150L260 170L400 140L520 170L640 150V280H0z" fill="#7a8a5a"/>
  <ellipse cx="320" cy="230" rx="130" ry="22" fill="#d8ccb0"/><ellipse cx="320" cy="222" rx="110" ry="14" fill="#e6dcc4"/>
  ${[230, 260, 290, 320, 350, 380, 410].map((x, i) => column(x, 222, i === 1 || i === 5 ? 70 : i === 3 ? 74 : 34 + (i * 7) % 20, '#f1e9d6', 12)).join('')}
  <path d="M244 148q76 -12 152 0v6H244z" fill="#e6dcc2"/>
  <rect x="120" y="250" width="40" height="12" fill="#d8ccb0" transform="rotate(-8 140 256)"/><rect x="480" y="252" width="34" height="12" fill="#d8ccb0" transform="rotate(6 497 258)"/>
  ${cypress(560, 240, 70)}${cypress(590, 236, 54)}${olive(80, 250, .9)}${birds([[220, 70], [240, 62, .8]])}`;
const meteora = () => `${sky('mtS', [[0, '#f2b07a'], [.6, '#f7d4a8'], [1, '#fbecd4']])}${sun(540, 120, 20, '#fff2c0', .35)}
  ${[[60, 150, 70], [170, 190, 80], [300, 160, 90], [430, 210, 80], [560, 140, 70]].map(([x, h, w], i) => `<path d="M${x - w / 2} 280V${280 - h + 20}Q${x - w / 2} ${280 - h} ${x - w * .2} ${280 - h}H${x + w * .2}Q${x + w / 2} ${280 - h} ${x + w / 2} ${280 - h + 26}V280z" fill="${['#8a6e58', '#7a604c', '#8a6e58', '#6f5644', '#8a6e58'][i]}"/><path d="M${x - w * .25} ${280 - h + 30}V270M${x + w * .1} ${280 - h + 30}V270" stroke="#00000020" stroke-width="3"/>`).join('')}
  <g transform="translate(170 92)"><rect x="-28" y="-26" width="56" height="26" fill="#e6d8be"/><path d="M-32 -26l32 -12l32 12z" fill="#a0402a"/>${dome(16, -26, 9, '#a0402a')}${wins(-22, -18, 4, 1, 12, 0, 5, 7, '#4a3a2a')}</g>
  <g transform="translate(430 72)"><rect x="-30" y="-24" width="60" height="24" fill="#ece0c8"/><path d="M-34 -24l34 -12l34 12z" fill="#b04a30"/>${wins(-24, -16, 5, 1, 11, 0, 5, 7, '#4a3a2a')}<path d="M30 -10l60 40" stroke="#333" stroke-width="1"/><rect x="70" y="14" width="12" height="10" fill="#8a5a34"/></g>
  <g transform="translate(300 124)"><rect x="-22" y="-20" width="44" height="20" fill="#e6d8be"/><path d="M-26 -20l26 -10l26 10z" fill="#a0402a"/></g>
  <rect x="0" y="262" width="640" height="18" fill="#5a7a4a"/>${birds([[360, 60], [380, 50, .8]], '#5a3a2a')}`;
const santorini = () => `${sky('stS', [[0, '#e88a6a'], [.5, '#f6b88a'], [1, '#fde0b8']])}${sun(470, 150, 26, '#fff0b8', .45)}
  ${water(168, '#4a6aa8', '#2f4f8a', '#fde0b8')}<path d="M440 172q30 10 60 0" stroke="#fff0b8" stroke-width="3" opacity=".7"/>
  <path d="M0 120Q140 110 260 170L320 280H0z" fill="#8a5a44"/><path d="M0 130Q130 124 240 176L280 280H0z" fill="#7a4e3a"/>
  ${[[20, 118, 34, 26], [60, 124, 30, 22], [96, 130, 36, 26], [140, 142, 30, 24], [176, 156, 34, 24], [30, 150, 40, 28], [80, 160, 36, 26], [124, 176, 40, 26], [170, 192, 34, 24], [40, 190, 40, 30], [100, 206, 40, 26], [150, 224, 40, 26], [20, 236, 44, 30], [90, 246, 44, 28]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbfaf6"/><rect x="${x + w * .38}" y="${y + h * .45}" width="${w * .24}" height="${h * .55}" fill="${i % 3 ? '#2f6fb5' : '#4a8ad0'}"/>`).join('')}
  ${[[120, 132, 14], [62, 156, 12], [146, 212, 14]].map(([x, y, r]) => `<rect x="${x - r}" y="${y}" width="${r * 2}" height="${r}" fill="#fbfaf6"/>${dome(x, y, r, '#2f6fb5')}<path d="M${x} ${y - r * .9}v-8M${x - 3} ${y - r * .9 - 5}h6" stroke="#fbfaf6" stroke-width="2"/>`).join('')}
  <path d="M520 168q40 -16 120 -6v8z" fill="#5a3a30"/><g transform="translate(360 220)"><path d="M-30 0h60l-8 8h-44z" fill="#f4f1ea"/><path d="M0 0v-40l22 36z" fill="#fff"/></g>`;
const knossos = () => `${sky('knS', [[0, '#5aa6e0'], [1, '#e6f2fa']])}${sun(100, 50, 16, '#fff4c0', .3)}
  ${hills(170, '#a6b070', 20)}<rect x="0" y="210" width="640" height="70" fill="#d6c49a"/>
  <rect x="170" y="110" width="300" height="20" fill="#e8d8b4"/><rect x="170" y="130" width="300" height="80" fill="#e2cfa6"/>
  ${[200, 250, 300, 340, 390, 440].map(x => `<path d="M${x - 9} 210l3 -78h12l3 78z" fill="#b23a2a"/><rect x="${x - 12}" y="126" width="24" height="8" rx="3" fill="#1d1d24"/><rect x="${x - 10}" y="204" width="20" height="6" fill="#1d1d24"/>`).join('')}
  <rect x="220" y="150" width="200" height="40" fill="#2a6fb5" opacity=".0"/>
  <g fill="#e8d8b4" stroke="#c4b08a" stroke-width="1"><path d="M290 110v-14q0 -6 6 -6h4q-6 -14 4 -22q-2 14 6 22h10q8 -8 6 -22q10 8 4 22h4q6 0 6 6v14z"/></g>
  <path d="M480 210v-40h80v40z" fill="#d8c49a"/><path d="M490 180h60M490 194h60" stroke="#b8a07a" stroke-width="2"/>${cypress(560, 210, 54)}${cypress(120, 212, 60)}${olive(70, 240, .8)}`;
const olympos = () => `${sky('opS', [[0, '#5a8ad0'], [1, '#e6eef8']])}${sun(540, 60, 18, '#fff6c8', .35)}
  ${peak(200, 230, 150, 170, '#6a7686', '#f4f7fb')}${peak(330, 230, 190, 170, '#5d6a7a', '#f4f7fb')}${peak(470, 230, 150, 170, '#6a7686', '#f4f7fb')}
  ${cloud(330, 110, 2.2, '#fff', .92)}${cloud(200, 140, 1.4, '#fff', .9)}${cloud(470, 136, 1.6, '#fff', .9)}
  <path d="M0 280V220q160 -30 320 -10q160 20 320 -10V280z" fill="#4a7a4a"/>${forest(236, 16, 34, '#2f5a32', 7)}
  <g transform="translate(330 70)" stroke="#ffd76a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M0 -40l-8 16h10l-10 18"/></g>`;
const athos = () => `${sky('atS', [[0, '#6aa6dc'], [1, '#e8f2fa']])}${cloud(500, 50, 1)}
  ${water(196, '#2f7fb0', '#1f6a98', '#e0f4ff')}
  <path d="M640 280V60L560 40L480 90L420 150L380 200L360 280z" fill="#6a7a5a"/><path d="M640 60L600 20L560 40z" fill="#8a8a7a"/>${forest(150, 6, 26, '#2f5a32', 8).replace(/translate\((\d+)/g, (m, x) => `translate(${440 + (+x % 180)}`)}
  <path d="M120 196L170 120Q200 100 240 110L290 196z" fill="#8a7a62"/>
  <g transform="translate(205 116)"><rect x="-60" y="-50" width="120" height="50" fill="#e6d6b4"/>${wins(-52, -42, 8, 2, 14, 20, 6, 10, '#4a3a2a')}<rect x="-70" y="-62" width="34" height="62" fill="#d8c49a"/><path d="M-72 -62h38l-19 -12z" fill="#a0402a"/>${dome(20, -50, 18, '#a0402a')}<path d="M20 -66v-10M16 -72h8" stroke="#d9a521" stroke-width="2"/><rect x="40" y="-74" width="16" height="24" fill="#e6d6b4"/><path d="M38 -74h20l-10 -10z" fill="#a0402a"/><rect x="-60" y="-60" width="70" height="10" fill="#a0402a" opacity=".85"/></g>
  <path d="M110 196h190" stroke="#6a5a4a" stroke-width="4"/><g transform="translate(140 232)"><path d="M-26 0h52l-8 8h-36z" fill="#f4f1ea"/><path d="M0 0v-30l18 26z" fill="#fff"/></g>`;
const olympia = () => `${sky('ooS', [[0, '#7ab4e4'], [1, '#eef6fa']])}${sun(110, 50, 16, '#fff4c0', .35)}
  ${hills(170, '#7a9a5a', 24)}<rect x="0" y="200" width="640" height="80" fill="#9ab06a"/>
  ${[[160, 70], [196, 96], [232, 40], [268, 96], [304, 22]].map(([x, h]) => column(x, 212, h, '#e6dcc2', 14)).join('')}<rect x="150" y="110" width="128" height="8" fill="#e6dcc2"/>
  ${[[60, 250, 30], [110, 244, 22], [340, 236, 26], [380, 248, 20]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="9" fill="#d8ccb0"/><path d="M${x - w} ${y}h${w * 2}" stroke="#bfb294" stroke-width="2"/>`).join('')}
  <path d="M450 210v-60q60 -50 120 0v60h-22v-54q-38 -32 -76 0v54z" fill="#c8b48a"/><path d="M472 156q38 -32 76 0" stroke="#a88e68" stroke-width="2" fill="none"/>
  <g transform="translate(330 130)"><path d="M-20 0q20 -30 40 0" stroke="#5a8a3a" stroke-width="4" fill="none"/>${[-16, -10, -4, 4, 10, 16].map((k, i) => `<ellipse cx="${k}" cy="${-Math.sqrt(400 - k * k) * .7 + 0}" rx="4" ry="2" fill="#6a9a3a" transform="rotate(${k * 3} ${k} ${-Math.sqrt(400 - k * k) * .7})"/>`).join('')}<path d="M0 -28q-6 -10 0 -20q6 10 0 20z" fill="#f3842a"/></g>${cypress(600, 210, 64)}${cypress(420, 210, 50)}`;
const pyrgos = () => `${sky('pyS', [[0, '#f2a07a'], [.6, '#f8c8a0'], [1, '#fde6cc']])}${sun(520, 150, 22, '#fff0b8', .4)}
  ${water(196, '#5a7ab0', '#3f5f98', '#fde6cc')}
  <rect x="0" y="186" width="640" height="12" fill="#d8ccb6"/>${[40, 90, 140, 500, 560, 610].map(x => `<path d="M${x} 186v-26" stroke="#555" stroke-width="2"/><circle cx="${x}" cy="158" r="4" fill="#ffd98a"/>`).join('')}
  <rect x="270" y="78" width="100" height="110" fill="#f6f2ea"/><path d="M270 78h100" stroke="#e0d8c8" stroke-width="4"/><path d="M290 78v110M350 78v110" stroke="#e8e0d0" stroke-width="2"/>
  ${wins(282, 96, 4, 3, 24, 26, 6, 12, '#5a6070')}<rect x="300" y="160" width="40" height="28" fill="#6a7080" rx="3"/>
  <rect x="264" y="70" width="112" height="10" fill="#ece6d8"/>${crenel(264, 70, 112, '#ece6d8', 10)}
  <rect x="296" y="40" width="48" height="32" fill="#f6f2ea"/>${crenel(296, 40, 48, '#f6f2ea', 4)}<path d="M320 34v-16" stroke="#666" stroke-width="1.5"/><rect x="320" y="18" width="20" height="12" fill="#0d5eaf"/><path d="M320 24h20" stroke="#fff" stroke-width="2"/>
  ${birds([[200, 60], [220, 52, .8], [420, 70]], '#5a3a2a')}`;
const samaria = () => `${sky('saS', [[0, '#6aaee8'], [1, '#e6f2fa']])}
  <path d="M0 0H200L240 80L230 160L260 280H0z" fill="#9a8468"/><path d="M640 0H440L400 80L410 160L380 280H640z" fill="#8a745a"/>
  <path d="M0 0H160L200 70L190 150L220 280H0z" fill="#b0997a"/><path d="M640 0H480L440 70L450 150L420 280H640z" fill="#a08868"/>
  ${[60, 110, 170, 220, 260].map(y => `<path d="M0 ${y}h${170 + y * .15}M640 ${y}h${-170 - y * .15}" stroke="#00000018" stroke-width="3"/>`).join('')}
  <path d="M260 280q30 -60 60 -80q30 20 60 80z" fill="#c8b48a"/><path d="M300 280q14 -30 20 -50q8 20 22 50z" fill="#6ab0c8"/>
  ${cypress(214, 120, 40, '#3f6a3a')}${cypress(430, 110, 44, '#3f6a3a')}${pine(120, 40, 36, '#3f6a3a')}${pine(540, 50, 40, '#3f6a3a')}
  ${person(296, 244, 1.2, '#e06a2a')}${person(338, 236, 1, '#2a6fb5')}
  <path d="M320 40l8 -14l8 14z" fill="#f4f1ea" opacity="0"/>${birds([[320, 50, 1.2]], '#3a2a20')}`;

// ---------- карачаево-балкарский ----------
const elbrus = () => `${sky('elS', [[0, '#3f86d0'], [1, '#d6eaf8']])}${cloud(110, 60, 1)}${cloud(560, 40, .8)}
  <path d="M60 230L200 120L250 70L290 100L330 62L380 110L520 180L600 230z" fill="#f4f7fb"/><path d="M200 120L250 70L270 90L240 150L170 170zM330 62L380 110L420 150L360 130z" fill="#d6e2ee"/>
  <path d="M60 230L150 170L210 190L280 160L360 196L440 170L520 200L600 230z" fill="#8a96a6"/>
  <path d="M0 280V226q160 -20 320 0q160 16 320 -8V280z" fill="#5a8a4a"/>${forest(250, 12, 28, '#2f5a32', 9)}
  <g transform="translate(520 250)"><rect x="-30" y="-24" width="60" height="24" fill="#b9a68a"/><rect x="-34" y="-28" width="68" height="6" fill="#7a6248"/><rect x="-6" y="-16" width="12" height="16" fill="#5a3e28"/></g>`;
const dombay = () => `${sky('dbS', [[0, '#4f8ad8'], [1, '#dcecf8']])}
  ${peak(120, 230, 160, 120, '#5d6a7a')}${peak(330, 230, 210, 110, '#4e5a6a')}${peak(380, 230, 150, 90, '#5d6a7a')}${peak(540, 230, 170, 120, '#5d6a7a')}
  ${cablecar(80, 250, 330, 90, .58)}
  <path d="M0 280V220q100 -20 200 6q120 24 240 -6q100 -20 200 10V280z" fill="#4a7a4a"/>${forest(236, 22, 48, '#1f4a2a', 10)}${forest(262, 16, 36, '#2f5a32', 11)}`;
const teberda = () => `${sky('tbS', [[0, '#6aaee8'], [1, '#e6f4fa']])}${cloud(500, 40, .9)}
  ${peak(140, 200, 130, 150, '#6a7a8a')}${peak(480, 200, 150, 170, '#6a7a8a')}
  <path d="M0 280V190q160 -20 320 0q160 20 320 -10V280z" fill="#5a9a4a"/>${forest(196, 20, 46, '#2f5a32', 12)}
  <path d="M260 280q30 -60 40 -90h40q10 30 40 90z" fill="#5aa0c8"/>${waves(240, 3, '#fff', .6)}
  <g transform="translate(150 262) scale(1.1)"><ellipse cx="0" cy="-20" rx="32" ry="18" fill="#6a4a2c"/><path d="M20 -34q14 -10 24 0q4 14 -6 22h-14z" fill="#5a3a20"/><path d="M-6 -36q14 -12 30 -4l-4 14z" fill="#5a3a20"/><path d="M34 -36q4 -10 10 -6M28 -36q-2 -10 4 -12" stroke="#d8d0c0" stroke-width="2.5" fill="none"/><circle cx="38" cy="-24" r="1.6" fill="#111"/>${[-24, -12, 10, 20].map(k => `<rect x="${k}" y="-6" width="6" height="12" fill="#4a3020"/>`).join('')}</g>
  <g transform="translate(480 254)"><ellipse cx="0" cy="-16" rx="18" ry="10" fill="#8a6a4a"/><path d="M12 -22l10 -12l6 4l-6 10z" fill="#8a6a4a"/><path d="M22 -34q-6 -14 4 -18M26 -34q4 -12 14 -12" stroke="#5a4a3a" stroke-width="2.5" fill="none"/>${[-12, -4, 6, 12].map(k => `<rect x="${k}" y="-7" width="3" height="10" fill="#6a5038"/>`).join('')}</g>`;
const arkhyz = () => `${sky('ahS', [[0, '#1d2a52'], [.7, '#4a5a8a'], [1, '#8a8ab8']])}${stars(46, 7, 150)}${moon(110, 50, 13, '#24305a')}
  ${peak(220, 230, 140, 160, '#3a4660', '#c8d4e4')}${peak(480, 230, 120, 160, '#3a4660', '#c8d4e4')}
  <path d="M0 280V210q160 -30 320 -14q160 14 320 -10V280z" fill="#2a4a3a"/>${forest(236, 16, 40, '#183a28', 13)}
  <g transform="translate(470 190)"><rect x="-36" y="-30" width="72" height="34" fill="#dde2ea"/>${dome(0, -30, 36, '#eef2f6', '#c0c8d4')}<path d="M-6 -62h12v30h-12z" fill="#1d2a52"/></g>
  <path d="M470 160L560 40" stroke="#fff6c8" stroke-width="10" opacity=".08"/>
  <g transform="translate(200 214)"><rect x="-22" y="-28" width="44" height="28" fill="#c8b48a"/><path d="M-26 -28l26 -12l26 12z" fill="#7a6248"/>${dome(0, -40, 10, '#7a6248')}<path d="M0 -50v-8M-3 -54h6" stroke="#d9a521" stroke-width="2"/></g>`;
const chegem = () => `${sky('cgS', [[0, '#6aaee8'], [1, '#e6f4fa']])}
  <path d="M0 0H260L280 280H0z" fill="#7a6e60"/><path d="M640 0H380L360 280H640z" fill="#6f6456"/>
  <path d="M0 40H250M0 100H256M0 170H262M640 60H384M640 130H376M640 200H370" stroke="#00000020" stroke-width="4"/>
  ${[[210, 30, 14, 200], [240, 70, 10, 170], [390, 50, 12, 190], [410, 100, 10, 140], [140, 120, 8, 120]].map(([x, y, w, h]) => fall(x, y, w, h, .85)).join('')}
  <path d="M280 280q20 -40 40 -50q20 10 40 50z" fill="#5aa0c8"/>${mist(320, 268, 200, .8)}
  ${pine(60, 24, 30, '#3f6a3a')}${pine(590, 34, 34, '#3f6a3a')}${pine(100, 30, 26, '#3f6a3a')}`;
const kokkol = () => `${sky('kkS', [[0, '#6aaee8'], [1, '#e8f4fa']])}${cloud(140, 40, .9)}${cloud(520, 54, .8)}
  ${peak(100, 170, 100, 140, '#7a8a9a')}${peak(560, 170, 110, 150, '#7a8a9a')}
  <path d="M0 280V160q160 -14 320 0q160 14 320 -6V280z" fill="#5a8a4a"/>${forest(170, 16, 34, '#2f5a32', 14)}
  <ellipse cx="320" cy="226" rx="200" ry="40" fill="#8a7a5a"/><ellipse cx="320" cy="226" rx="186" ry="34" fill="#1f7fc0"/><ellipse cx="320" cy="230" rx="120" ry="20" fill="#105e9e"/><ellipse cx="320" cy="234" rx="60" ry="9" fill="#0a4a82"/>
  ${waves(212, 5, '#bfe6ff', .5, 3)}<ellipse cx="250" cy="216" rx="40" ry="5" fill="#fff" opacity=".2"/>`;
const bezengi = () => `${sky('bzS', [[0, '#3f7fd0'], [1, '#d6e8f8']])}${cloud(560, 40, .8)}
  <path d="M0 170L50 90L90 120L140 60L190 100L240 50L290 96L340 40L390 90L440 56L490 100L540 64L600 110L640 80V200H0z" fill="#f4f7fb"/><path d="M0 170L50 90L70 140L140 60L160 130L240 50L260 120L340 40L360 120L440 56L460 120L540 64L560 130L640 80V200H0z" fill="#d6e2ee"/>
  <path d="M0 200L640 200V180Q320 150 0 180z" fill="#9aa6b6"/>
  <path d="M120 280Q240 200 320 190Q400 200 520 280z" fill="#e8f0f8"/><path d="M170 280Q260 214 320 206Q380 214 470 280" stroke="#b8c8d8" stroke-width="3" fill="none"/><path d="M220 280Q290 224 320 220Q350 224 420 280" stroke="#b8c8d8" stroke-width="3" fill="none"/>
  <path d="M0 280V210q60 10 120 40l20 30zM640 280V210q-60 10 -120 40l-20 30z" fill="#6a7a5a"/>
  <g transform="translate(70 250)">${[0, 26].map(k => `<path d="M${k - 12} 0l12 -18l12 18z" fill="${k ? '#2a6fb5' : '#e06a2a'}"/>`).join('')}</g>`;
const dzhylysuu = () => `${sky('jsS', [[0, '#5aa0e0'], [1, '#e6f2fa']])}
  <path d="M120 170L260 80L320 50L380 84L520 170z" fill="#f4f7fb"/><path d="M260 80L320 50L340 70L300 120z" fill="#d6e2ee"/>
  <path d="M0 280V170q160 -10 320 0q160 10 320 -10V280z" fill="#8a9a5a"/>
  ${fall(520, 120, 18, 90, .9)}<path d="M490 120h70l-6 90h-58z" fill="#6a5a4a" opacity=".0"/><path d="M500 120q30 -14 60 0" stroke="#6a5a4a" stroke-width="6" fill="none"/>
  ${[[180, 236, 60], [330, 250, 70]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .26}" fill="#c87a3a"/><ellipse cx="${x}" cy="${y}" rx="${r * .82}" ry="${r * .2}" fill="#5ac0b0"/>${[0, 1, 2].map(i => `<path d="M${x - 20 + i * 20} ${y - 10}q-8 -14 0 -26q8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>`).join('')}`).join('')}
  ${[[90, 210], [450, 214]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 26}" width="12" height="26" fill="#8a7a62"/><ellipse cx="${x}" cy="${y - 28}" rx="24" ry="10" fill="#6a5a46"/>`).join('')}`;
const malkar = () => `${sky('mkS', [[0, '#6aaee8'], [1, '#eaf4fa']])}${cloud(540, 46, .8)}
  ${peak(90, 200, 150, 140, '#7a8090')}${peak(560, 200, 140, 140, '#7a8090')}
  <path d="M0 280V160q120 -20 200 10L240 280zM640 280V170q-120 -20 -200 10L400 280z" fill="#8a7a62"/>
  <path d="M200 280q60 -100 120 -110q60 10 120 110z" fill="#6a8a4a"/><path d="M290 280q20 -50 30 -60q10 10 30 60z" fill="#5aa0c8"/>
  ${[[110, 150, 26, 70], [500, 160, 24, 60]].map(([x, y, w, h]) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#b0a08a"/><path d="M${x - w / 2 - 3} ${y - h}L${x} ${y - h - w * .7}L${x + w / 2 + 3} ${y - h}z" fill="#8a7a62"/><rect x="${x - 3}" y="${y - h + 14}" width="6" height="10" fill="#3a2f28"/><rect x="${x - 3}" y="${y - h + 38}" width="6" height="10" fill="#3a2f28"/>${[1, 2, 3, 4].map(i => `<path d="M${x - w / 2} ${y - h + i * 14}h${w}" stroke="#9a8a74" stroke-width="1.5"/>`).join('')}`).join('')}
  <g transform="translate(230 196)"><rect x="-30" y="-26" width="60" height="26" fill="#a8987e"/>${crenel(-30, -26, 60, '#a8987e', 5)}<rect x="-6" y="-14" width="12" height="14" fill="#3a2f28"/></g>
  <g transform="translate(400 200)"><rect x="-16" y="-20" width="32" height="20" fill="#b0a08a"/><path d="M-20 -20l20 -12l20 12z" fill="#8a7a62"/></g>`;
const balfalls = () => `${sky('bfS', [[0, '#7ab8e8'], [1, '#eef6fa']])}
  <path d="M0 280V40q80 -10 160 20L200 280z" fill="#a08a6a"/><path d="M640 280V60q-80 -20 -160 20L440 280z" fill="#94805e"/>
  <path d="M200 280L160 60Q320 30 480 80L440 280z" fill="#8a7458"/>
  ${[[260, 60, 30, 50], [300, 116, 40, 46], [270, 168, 50, 44], [310, 218, 60, 40]].map(([x, y, w, h]) => `<path d="M${x - 10} ${y}h${w + 20}" stroke="#6a5a42" stroke-width="6"/>${fall(x, y, w, h, .9)}`).join('')}
  <path d="M220 280q90 -30 200 0z" fill="#5aa0c8"/>${mist(340, 270, 180, .8)}
  <g transform="translate(470 120)">${[0, 1, 2].map(i => `<path d="M${i * 14} ${i * 10}h12l6 10l-6 10h-12l-6 -10z" fill="#f2b33a" stroke="#c08a1a" stroke-width="1.5"/>`).join('')}</g>
  <g transform="translate(140 110)"><ellipse cx="0" cy="0" rx="6" ry="4" fill="#f2b33a"/><path d="M-2 -4v8M2 -4v8" stroke="#3a2a10" stroke-width="1.4"/><ellipse cx="-2" cy="-6" rx="4" ry="3" fill="#fff" opacity=".8"/><ellipse cx="3" cy="-6" rx="4" ry="3" fill="#fff" opacity=".8"/></g>
  ${pine(60, 40, 30, '#3f6a3a')}${pine(590, 62, 34, '#3f6a3a')}`;

// ---------- турецкий ----------
const ayasofya = () => `${sky('aySk', [[0, '#f2a87a'], [.6, '#f8cfa4'], [1, '#fde8cc']])}${sun(110, 70, 18, '#fff0b8', .35)}
  <rect x="0" y="230" width="640" height="50" fill="#7a9a5a"/>
  <rect x="170" y="150" width="300" height="82" fill="#d89a7a"/>${wins(184, 168, 12, 2, 24, 26, 8, 14, '#5a3a2a')}
  <rect x="220" y="120" width="200" height="34" fill="#e0a888"/>${dome(220, 150, 30, '#8a96a6')}${dome(420, 150, 30, '#8a96a6')}
  ${dome(320, 122, 74, '#8a96a6')}${Array.from({ length: 16 }, (_, i) => `<rect x="${252 + i * 8.6}" y="114" width="4" height="7" fill="#f6e0b0"/>`).join('')}<path d="M320 56v-12" stroke="#d9a521" stroke-width="2"/>
  ${minaret(140, 232, 160, '#e8d8c8')}${minaret(500, 232, 160, '#e8d8c8')}${minaret(176, 232, 130, '#e8d8c8')}${minaret(464, 232, 130, '#e8d8c8')}
  ${birds([[560, 60], [580, 52, .8]], '#5a3a2a')}`;
const topkapi = () => `${sky('tpS', [[0, '#7ab4e4'], [1, '#eaf4fa']])}${cloud(520, 40, .9)}
  ${water(206, '#2f86b8', '#1f6a98', '#e0f4ff')}<path d="M440 204q40 -16 200 -10v12z" fill="#7a8a6a"/>
  <path d="M0 210V150q100 -14 200 -6q60 6 120 20V210z" fill="#5a8a4a"/>${cypress(30, 160, 50)}${cypress(56, 158, 40)}${cypress(300, 172, 46)}
  <rect x="70" y="120" width="210" height="44" fill="#f0e8d8"/><path d="M64 122h222l-10 -10h-202z" fill="#8a96a6"/>${[90, 120, 150, 180, 210, 240, 266].map(x => `<path d="M${x - 8} 164v-26q8 -10 16 0v26z" fill="#6a7a6a"/>`).join('')}
  <rect x="160" y="50" width="22" height="80" fill="#f0e8d8"/>${wins(167, 62, 1, 3, 0, 18, 8, 10, '#5a5a6a')}<path d="M156 52l15 -34l15 34z" fill="#6a7a86"/><path d="M171 18v-8" stroke="#d9a521" stroke-width="2"/>
  ${[100, 230].map(x => `${dome(x, 120, 14, '#8a96a6')}`).join('')}${flag(260, 116, 30)}
  <g transform="translate(470 236)"><path d="M-40 0h80l-10 10h-60z" fill="#f4f1ea"/><rect x="-24" y="-12" width="44" height="12" fill="#fff"/><path d="M8 -12v-10h8v10z" fill="#c0392b"/></g>`;
const sultanahmet = () => `${sky('saSk', [[0, '#2a3a6a'], [.6, '#5a6aa0'], [1, '#c0a0b8']])}${stars(20, 9, 80)}${moon(560, 44, 13, '#33437a')}
  <rect x="0" y="236" width="640" height="44" fill="#3a4a5a"/>
  <rect x="160" y="170" width="320" height="68" fill="#cfd4dc"/>${lit(176, 186, 14, 2, 22, 22, 8, 12, 2)}
  ${dome(200, 172, 26, '#7a8aa4')}${dome(440, 172, 26, '#7a8aa4')}${dome(256, 150, 34, '#7a8aa4')}${dome(384, 150, 34, '#7a8aa4')}<rect x="250" y="148" width="140" height="24" fill="#cfd4dc"/>
  ${dome(320, 140, 66, '#6a7a96')}${Array.from({ length: 14 }, (_, i) => `<rect x="${264 + i * 8.5}" y="132" width="4" height="7" fill="#ffd98a"/>`).join('')}<path d="M320 80v-12" stroke="#d9a521" stroke-width="2"/>
  ${[100, 140, 196, 444, 500, 540].map((x, i) => minaret(x, 238, [170, 140, 120, 120, 140, 170][i], '#dde2ea', '#6a7a96')).join('')}`;
const galata = () => `${sky('glS', [[0, '#f29a6a'], [.6, '#f8c898'], [1, '#fde4c4']])}${sun(530, 150, 22, '#fff0b8', .4)}
  ${water(214, '#4a6aa0', '#33528a', '#fde4c4')}
  <path d="M0 220V170q100 -20 200 -6V220zM440 220V160q100 -14 200 0V220z" fill="#a88a6a" opacity=".0"/>
  ${Array.from({ length: 16 }, (_, i) => { const x = i * 42, h = 30 + ((i * 37) % 30) + (Math.abs(i - 7) < 3 ? 20 : 0); return `<rect x="${x}" y="${214 - h}" width="38" height="${h}" fill="${['#e8c8a0', '#d8a878', '#f0d8b8', '#c89a70'][i % 4]}"/><path d="M${x - 2} ${214 - h}h42l-4 -8h-34z" fill="#a0402a"/>${wins(x + 6, 214 - h + 8, 3, Math.floor(h / 16), 10, 14, 5, 6, '#6a4a3a')}`; }).join('')}
  <rect x="290" y="70" width="60" height="146" fill="#c8b8a0"/>${[100, 130, 160, 190].map(y => `<path d="M290 ${y}h60" stroke="#b0a088" stroke-width="2"/>`).join('')}
  <rect x="284" y="62" width="72" height="10" fill="#b8a890"/>${wins(296, 44, 5, 1, 10, 0, 5, 14, '#3a3030')}<rect x="292" y="40" width="56" height="22" fill="#c8b8a0" opacity=".0"/>
  <path d="M286 44L320 -6L354 44z" fill="#6a7a86"/><path d="M320 -6v-6" stroke="#d9a521" stroke-width="2"/><rect x="292" y="44" width="56" height="20" fill="#d8c8b0"/>${wins(296, 48, 6, 1, 9, 0, 4, 12, '#3a3030')}
  ${[120, 150, 170].map(x => `<path d="M${x} 214v-30" stroke="#d8c8b0" stroke-width="5"/>`).join('')}${birds([[400, 80], [420, 70, .8], [200, 90]], '#5a3a2a')}`;
const kapadokya = () => `${sky('kpS', [[0, '#f2a26a'], [.55, '#f8cc98'], [1, '#fde8c8']])}${sun(110, 170, 22, '#fff0b8', .4)}
  ${balloon(170, 70, 22, '#e84a5f', '#ffd76a')}${balloon(300, 40, 28, '#2a9df4', '#fff')}${balloon(440, 90, 20, '#ffb400', '#e84a5f')}${balloon(540, 50, 16, '#6ac06a', '#fff')}${balloon(80, 110, 12, '#9b59b6', '#ffd76a')}
  <path d="M0 280V210q160 -20 320 0q160 20 320 -10V280z" fill="#d8b48a"/>
  ${[[60, 90, 26], [130, 120, 30], [210, 80, 24], [400, 110, 30], [480, 140, 34], [570, 96, 26]].map(([x, h, w]) => `<path d="M${x - w} 280L${x - w * .5} ${280 - h}Q${x} ${280 - h - 14} ${x + w * .5} ${280 - h}L${x + w} 280z" fill="#e2c49a"/><ellipse cx="${x}" cy="${280 - h - 4}" rx="${w * .62}" ry="${w * .32}" fill="#8a6a4a"/><rect x="${x - 4}" y="${280 - h * .55}" width="8" height="12" rx="4" fill="#5a3a2a"/>`).join('')}`;
const pamukkale = () => `${sky('pkS', [[0, '#5aa6e8'], [1, '#e6f4fc']])}${cloud(500, 44, .9)}${sun(110, 50, 16, '#fff6c8', .3)}
  ${hills(90, '#9aaa7a', 20)}
  ${[0, 1, 2, 3, 4, 5].map(i => { const y = 110 + i * 28, w = 640; return `<path d="M0 ${y}q${80 + i * 10} 16 160 4t160 6t160 -4t160 6v18H0z" fill="#fbfbf8"/><path d="M0 ${y + 4}q${80 + i * 10} 16 160 4t160 6t160 -4t160 6v10q-80 10 -160 4t-160 -6t-160 4t-160 -6z" fill="${['#7fd0ea', '#6ac8e6', '#8ad8ee'][i % 3]}"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${30 + k * 64 + i * 9} ${y + 16}v${10 + (k % 3) * 4}" stroke="#e8ecec" stroke-width="3" stroke-linecap="round"/>`).join('')}`; }).join('')}
  ${person(260, 152, .9, '#e06a2a')}${person(420, 210, .9, '#2a6fb5')}${column(560, 100, 30, '#e6dcc2', 10)}${column(590, 100, 22, '#e6dcc2', 10)}`;
const efes = () => `${sky('efS', [[0, '#6aaee8'], [1, '#eef6fa']])}${sun(560, 50, 16, '#fff6c8', .35)}
  ${hills(180, '#a6a870', 20)}<rect x="0" y="230" width="640" height="50" fill="#d8c8a6"/>
  <rect x="180" y="226" width="280" height="10" fill="#e0d4b8"/><rect x="190" y="160" width="260" height="8" fill="#e6dcc2"/><rect x="200" y="92" width="240" height="8" fill="#e6dcc2"/>
  ${[210, 250, 290, 350, 390, 430].map(x => column(x, 226, 58, '#efe6d0', 12)).join('')}${[230, 270, 370, 410].map(x => column(x, 160, 60, '#efe6d0', 11)).join('')}
  <path d="M310 160v-48h20v48z" fill="#efe6d0"/><path d="M296 92q24 -24 48 0z" fill="#e6dcc2"/><path d="M220 92l20 -12h160l20 12" fill="#e6dcc2" opacity=".0"/>
  ${[230, 270, 370, 410].map(x => `<path d="M${x - 10} 92l10 -10l10 10z" fill="#e6dcc2"/>`).join('')}
  ${[[250, 180], [390, 180], [320, 200]].map(([x, y]) => `<rect x="${x - 10}" y="${y}" width="20" height="26" rx="10" fill="#3a3030" opacity=".55"/>`).join('')}
  <path d="M215 170v-10h10v10zM415 170v-10h10v10z" fill="#c8bca0"/>${[[80, 260, 30], [560, 256, 26]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" fill="#c8bca0"/>`).join('')}${cypress(120, 232, 56)}${cypress(530, 232, 50)}`;
const nemrut = () => `${sky('nmS', [[0, '#f29a5a'], [.55, '#f8c888'], [1, '#fde4b8']])}${sun(320, 196, 30, '#fff0b8', .45)}
  <path d="M120 200L320 70L520 200z" fill="#a8906a"/><path d="M200 150L320 70L440 150z" fill="#b8a07a"/>
  <path d="M0 280V200q320 -40 640 0V280z" fill="#8a7458"/>
  ${[[150, 236, 1.1, 0], [270, 250, 1.3, 1], [400, 248, 1.2, 0], [520, 238, 1, 1]].map(([x, y, s, beard]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 0v-38q0 -18 26 -20q26 2 26 20v38z" fill="#b8a07a"/><path d="M-22 -50q22 -40 44 0z" fill="${beard ? '#a89070' : '#c8b08a'}"/>${beard ? '<path d="M-14 -50l14 -30l14 30z" fill="#a89070"/>' : ''}<path d="M-12 -28h8M4 -28h8" stroke="#6a5a42" stroke-width="3"/><path d="M0 -26v10" stroke="#8a7458" stroke-width="3"/><path d="M-8 -8q8 4 16 0" stroke="#6a5a42" stroke-width="2.5" fill="none"/>${beard ? '<path d="M-16 -4q16 16 32 0v4q-16 12 -32 0z" fill="#9a8466"/>' : ''}</g>`).join('')}
  <rect x="40" y="236" width="40" height="40" fill="#9a8466" transform="rotate(-10 60 256)"/><rect x="580" y="240" width="34" height="34" fill="#9a8466" transform="rotate(8 597 257)"/>`;
const sumela = () => `${sky('smS', [[0, '#8ab8d8'], [1, '#e6f0f4']])}${mist(500, 60, 240, .7)}
  <path d="M120 0H640V280H90L110 200L150 150L130 90z" fill="#6a6a5a"/><path d="M130 90L150 150L110 200L90 280H0V0H120z" fill="#3f6a3a"/>${forest(140, 8, 50, '#2a5030', 15).replace(/translate\((\d+)/g, (m, x) => `translate(${+x % 120}`)}
  <path d="M260 0Q240 90 230 170H560Q540 90 560 0z" fill="#4e4e44"/>
  <g transform="translate(400 170)"><rect x="-140" y="-34" width="280" height="34" fill="#eadfca"/>${wins(-130, -26, 20, 1, 13.5, 0, 6, 12, '#4a3a2a')}<rect x="-120" y="-70" width="130" height="36" fill="#f2e8d6"/>${wins(-112, -62, 8, 1, 15, 0, 7, 14, '#4a3a2a')}<path d="M-124 -70h138l-8 -10h-122z" fill="#a0402a"/><rect x="40" y="-60" width="70" height="26" fill="#e2d6bc"/><path d="M36 -60h78l-10 -8h-58z" fill="#a0402a"/></g>
  <path d="M0 280V230q200 -10 380 10q160 20 260 10V280z" fill="#3a6a3a"/>${forest(256, 18, 46, '#1f4a28', 16)}`;
const anitkabir = () => `${sky('akrS', [[0, '#5aa6e8'], [1, '#e6f2fa']])}${cloud(110, 44, .9)}${cloud(540, 60, .8)}
  <rect x="0" y="214" width="640" height="66" fill="#c8bca0"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${220 + i * 5}h640" stroke="#b8ac90" stroke-width="1"/>`).join('')}
  <rect x="140" y="196" width="360" height="20" fill="#d8ccb0"/><rect x="150" y="186" width="340" height="12" fill="#e0d4b8"/>
  <rect x="160" y="96" width="320" height="18" fill="#e6dcc2"/><rect x="154" y="88" width="332" height="10" fill="#ddd2b6"/>
  ${Array.from({ length: 13 }, (_, i) => `<rect x="${170 + i * 24.6}" y="114" width="13" height="72" fill="#efe6d0"/>`).join('')}<rect x="160" y="114" width="320" height="72" fill="#5a5048" opacity=".18"/>
  <rect x="250" y="114" width="140" height="72" fill="#6a6058" opacity=".12"/>
  ${flag(320, 88, 48)}${[90, 550].map(x => `<rect x="${x - 26}" y="150" width="52" height="66" fill="#e0d4b8"/><rect x="${x - 30}" y="144" width="60" height="8" fill="#d8ccb0"/>${wins(x - 18, 160, 3, 1, 14, 0, 8, 34, '#8a8070')}`).join('')}
  ${person(280, 250, 1.1, '#2a4a7a')}${person(360, 256, 1, '#c0392b')}`;

// ---------- Австрия: по месту в каждой федеральной земле ----------
const tiles = (x, y, w, h, rows = 6) => { let s = ''; const cols = Math.round(w / 22); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const xx = x + i * w / cols + (j % 2) * w / cols / 2, yy = y + j * h / rows; if (xx < x + w - 4) s += `<path d="M${xx} ${yy}l${w / cols / 2} ${h / rows / 2}l${-w / cols / 2} ${h / rows / 2}l${-w / cols / 2} ${-h / rows / 2}z" fill="${['#e3b23c', '#2f6a5a', '#f2efe6', '#3a4f7a'][(i + j * 2) % 4]}"/>`; } return s; };
const stephansdom = () => `${sky('stS', [[0, '#7fb2e0'], [1, '#e6f1fa']])}${cloud(120, 46, .8)}${cloud(380, 30, .6)}
  <rect x="0" y="236" width="640" height="44" fill="#b9ad9a"/>
  <path d="M90 236V150h330v86z" fill="#c9bea8"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${112 + i * 44} 236v-60q12 -20 24 0v60z" fill="#8a7e6a"/>`).join('')}
  <path d="M84 152L170 64H350L426 152z" fill="#3a4f7a"/><clipPath id="sdR"><path d="M84 152L170 64H350L426 152z"/></clipPath><g clip-path="url(#sdR)">${tiles(84, 64, 342, 88, 6)}</g>
  <rect x="130" y="110" width="40" height="126" fill="#bfb39c"/><path d="M130 110q20 -34 40 0z" fill="#5a6a5a"/><path d="M150 76v-10" stroke="#d9a521" stroke-width="2"/>
  <rect x="470" y="140" width="60" height="96" fill="#bfb39c"/><path d="M470 140L500 8L530 140z" fill="#b2a690"/>${[120, 90, 60].map(y => `<path d="M${500 - (140 - y) * .21} ${y}h${(140 - y) * .42}" stroke="#8a7e6a" stroke-width="3"/>`).join('')}
  <path d="M500 8v-8" stroke="#d9a521" stroke-width="2"/>${wins(480, 160, 3, 2, 16, 34, 8, 22, '#6a5e4a')}<path d="M420 236V160l50 -12v88z" fill="#c9bea8"/>
  ${person(240, 266, 1, '#c0392b')}${person(300, 270, 1.05, '#2a6fb5')}${person(560, 268, .95, '#e0a020')}${birds([[300, 40], [320, 32, .8]])}`;
const melk = () => `${sky('mkS', [[0, '#8ec3ea'], [1, '#f0f7fb']])}${cloud(540, 40, .8)}
  ${hills(120, '#8faa6a', 26)}<path d="M120 170Q240 70 420 100Q520 120 560 170z" fill="#7a9a5a"/>
  <rect x="200" y="96" width="240" height="40" fill="#f2c94a"/>${wins(210, 104, 15, 2, 15.5, 14, 6, 8, '#f6f0e0')}<rect x="196" y="92" width="248" height="6" fill="#e8e2d2"/>
  <rect x="300" y="64" width="40" height="34" fill="#f2c94a"/>${dome(320, 64, 20, '#4f9a7a')}<path d="M320 48v-14" stroke="#d9a521" stroke-width="2"/>
  ${[286, 354].map(x => `<rect x="${x - 9}" y="52" width="18" height="46" fill="#f6d260"/><path d="M${x - 10} 52q10 -26 20 0z" fill="#4f9a7a"/>`).join('')}
  <path d="M0 170h640v24H0z" fill="#5a8a4a"/>${water(190, '#4f88b0', '#36688e', '#fff', 2)}<path d="M80 214h70l-8 10h-56z" fill="#f4f4f4"/><rect x="96" y="204" width="34" height="10" fill="#e8e8e8"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${470 + i * 26} 186l30 -50" stroke="#3f6a2a" stroke-width="5" stroke-dasharray="3 5"/>`).join('')}
  ${[[60, 160], [530, 168]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0v-16" stroke="#6a5036" stroke-width="4"/><circle cx="0" cy="-26" r="16" fill="#f8d8e0"/><circle cx="-10" cy="-20" r="10" fill="#f4c4d0"/><circle cx="10" cy="-30" r="9" fill="#fbe6ec"/></g>`).join('')}`;
const hallstatt = () => `${sky('hsS', [[0, '#9cc4e4'], [1, '#e8f2f8']])}${mist(360, 70, 260, .6)}
  <path d="M0 200L60 40L170 150L260 20L380 160L470 50L640 190V200z" fill="#5f7a6a"/><path d="M60 40L90 80L70 90zM260 20L290 70L268 74zM470 50L500 92L478 96z" fill="#e8eef0"/>
  <path d="M0 200L80 130L200 190L330 120L460 180L560 120L640 190V210H0z" fill="#3f6a4a"/>${forest(160, 10, 26, '#2a5034', 7)}
  ${Array.from({ length: 11 }, (_, i) => { const x = 120 + i * 36, h = 30 + (i * 13) % 22; return `<rect x="${x}" y="${206 - h}" width="32" height="${h}" fill="${['#f2e8d6', '#e8c8a0', '#f4f0e6', '#d8a878', '#f2dcc0'][i % 5]}"/><path d="M${x - 3} ${206 - h}l19 -16l19 16z" fill="${['#7a4a3a', '#5a5a5a', '#8a5a3a'][i % 3]}"/>${wins(x + 6, 214 - h, 2, 1, 12, 0, 6, 8, '#4a3a2a')}`; }).join('')}
  <rect x="300" y="128" width="18" height="78" fill="#f4f0e6"/><path d="M298 128L309 70L320 128z" fill="#5a6a7a"/>
  ${water(206, '#4a8aa0', '#2e6a82', '#e8f2f8', 3)}<g transform="matrix(1 0 0 -.45 0 299)" opacity=".25"><rect x="300" y="128" width="18" height="78" fill="#f4f0e6"/><path d="M298 128L309 70L320 128z" fill="#5a6a7a"/></g>
  <path d="M470 246q14 6 30 0l-4 6h-22z" fill="#7a4a2a"/><path d="M486 246v-16" stroke="#5a3a2a" stroke-width="1.5"/><path d="M487 232l12 10h-12z" fill="#f4f0e6"/>`;
const salzburg = () => `${sky('szS', [[0, '#6fa6dc'], [1, '#e4f0fa']])}${cloud(560, 50, .9)}
  <path d="M0 150Q120 60 260 70Q360 80 440 150z" fill="#6a8a5a"/><path d="M110 92h250v26H110z" fill="#f0ece2"/>${crenel(110, 92, 250, '#f0ece2', 22)}
  <rect x="170" y="44" width="110" height="52" fill="#f4f0e6"/>${wins(180, 56, 6, 2, 17, 18, 7, 9, '#6a5a48')}<path d="M166 46l59 -18l59 18z" fill="#a0402a"/><rect x="250" y="22" width="20" height="30" fill="#f4f0e6"/><path d="M248 22l12 -14l12 14z" fill="#a0402a"/>
  <rect x="0" y="150" width="640" height="56" fill="#ddd0b8"/>
  ${Array.from({ length: 14 }, (_, i) => { const x = i * 46, h = 22 + (i * 11) % 20; return `<rect x="${x}" y="${206 - h}" width="44" height="${h}" fill="${['#f2e6cc', '#e8d4b0', '#f6eedc'][i % 3]}"/>${wins(x + 6, 212 - h, 4, 1, 9, 0, 5, 7, '#6a5a48')}`; }).join('')}
  <rect x="420" y="110" width="90" height="70" fill="#f4f0e6"/>${dome(465, 110, 28, '#4f9a7a')}${[426, 504].map(x => `<rect x="${x - 10}" y="96" width="20" height="84" fill="#f4f0e6"/><path d="M${x - 11} 96q11 -26 22 0z" fill="#4f9a7a"/>`).join('')}<path d="M465 82v-14" stroke="#d9a521" stroke-width="2"/>
  <path d="M90 196L230 106" stroke="#5a4a3a" stroke-width="4"/><g transform="rotate(-33 150 158)"><rect x="136" y="146" width="30" height="16" rx="3" fill="#c0392b"/><rect x="141" y="149" width="20" height="6" fill="#cfe8f5"/></g>
  ${water(206, '#5a8aa0', '#3a6a82', '#fff', 1)}`;
const innsbruck = () => `${sky('ibS', [[0, '#5d9fdc'], [1, '#dcecf8']])}
  ${peak(90, 170, 130, 150, '#7a8a9a')}${peak(300, 170, 150, 170, '#6a7a8a')}${peak(520, 170, 140, 170, '#7a8a9a')}<path d="M0 170q320 -30 640 0v20H0z" fill="#4f7a4a"/>${forest(176, 14, 22, '#2f5a3a', 9)}
  ${Array.from({ length: 7 }, (_, i) => { const x = 10 + i * 90, c = ['#e8b0a0', '#f2d890', '#b8d0e0', '#f4f0e6', '#d0e0b0', '#f2c0a0', '#e8d8f0'][i]; return `<rect x="${x}" y="150" width="86" height="130" fill="${c}"/><path d="M${x - 2} 150l45 -28l45 28z" fill="#8a4a3a"/>${wins(x + 12, 166, 4, 4, 18, 26, 8, 14, '#5a4a3a')}`; }).join('')}
  <rect x="280" y="190" width="80" height="60" fill="#f0e6d0"/><rect x="284" y="196" width="72" height="22" fill="#c8b898"/>${[296, 320, 344].map(x => `<rect x="${x - 6}" y="222" width="12" height="18" fill="#7a5a3a"/>`).join('')}
  <path d="M276 190L290 150H350L364 190z" fill="#f2c430"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${282 + i * 10} 186l${3 + i * .3} -32" stroke="#c89410" stroke-width="1.4"/>`).join('')}<path d="M290 150h60" stroke="#ffe680" stroke-width="2"/>
  ${sun(600, 40, 14, '#fff3b0', .5)}<path d="M300 162l6 -4M330 160l6 -6" stroke="#fff8c8" stroke-width="2" opacity=".8"/>`;
const grossglockner = () => `${sky('ggS', [[0, '#3f86d0'], [1, '#d6eaf8']])}${cloud(110, 60, .8)}${cloud(560, 80, .9)}
  ${peak(160, 210, 120, 160, '#6a7a8a')}<path d="M220 210L330 24L460 210z" fill="#5a6878"/><path d="M290 92L330 24L372 96l-14 10l-14 -16l-16 18l-14 -12z" fill="#f4f7fb"/>${peak(540, 210, 130, 150, '#6a7a8a')}
  <path d="M300 210Q330 150 360 140Q390 150 400 210z" fill="#dfeef8"/><path d="M320 200q20 -30 50 -40" stroke="#b6d4e8" stroke-width="3" fill="none"/>
  <path d="M0 280V200q320 -30 640 0V280z" fill="#6a9a4a"/>
  <path d="M40 280L520 262L120 246L470 232L200 218L400 206" stroke="#7a7068" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M40 280L520 262L120 246L470 232L200 218L400 206" stroke="#f4f0e6" stroke-width="1.2" stroke-dasharray="6 6" fill="none"/>
  <g transform="translate(580 256)"><ellipse cx="0" cy="0" rx="12" ry="14" fill="#9a7a52"/><circle cx="0" cy="-16" r="8" fill="#a88a60"/><circle cx="-3" cy="-18" r="1.4" fill="#222"/><circle cx="3" cy="-18" r="1.4" fill="#222"/><ellipse cx="0" cy="-4" rx="6" ry="8" fill="#c8ac80"/></g>
  <rect x="436" y="226" width="22" height="10" rx="3" fill="#c0392b"/><circle cx="441" cy="237" r="3" fill="#222"/><circle cx="453" cy="237" r="3" fill="#222"/>`;
const graz = () => `${sky('grS', [[0, '#79b0e2'], [1, '#e8f3fb']])}${cloud(110, 40, .8)}
  <path d="M140 200Q220 70 300 60Q380 70 470 200z" fill="#5f8f4a"/>${forest(110, 6, 24, '#3f6a3a', 12).replace(/translate\((\d+)/g, (m, x) => `translate(${220 + +x % 170}`)}
  <rect x="280" y="40" width="44" height="54" fill="#f4f0e6"/><path d="M272 40h60l-6 -10h-48z" fill="#8a5a3a"/><path d="M276 30L302 8L328 30z" fill="#5a4a3a"/>
  <circle cx="302" cy="64" r="14" fill="#fff" stroke="#2a2a2a" stroke-width="2.5"/><path d="M302 64v-12M302 64l5 4" stroke="#2a2a2a" stroke-width="2" stroke-linecap="round"/><path d="M280 88h44v6h-44z" fill="#8a5a3a"/>
  ${Array.from({ length: 15 }, (_, i) => { const x = i * 44, h = 26 + (i * 17) % 24; return `<rect x="${x}" y="${232 - h}" width="42" height="${h}" fill="${['#f2e6cc', '#e8d0b0', '#f6eedc'][i % 3]}"/><path d="M${x - 2} ${232 - h}h46l-8 -12h-30z" fill="#b8482a"/>`; }).join('')}
  ${water(232, '#6a9a8a', '#4a7a6a', '#fff', 4)}
  <path d="M470 232q-10 -60 70 -64q80 4 70 64z" fill="#3f78c8"/>${[500, 530, 560, 590].map((x, i) => `<path d="M${x} ${178 - (i % 2) * 6}l${6 - i * 2} -22" stroke="#3f78c8" stroke-width="9" stroke-linecap="round"/>`).join('')}<path d="M490 210q50 -30 110 0" stroke="#6aa0e8" stroke-width="2" fill="none" opacity=".7"/>`;
const bregenz = () => `${sky('bzS', [[0, '#1f2a4f'], [.6, '#5a4a7a'], [1, '#d88a6a']])}${stars(16, 5, 80)}
  <path d="M0 150Q120 90 260 120Q420 70 640 140V160H0z" fill="#2f3a4a"/>
  ${water(160, '#2a3a5a', '#1a2846', '#e8a080', 5)}
  <g transform="translate(330 150)"><ellipse cx="0" cy="0" rx="120" ry="64" fill="#f4f0e6"/><circle cx="0" cy="0" r="46" fill="#4a8ac0"/><circle cx="0" cy="0" r="22" fill="#141820"/><circle cx="12" cy="-12" r="7" fill="#fff" opacity=".9"/><path d="M-124 0q124 -96 248 0" stroke="#2a2a2a" stroke-width="8" fill="none"/></g>
  <rect x="200" y="210" width="260" height="10" fill="#4a4a54"/>${[220, 330, 440].map(x => `<path d="M${x} 220v40" stroke="#4a4a54" stroke-width="5"/>`).join('')}
  ${[250, 290, 370, 410].map(x => `<path d="M${x} 214l-30 -90" stroke="#ffe8a0" stroke-width="4" opacity=".25"/>`).join('')}
  <path d="M0 280V250l120 -40h20v70z" fill="#3a3640"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${10 + i * 20} ${276 - i * 7}h${130 - i * 20}" stroke="#ffd98a" stroke-width="1.5" opacity=".5"/>`).join('')}
  <g opacity=".3" transform="matrix(1 0 0 -.4 0 296)"><ellipse cx="330" cy="150" rx="120" ry="64" fill="#f4f0e6"/></g>`;
const neusiedlersee = () => `${sky('nsdS', [[0, '#7ab6e6'], [1, '#f2f6f0']])}${cloud(140, 50, .9)}${cloud(470, 70, .7)}${sun(560, 44, 16, '#fff3b0', .4)}
  <path d="M0 150q320 -14 640 0v10H0z" fill="#8aa86a"/>${water(156, '#7ab0c8', '#5a98b8', '#fff', 6)}
  ${[[200, 196, 1], [420, 182, .7], [300, 170, .5]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0h60l-8 10h-44z" fill="#f4f4f4"/><path d="M0 0v-70" stroke="#5a5a5a" stroke-width="2"/><path d="M2 -68L36 -4H2z" fill="#fff"/><path d="M-2 -60L-24 -6H-2z" fill="#e85a4a"/></g>`).join('')}
  ${Array.from({ length: 40 }, (_, i) => { const x = (i * 29) % 640, h = 40 + (i * 13) % 30; return `<path d="M${x} 280q${(i % 3) - 1} ${-h / 2} ${4 - (i % 5)} ${-h}" stroke="${i % 2 ? '#a89a5a' : '#c8b878'}" stroke-width="3" fill="none"/><ellipse cx="${x + 4 - (i % 5)}" cy="${280 - h}" rx="3" ry="9" fill="#8a6a3a"/>`; }).join('')}
  <rect x="540" y="200" width="70" height="80" fill="#f2e6cc"/><path d="M534 200l41 -26l41 26z" fill="#b8482a"/><rect x="590" y="166" width="12" height="20" fill="#e8dcc0"/>
  <ellipse cx="596" cy="164" rx="18" ry="6" fill="#8a6a3a"/><g transform="translate(596 160)"><ellipse cx="0" cy="-12" rx="10" ry="7" fill="#fff"/><path d="M-6 -12h-6" stroke="#222" stroke-width="5"/><path d="M8 -16l2 -16" stroke="#fff" stroke-width="3"/><circle cx="10" cy="-34" r="4" fill="#fff"/><path d="M13 -34l14 3" stroke="#e8502a" stroke-width="2.5"/><path d="M-2 -6v8M2 -6v8" stroke="#e8502a" stroke-width="1.5"/></g>`;

const arabicSky = id => `${sky(id, [[0, '#2f6385'], [.68, '#f4c18c'], [1, '#ffe6ad']])}${sun(500, 101, 28, '#fff0bd')}${hills(212, '#d4a875', 24)}${hills(252, '#bb855a', 14)}`;
const giza = () => `${arabicSky('arGiza')}
  <path d="M52 223L166 67l112 156zM217 226L357 41l130 185zM426 234L514 123l80 111z" fill="#d5ab73"/>
  <path d="M166 67l112 156-82-9zM357 41l130 185-99-16zM514 123l80 111-53-6z" fill="#a67854"/>
  <path d="M52 223h226M217 226h270M426 234h168" stroke="#b58758" stroke-width="5"/>`;
const nabataeanTomb = (id, pediment) => `${arabicSky(id)}
  <path d="M56 228L110 103l61-22 25-35 132 10 54 21 112-8 73 70 27 89z" fill="#ac6548"/>
  <path d="M187 228h282l-32-149-209-4z" fill="#cf8b61"/>
  ${pediment ? '<path d="M219 128l110-58 110 58z" fill="#ebb38b"/>' : '<path d="M217 125h225v-13h-20v-12h-23V88h-37v12h-22v12H217z" fill="#e5aa80"/>'}
  ${[240, 273, 384, 417].map(x => column(x, 221, 88, '#eab086', 11)).join('')}
  <path d="M310 222v-62a20 20 0 0 1 40 0v62z" fill="#522f27"/>`;
const arabicArcade = (id, wall, archColor, rows = 1) => `${arabicSky(id)}
  <path d="M108 240V${rows > 1 ? 84 : 119}h424v121z" fill="${wall}"/>
  ${rows === 1 ? crenel(108, 119, 424, wall, 23) : '<path d="M108 94h424m-424 70h424" stroke="#fff0c8" stroke-opacity=".36" stroke-width="5"/>'}
  ${Array.from({ length: rows }, (_, row) => Array.from({ length: rows > 1 ? 8 : 5 }, (_, i) => {
    const x = rows > 1 ? 144 + i * 50 : 163 + i * 78;
    const y = 228 - row * 66;
    return `<path d="M${x - 15} ${y}v-35a15 15 0 0 1 30 0v35z" fill="${archColor}"/>`;
  }).join('')).join('')}`;
const nizwa = () => `${arabicSky('arNizwa')}
  <path d="M105 235V157h425v78z" fill="#c18f61"/>${crenel(105, 157, 425, '#c18f61', 19)}
  <rect x="233" y="93" width="168" height="142" rx="8" fill="#e5b582"/>${crenel(240, 96, 153, '#e5b582', 8)}
  <path d="M298 235v-29a17 17 0 0 1 34 0v29z" fill="#805c43"/>${wins(250, 124, 6, 2, 22, 38, 6, 12, '#a47652')}`;
const umayyadMosque = () => `${arabicSky('arDamascus')}
  <rect x="126" y="164" width="388" height="71" fill="#e8cb9b"/>
  ${dome(320, 168, 53, '#ad926f')}${minaret(140, 180, 118, '#debe8c')}${minaret(504, 182, 98, '#debe8c')}
  ${wins(157, 184, 12, 1, 28, 1, 12, 21, '#76694f')}
  <path d="M299 235v-42a21 21 0 0 1 42 0v42z" fill="#786344"/>`;
const datePalm = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
  <path d="M0 0q1-41-7-91" fill="none" stroke="#765035" stroke-width="7"/>
  <path d="M-7-88q-21-32-53-21 25-2 53 24q-41-14-62 7 28-13 62-4q-15-36-8-51 8 15 10 43q18-33 47-29-23 13-38 34 39-21 61-5-28-3-60 12z" fill="#427451"/>
</g>`;
const alAinOasis = () => `${arabicSky('arAlAin')}${hills(222, '#6d9156', 25)}
  <path d="M271 280l26-99h34l45 99z" fill="#64a8a2"/><path d="M262 280l32-99m84 99-44-99" stroke="#ead1a2" stroke-width="7"/>
  ${[[50, 237, 1.12], [139, 218, .92], [229, 204, .74], [420, 211, .78], [502, 224, .97], [584, 242, 1.13]].map(args => datePalm(...args)).join('')}`;

export const SIGHTS_ART = {
  'sight-ar-giza': { draw: giza, label: 'Три пирамиды на пустынном плато Гизы' },
  'sight-ar-petra': { draw: () => nabataeanTomb('arPetra', true), label: 'Сокровищница Петры, высеченная в розовой скале' },
  'sight-ar-hegra': { draw: () => nabataeanTomb('arHegra', false), label: 'Набатейская гробница в скале Хегры' },
  'sight-ar-fez': { draw: () => arabicArcade('arFez', '#517a86', '#2c495b'), label: 'Синие ворота в старом Фесе' },
  'sight-ar-el-jem': { draw: () => arabicArcade('arElJem', '#bd9469', '#664c3d', 2), label: 'Два ряда арок амфитеатра Эль-Джема' },
  'sight-ar-babylon': { draw: () => arabicArcade('arBabylon', '#376b90', '#234458'), label: 'Синяя стена и ворота Вавилона' },
  'sight-ar-baalbek': { draw: () => arabicArcade('arBaalbek', '#dec091', '#84664f'), label: 'Каменная архитектура древнего Баальбека' },
  'sight-ar-nizwa': { draw: nizwa, label: 'Круглая башня крепости Назва' },
  'sight-ar-damascus': { draw: umayyadMosque, label: 'Мечеть Омейядов в Дамаске' },
  'sight-ar-al-ain': { draw: alAinOasis, label: 'Пальмы вдоль оросительного канала в оазисе Эль-Айн' },
  'sight-en-bigben': { draw: bigben, label: 'Биг-Бен и Вестминстерский дворец над Темзой на закате' },
  'sight-en-tower': { draw: towerLondon, label: 'Белая башня Тауэра за крепостной стеной, флаг и вороны' },
  'sight-en-stonehenge': { draw: stonehenge, label: 'Каменный круг Стоунхенджа на рассвете' },
  'sight-en-edinburgh': { draw: edinburgh, label: 'Эдинбургский замок на скале над старым городом' },
  'sight-en-cliffs': { draw: cliffs, label: 'Скалы Мохер над океаном, башенка на краю и тупик' },
  'sight-en-liberty': { draw: liberty, label: 'Статуя Свободы с факелом на пьедестале в гавани' },
  'sight-en-grandcanyon': { draw: grandcanyon, label: 'Слоистые красные стены Гранд-Каньона и река на дне' },
  'sight-en-goldengate': { draw: goldengate, label: 'Красный мост Золотые Ворота в тумане над заливом' },
  'sight-en-niagara': { draw: niagara, label: 'Подкова Ниагарского водопада, брызги, радуга и катер' },
  'sight-en-sydney': { draw: sydney, label: 'Белые «паруса» Сиднейского оперного театра и мост-арка' },
  'sight-de-tor': { draw: tor, label: 'Бранденбургские ворота с квадригой вечером' },
  'sight-de-dom': { draw: dom, label: 'Две башни Кёльнского собора над Рейном и мостом' },
  'sight-de-neuschwanstein': { draw: neuschwanstein, label: 'Белый замок Нойшванштайн с синими башнями среди гор и леса' },
  'sight-de-mauer': { draw: mauer, label: 'Расписанные плиты Берлинской стены у реки Шпрее' },
  'sight-de-frauenkirche': { draw: frauenkirche, label: 'Купол-«колокол» дрезденской Фрауэнкирхе' },
  'sight-de-speicherstadt': { draw: speicherstadt, label: 'Кирпичные склады Шпайхерштадта над каналом ночью' },
  'sight-de-zugspitze': { draw: zugspitze, label: 'Вершина Цугшпитце с золотым крестом и канатной дорогой' },
  'sight-de-schoenbrunn': { draw: schoenbrunn, label: 'Жёлтый дворец Шёнбрунн, парк и Глориетта на холме' },
  'sight-de-stephansdom': { draw: stephansdom, label: 'Собор Святого Стефана: высокая готическая башня и пёстрая черепичная крыша' },
  'sight-de-melk': { draw: melk, label: 'Жёлтое аббатство Мельк с зелёным куполом над Дунаем, виноградники и цветущие абрикосы' },
  'sight-de-hallstatt': { draw: hallstatt, label: 'Домики и острый шпиль Гальштата у горного озера' },
  'sight-de-salzburg': { draw: salzburg, label: 'Крепость Хоэнзальцбург на холме, фуникулёр и купола собора над рекой' },
  'sight-de-innsbruck': { draw: innsbruck, label: 'Золотая крыша на эркере среди пёстрых домов Инсбрука под горами' },
  'sight-de-grossglockner': { draw: grossglockner, label: 'Снежная вершина Гросглоккнера, ледник, серпантин и сурок' },
  'sight-de-graz': { draw: graz, label: 'Часовая башня на горе Шлосберг, красные крыши и синий Кунстхаус у реки' },
  'sight-de-bregenz': { draw: bregenz, label: 'Огромный глаз — декорация сцены на Боденском озере вечером' },
  'sight-de-neusiedlersee': { draw: neusiedlersee, label: 'Парусники на мелком озере, камыши и аист в гнезде на трубе' },
  'sight-de-matterhorn': { draw: matterhorn, label: 'Пирамида Маттерхорна отражается в горном озере' },
  'sight-de-rheinfall': { draw: rheinfall, label: 'Рейнский водопад со скалой посередине и замок на берегу' },
  'sight-el-akropoli': { draw: akropoli, label: 'Парфенон на холме Акрополя, оливы и кипарисы' },
  'sight-el-delfoi': { draw: delfoi, label: 'Круглый храм-толос в Дельфах под склонами Парнаса' },
  'sight-el-meteora': { draw: meteora, label: 'Монастыри на вершинах каменных столбов Метеоры' },
  'sight-el-santorini': { draw: santorini, label: 'Белые домики и синие купола Санторини над кальдерой на закате' },
  'sight-el-knossos': { draw: knossos, label: 'Красные колонны Кносского дворца и священные рога' },
  'sight-el-olympos': { draw: olympos, label: 'Вершины Олимпа в облаках и молния Зевса' },
  'sight-el-athos': { draw: athos, label: 'Монастырь Афона на скале над морем' },
  'sight-el-olympia': { draw: olympia, label: 'Колонны Олимпии, арка стадиона и оливковый венок с огнём' },
  'sight-el-pyrgos': { draw: pyrgos, label: 'Белая башня на набережной Салоник' },
  'sight-el-samaria': { draw: samaria, label: 'Узкие стены ущелья Самарья и тропа вдоль ручья' },
  'sight-krc-elbrus': { draw: elbrus, label: 'Двуглавый снежный Эльбрус над лесом и домиком' },
  'sight-krc-dombay': { draw: dombay, label: 'Острые пики Домбая, ели и канатная дорога' },
  'sight-krc-teberda': { draw: teberda, label: 'Тебердинский заповедник: горы, река, зубр и тур' },
  'sight-krc-arkhyz': { draw: arkhyz, label: 'Купол большого телескопа и древний храм под звёздами Архыза' },
  'sight-krc-chegem': { draw: chegem, label: 'Водопады, бегущие из скал Чегемского ущелья' },
  'sight-krc-kok-kol': { draw: kokkol, label: 'Глубокое синее карстовое озеро среди гор' },
  'sight-krc-bezengi': { draw: bezengi, label: 'Безенгийская стена из снежных пиков и ледник' },
  'sight-krc-dzhylysuu': { draw: dzhylysuu, label: 'Тёплые источники Джилы-Су с паром, каменные «грибы» и водопад' },
  'sight-krc-malkar': { draw: malkar, label: 'Старинные башни и замок в Черекском ущелье' },
  'sight-krc-bal': { draw: balfalls, label: 'Каскад Медовых водопадов, соты и пчела' },
  'sight-tr-ayasofya': { draw: ayasofya, label: 'Огромный купол Айя-Софии и четыре минарета' },
  'sight-tr-topkapi': { draw: topkapi, label: 'Дворец Топкапы с башней над Босфором' },
  'sight-tr-sultanahmet': { draw: sultanahmet, label: 'Каскад куполов и шесть минаретов Голубой мечети ночью' },
  'sight-tr-galata': { draw: galata, label: 'Каменная Галатская башня с конической крышей над крышами города' },
  'sight-tr-kapadokya': { draw: kapadokya, label: 'Воздушные шары над «каменными грибами» Каппадокии' },
  'sight-tr-pamukkale': { draw: pamukkale, label: 'Белые травертиновые террасы Памуккале с голубой водой' },
  'sight-tr-efes': { draw: efes, label: 'Двухъярусный фасад библиотеки Цельса в Эфесе' },
  'sight-tr-nemrut': { draw: nemrut, label: 'Каменные головы на вершине горы Немрут на закате' },
  'sight-tr-sumela': { draw: sumela, label: 'Монастырь Сумела в скале над лесом и туманом' },
  'sight-tr-anitkabir': { draw: anitkabir, label: 'Колоннада мавзолея Аныткабир с флагом' }
};
