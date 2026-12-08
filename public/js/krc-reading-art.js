// Иллюстрации к текстам на карачаево-балкарском (data/krc/texts.js, id krc-r-*): SVG 640×280, в стиле рисунков Лингвы.
// Отдельный модуль; text-art.js подключает KRC_READING_ART в общий список. Всё нарисовано кодом, чужих изображений нет.
const W = 640, H = 280;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const bg = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const sun = (x, y, r, c = '#ffd76a', glow = .35) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity="${glow * .4}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud = (x, y, s = 1, c = '#fff', o = .85) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-22" cy="4" rx="22" ry="11"/><ellipse cx="24" cy="5" rx="24" ry="10"/><ellipse cx="4" cy="-10" rx="20" ry="13"/></g>`;
const stars = (n, seed = 1, maxY = 150) => Array.from({ length: n }, (_, i) => { const x = (i * 131 + seed * 37) % W, y = 8 + (i * 53 + seed * 11) % maxY; return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .5}" fill="#fff" opacity="${.5 + (i % 4) * .12}"/>`; }).join('');
// Горная цепь со снежными шапками
const range = (base, c = '#7d8fa6', snow = '#f4f7fb', peaks = [[60, 90], [170, 130], [290, 100], [420, 150], [540, 110], [640, 80]]) => {
  let d = `M0 ${base}`; for (const [x, h] of peaks) d += `L${x - 40} ${base - h * .45}L${x} ${base - h}`; d += `L${W} ${base}Z`;
  const caps = peaks.map(([x, h]) => `<path d="M${x - 16} ${base - h + 22}L${x} ${base - h}L${x + 14} ${base - h + 20}L${x + 4} ${base - h + 16}L${x - 6} ${base - h + 24}Z" fill="${snow}"/>`).join('');
  return `<path d="${d}" fill="${c}"/>${caps}`;
};
// Двуглавый Эльбрус
const elbrus = (cx, base, s = 1, c = '#8796ad') => `<g transform="translate(${cx} ${base}) scale(${s})"><path d="M-220 0L-120 -90L-70 -150L-40 -138L-10 -160L40 -110L220 0Z" fill="${c}"/><path d="M-96 -112L-70 -150L-40 -138L-10 -160L22 -126L0 -118L-14 -130L-36 -114L-58 -126Z" fill="#fbfdff"/></g>`;
const hills = (y, c, amp = 24) => `<path d="M0 ${y}q80 ${-amp} 160 -6t160 4t160 -8t160 6V${H}H0z" fill="${c}"/>`;
const person = (x, y, s = 1, c = '#3e5a7a', hair = '#3a2a1e', hat = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0l2 -30h14l2 30z" fill="${c}"/><circle cx="0" cy="-38" r="8" fill="#e8c09a"/>${hat ? `<path d="M-9 -42h18v-9q-9 -5 -18 0z" fill="${hat}"/>` : `<path d="M-8 -40q8 -12 16 0q-2 -9 -8 -9t-8 9z" fill="${hair}"/>`}<path d="M-7 -26l-8 14M7 -26l8 14" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`;
const horse = (x, y, s = 1, c = '#2a2320') => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="-46" rx="44" ry="18" fill="${c}"/><path d="M30 -56l26 -34l12 4l-4 14l-22 26z" fill="${c}"/><ellipse cx="64" cy="-86" rx="14" ry="8" transform="rotate(28 64 -86)" fill="${c}"/>
  <path d="M56 -96l4 -10l4 9z" fill="${c}"/><path d="M34 -60q10 -24 24 -34" stroke="#111" stroke-width="7" fill="none"/>
  <path d="M-44 -50q-18 6 -20 34" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${[-30, -16, 22, 34].map(k => `<rect x="${k - 3}" y="-34" width="7" height="34" fill="${c}"/><rect x="${k - 4}" y="-8" width="9" height="8" fill="#f4f1ea"/>`).join('')}</g>`;
const saklya = (x, y, s = 1, wall = '#c9a77c') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-38" width="80" height="38" fill="${wall}"/><path d="M-46 -38h92v-7h-92z" fill="#7a5a3a"/><rect x="-26" y="-28" width="14" height="14" fill="#5a7da0"/><rect x="8" y="-26" width="14" height="26" fill="#6a4a2e"/></g>`;
const tent = (x, y, s = 1, c = '#e0763a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0L0 -50L40 0Z" fill="${c}"/><path d="M0 -50L10 0H-10Z" fill="#7a3a1a"/><path d="M0 -50v-8" stroke="#555" stroke-width="2"/></g>`;
const fire = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-14 0l28 -6M-14 -6l28 6" stroke="#6a4a2e" stroke-width="4" stroke-linecap="round"/><path d="M0 -6q-14 -14 -2 -34q2 12 10 16q4 -8 2 -14q10 12 0 32z" fill="#f08a2a"/><path d="M0 -8q-6 -8 0 -18q4 8 4 18z" fill="#ffd76a"/></g>`;
const pine = (x, y, h, c = '#2f5a3a') => `<path d="M${x} ${y - h}l${h * .28} ${h * .45}h${-h * .12}l${h * .22} ${h * .4}h${-h * .76}l${h * .22} ${-h * .4}h${-h * .12}z" fill="${c}"/><rect x="${x - 3}" y="${y - h * .15}" width="6" height="${h * .15}" fill="#5a3a24"/>`;

// ---------- Аттямы аты: дедушка ведёт вороную лошадь с белыми ногами к горам ----------
const horseDay = () => `${bg('kH', [[0, '#9fd0f0'], [1, '#eef7fb']])}${sun(80, 56, 18)}${cloud(420, 52, .8)}
  ${range(196)}${hills(206, '#8ab860')}<rect x="0" y="228" width="${W}" height="52" fill="#76a84e"/>
  ${saklya(540, 228, .9)}<rect x="470" y="196" width="40" height="32" fill="#d9c46a"/><path d="M466 196q24 -24 48 0z" fill="#c9b25a"/>
  ${horse(300, 250, 1.25)}${person(200, 250, 1.15, '#4a4a52', '', '#2b2b2b')}<path d="M210 222q60 -10 152 -36" stroke="#6a4a2e" stroke-width="2" fill="none"/>
  ${person(150, 252, .8, '#c0392b')}<path d="M138 226l-10 -14" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/><ellipse cx="126" cy="208" rx="10" ry="6" fill="#d9c46a"/>`;

// ---------- Джангурлу кюн: дождь за окном, на столе хычины и чай ----------
const rainy = () => `${bg('kR', [[0, '#f3e4cc'], [1, '#e6cfaa']])}
  <rect x="380" y="34" width="210" height="150" rx="6" fill="#6f8aa6"/><rect x="390" y="44" width="190" height="130" fill="#9db4c9"/>
  ${Array.from({ length: 30 }, (_, i) => { const x = 396 + (i * 37) % 180, y = 50 + (i * 29) % 110; return `<path d="M${x} ${y}l-5 12" stroke="#e8f2fa" stroke-width="2" stroke-linecap="round"/>`; }).join('')}
  <path d="M485 44v130M390 109h190" stroke="#6f8aa6" stroke-width="6"/>
  <rect x="0" y="200" width="${W}" height="80" fill="#b98a5a"/><path d="M60 214h420v10H60z" fill="#8a5a34"/><path d="M80 224v56M460 224v56" stroke="#8a5a34" stroke-width="10"/>
  <ellipse cx="200" cy="208" rx="70" ry="12" fill="#f6f2ea"/>${[0, 1, 2].map(i => `<ellipse cx="${178 + i * 22}" cy="${202 - i * 4}" rx="42" ry="9" fill="#e9b45a" stroke="#c88a3a" stroke-width="2"/>`).join('')}
  <path d="M330 186h30v22q-15 8 -30 0z" fill="#fff"/><path d="M360 192q12 2 0 12" stroke="#fff" stroke-width="4" fill="none"/><path d="M340 180q-4 -8 2 -14M350 180q-4 -8 2 -14" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
  ${person(120, 200, 1.2, '#7a3a5a', '', '#f0f0f0')}${person(280, 200, .85, '#3a78c0')}${person(420, 200, .8, '#e08a2a')}`;

// ---------- Таулу кёлге: палатка и костёр у горного озера, звёздное небо ----------
const hike = () => `${bg('kK', [[0, '#141a3a'], [.6, '#2f3f6e'], [1, '#4a5a7a']])}${stars(50, 4, 120)}
  ${range(170, '#3a4664', '#c9d3e6')}
  <path d="M0 170H${W}v40H0z" fill="#2a5a7a"/>${range(170, '#2f3a58', '#8a9ab8').replace(/d="M0 170/, 'transform="translate(0 340) scale(1 -1)" opacity=".35" d="M0 170')}
  ${hills(212, '#2e4a32', 10)}<rect x="0" y="236" width="${W}" height="44" fill="#263e2a"/>
  ${pine(60, 240, 70, '#1f3a26')}${pine(100, 236, 50, '#1f3a26')}${pine(590, 240, 80, '#1f3a26')}
  ${tent(400, 244, 1.2)}${fire(270, 250)}<circle cx="270" cy="236" r="40" fill="#f08a2a" opacity=".12"/>
  ${person(220, 252, .9, '#3a78c0')}${person(320, 252, 1, '#5a6a3a')}${person(345, 254, .75, '#c0392b')}`;

// ---------- Джылы-Суу: тёплый источник у подножия Эльбруса и водопад со скалы ----------
const jylysuu = () => `${bg('kJ', [[0, '#8cc4ea'], [1, '#eaf5fb']])}${cloud(110, 50, .9)}
  ${elbrus(250, 186, 1.05)}${hills(196, '#9ab86a', 14)}<rect x="0" y="214" width="${W}" height="66" fill="#86a85a"/>
  <path d="M520 280V90q30 -14 60 0l60 20V280z" fill="#8a7a6a"/><path d="M540 100q6 90 -4 180h24q-10 -90 -6 -182z" fill="#e3f3fb"/><path d="M546 110v160M552 120v150" stroke="#b8dcef" stroke-width="2"/>
  <ellipse cx="548" cy="268" rx="40" ry="8" fill="#e3f3fb" opacity=".8"/>
  <ellipse cx="300" cy="246" rx="110" ry="20" fill="#c97a3a"/><ellipse cx="300" cy="244" rx="96" ry="14" fill="#7ab8c8"/>
  ${[260, 300, 340].map((x, i) => `<path d="M${x} ${236 - i}q-8 -14 0 -26q8 -12 0 -24" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>`).join('')}
  ${[0, 1, 2, 3].map(i => `<circle cx="${130 + i * 40}" cy="${234 + (i % 2) * 8}" r="${8 + i % 3 * 3}" fill="#9a9488"/>`).join('')}
  ${tent(80, 236, .8, '#3a8ac0')}<g transform="translate(300 248)"><circle cx="-20" cy="-12" r="7" fill="#e8c09a"/><circle cx="18" cy="-12" r="7" fill="#e8c09a"/></g>`;

// ---------- Чирик кёл: бирюзовое озеро в лесистом ущелье ----------
const blueLake = () => `${bg('kB', [[0, '#a6d4f0'], [1, '#f2f8ec']])}${cloud(500, 40, .8)}
  <path d="M0 40L120 0H0z" fill="#7f9aa8"/><path d="M0 0h160L60 210H0z" fill="#5d7f5a"/><path d="M${W} 0H470L580 210H${W}z" fill="#5d7f5a"/>
  ${[20, 60, 100, 540, 580, 610].map((x, i) => pine(x, 140 + (i % 3) * 30, 50 + (i % 2) * 20, '#2f5a3a')).join('')}
  <ellipse cx="320" cy="208" rx="250" ry="58" fill="#1c8fb0"/><ellipse cx="320" cy="204" rx="190" ry="40" fill="#2fb6c8"/><ellipse cx="320" cy="200" rx="110" ry="20" fill="#5fd6d8" opacity=".8"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${200 + i * 45} ${196 + (i % 3) * 10}h${20 + i % 2 * 10}" stroke="#bff0f2" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}
  <path d="M0 250q160 -20 320 -10t320 0V${H}H0z" fill="#6a8a4a"/>
  ${[0, 1, 2].map(i => `<path d="M${430 + i * 12} ${200 - i * 6}q-6 -10 0 -18q6 -8 0 -16" stroke="#cfe7c0" stroke-width="2" fill="none" opacity=".55"/>`).join('')}
  ${person(130, 262, .8, '#c0392b')}${person(156, 262, .8, '#3a78c0')}`;

// ---------- Ахия Соттаев: связка альпинистов на снежном склоне двуглавого Эльбруса ----------
const sottaev = () => `${bg('kS', [[0, '#3f7cc0'], [.7, '#b8dcf2'], [1, '#eef6fb']])}${sun(560, 50, 16, '#fff3c0', .5)}
  ${elbrus(320, 300, 2.1, '#9aa8bc')}<path d="M0 280q200 -90 380 -130q140 -20 260 0V${H}z" fill="#f4f8fc"/>
  <path d="M110 262q80 -40 160 -66q60 -18 110 -26" stroke="#c8d6e6" stroke-width="3" stroke-dasharray="6 8" fill="none"/>
  ${[[170, 238, '#5a4a3a', '#2b2b2b'], [230, 216, '#c0392b', ''], [290, 198, '#3a5a8a', ''], [350, 184, '#4a6a3a', '']].map(([x, y, c, hat]) => person(x, y, .9, c, '#3a2a1e', hat || '#e0e0e0') + `<path d="M${x + 10} ${y - 20}l8 22" stroke="#6a4a2e" stroke-width="2.5"/>`).join('')}
  <path d="M170 220q30 -10 60 -22q30 -10 60 -18q30 -8 60 -14" stroke="#d8a03a" stroke-width="1.6" fill="none"/>`;

// ---------- Ныгъыш: старики на камнях посреди аула, вечернее солнце ----------
const nygysh = () => `${bg('kN', [[0, '#f2b880'], [.6, '#f8dcb0'], [1, '#f2e6cc']])}${sun(520, 120, 26, '#ffe09a', .5)}
  ${range(176, '#9a7a8a', '#f6e6e0')}${hills(190, '#a8a868', 12)}<rect x="0" y="210" width="${W}" height="70" fill="#b8a878"/>
  ${saklya(90, 214, .9, '#c4a07a')}${saklya(560, 212, .8, '#c9a77c')}<path d="M40 170h60v-30l-30 -26l-30 26z" fill="#a8906a"/>
  ${[[200, 252, 70], [300, 258, 60], [400, 252, 76]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="12" fill="#8a8478"/><ellipse cx="${x}" cy="${y - 5}" rx="${w / 2 - 4}" ry="8" fill="#a8a294"/>`).join('')}
  ${person(186, 244, 1, '#4a4a52', '', '#e8e8e8')}${person(214, 244, 1, '#3a3a40', '', '#2b2b2b')}${person(392, 244, 1, '#5a4a3a', '', '#e8e8e8')}${person(418, 244, 1, '#3e4a5a', '', '#7a5a3a')}
  ${person(300, 262, .85, '#3a78c0')}<path d="M196 224l-6 26" stroke="#6a4a2e" stroke-width="2.5"/>`;

// ---------- Къулийланы Къайсын: книга стихов, перо и Чегемское ущелье ----------
const kuliev = () => `${bg('kQ', [[0, '#9cc6e4'], [1, '#e8f2f6']])}${cloud(120, 46, .8)}
  <path d="M0 60L160 220H0z" fill="#7a8a7a"/><path d="M${W} 60L480 220H${W}z" fill="#6e806e"/>${range(150, '#8a9ab0')}
  <path d="M300 150q-10 40 10 70" stroke="#e3f3fb" stroke-width="8" fill="none"/>
  <rect x="0" y="220" width="${W}" height="60" fill="#7a9a5a"/>
  <g transform="translate(320 250)"><path d="M-150 0q75 -26 150 -8q75 -18 150 8v-90q-75 -26 -150 -8q-75 -18 -150 8z" fill="#fbf6ea" stroke="#c9b89a" stroke-width="3"/><path d="M0 -8v-90" stroke="#c9b89a" stroke-width="3"/>
  ${[0, 1, 2, 3, 4].map(i => `<path d="M-130 ${-74 + i * 14}q55 -10 110 -2M20 ${-76 + i * 14}q55 -8 110 2" stroke="#8a7a6a" stroke-width="2" fill="none" opacity=".6"/>`).join('')}</g>
  <path d="M470 96l-50 120" stroke="#3a3a3a" stroke-width="3"/><path d="M470 96q30 -30 44 -60q-30 16 -60 62z" fill="#f4f4f4" stroke="#bbb"/>`;

// ---------- Джазманы тарыхы: три таблички — арабская вязь, латиница, кириллица ----------
const script = () => `${bg('kW', [[0, '#f4ecdc'], [1, '#e6d6b8']])}
  ${[[110, '#e8d8b0', 'arab'], [320, '#d8e6f0', 'lat'], [530, '#f0dcd8', 'cyr']].map(([x, c, k]) => `<g transform="translate(${x} 140)"><rect x="-88" y="-90" width="176" height="180" rx="10" fill="${c}" stroke="#8a7a5a" stroke-width="3"/>${
    k === 'arab' ? [0, 1, 2, 3].map(i => `<path d="M60 ${-50 + i * 34}q-20 -14 -40 0t-40 0t-40 0" stroke="#5a3a1a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${10 - i * 8}" cy="${-64 + i * 34}" r="3" fill="#5a3a1a"/>`).join('')
    : `<text x="0" y="-26" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#3a3a5a">${k === 'lat' ? 'Aa Bb' : 'Къол'}</text><text x="0" y="22" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#3a3a5a">${k === 'lat' ? 'Qq Ğğ' : 'Джол'}</text><text x="0" y="66" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#6a6a7a">${k === 'lat' ? '1926' : '1937'}</text>`
  }</g>`).join('')}
  <path d="M206 140h20l-8 -8M206 140h20l-8 8M416 140h20l-8 -8M416 140h20l-8 8" stroke="#8a6a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`;

export const KRC_READING_ART = {
  'krc-r-horse': { draw: horseDay, label: 'Дедушка ведёт под уздцы вороную лошадь с белыми ногами, рядом внук с охапкой сена, вдали горы' },
  'krc-r-rainy': { draw: rainy, label: 'За окном идёт дождь, бабушка и дети за столом с хычинами и горячим чаем' },
  'krc-r-hike': { draw: hike, label: 'Палатка и костёр на берегу горного озера под звёздным небом' },
  'krc-r-jylysuu': { draw: jylysuu, label: 'Тёплый источник с паром у подножия двуглавого Эльбруса, рядом водопад со скалы' },
  'krc-r-blue-lake': { draw: blueLake, label: 'Бирюзовое озеро в лесистом ущелье, над водой лёгкий пар' },
  'krc-r-sottaev': { draw: sottaev, label: 'Связка альпинистов поднимается по снежному склону к вершинам Эльбруса' },
  'krc-r-nygysh': { draw: nygysh, label: 'Старики в папахах сидят на больших камнях посреди аула, рядом мальчик слушает' },
  'krc-r-kuliev': { draw: kuliev, label: 'Раскрытая книга стихов и перо на фоне Чегемского ущелья' },
  'krc-r-script': { draw: script, label: 'Три таблички: арабская вязь, латинские буквы 1926 года и кириллица 1937 года' }
};
