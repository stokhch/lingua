// Наряды рисуются поверх Кирпи в его координатах 0–180.
const snowflake = (x, y, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="#e8f7ff" stroke-width="1.15">
    ${[0, 60, 120].map(angle => `<path transform="rotate(${angle})" d="M0-10V10M-2.4-7L0-4.6L2.4-7M-2.4 7L0 4.6L2.4 7"/>`).join('')}
  </g>`;

// Пушистая опушка вдоль линии: круглые точки пунктира дают мягкий волнистый край.
const fluff = (d, width, [edge, fur, shade] = ['#8a5a62', '#fff3e4', '#e2c9bd']) => `<g fill="none">
    <path d="${d}" stroke="${edge}" stroke-width="${width + 1.8}" stroke-dasharray=".1 3.6"/>
    <path d="${d}" stroke="${fur}" stroke-width="${width}" stroke-dasharray=".1 3.6"/>
    <path d="${d}" stroke="${fur}" stroke-width="${width - 2}"/>
    <path d="${d}" stroke="${shade}" stroke-width="${width * .7}" stroke-dasharray=".5 3.1 .3 4.3" stroke-linecap="butt" opacity=".75"/>
  </g>`;
const SNOW_FUR = ['#7f95bd', '#f7faff', '#bccce6'];
// Нитка жемчуга вдоль линии
const pearls = d => `<g fill="none"><path d="${d}" stroke="#6f86b4" stroke-width="4.4" stroke-dasharray=".1 4.7"/><path d="${d}" stroke="#f4f7ff" stroke-width="3.2" stroke-dasharray=".1 4.7"/></g>`;
// Левая коса Снегурочки: пряди ложатся наискосок то вправо, то влево; правая — её отражение
const braid = `<g transform="translate(-1.5 0)" stroke="#a8692a" stroke-width="1.1">
    <path d="M51.5 113C46 120 45 128 49 135Q52 131 54 136Q61 128 60.5 113Z" fill="url(#winter-paint-braid)"/>
    <path d="M53.5 117Q50.5 124 51 130M57.5 117Q58 124 55.5 130" fill="none" stroke-width=".8" opacity=".7"/>
    ${[[57, 73], [56.5, 79.5], [56, 86], [55.8, 92.5], [56, 99], [56.5, 105.5]].map(([x, y], i) => {
      const side = i % 2 ? 1 : -1;
      return `<g transform="translate(${x + side * 1.4} ${y}) rotate(${side * -38 - 12})"><ellipse rx="8" ry="4.7" fill="url(#winter-paint-braid)"/><path d="M-5.5-.8Q0-2.6 5.5-.8M-5 1.5Q0 .4 5 1.5" fill="none" stroke-width=".7" opacity=".65"/></g>`;
    }).join('')}
    <rect x="50" y="108.5" width="12" height="6" rx="2" fill="#3f8fe8" stroke="#1c4796" stroke-width="1.2"/>
    <path d="M52 110.5H60" stroke="#b5dcff" stroke-width="1"/>
  </g>`;

export const NEW_YEAR_GIFTS = [
  {
    id: 'santa-hat', name: 'Шапка Деда Мороза', slot: 'head', wearOffsetY: 6, price: 50, newYear: true, box: '43 6 115 69',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-velvet" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#ee4a63"/><stop offset=".52" stop-color="#c61a39"/><stop offset="1" stop-color="#7c0a24"/></linearGradient>
        <linearGradient id="winter-paint-frost" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#fffdf9"/><stop offset=".52" stop-color="#fff1de"/><stop offset="1" stop-color="#dfc6cb"/></linearGradient>
      </defs>
      <path d="M49 61C53 45 63 18 85 12C111 4 141 17 148 34L142 41C131 34 119 27 109 33C118 38 124 48 129 62Z" fill="url(#winter-paint-velvet)" stroke="#781739" stroke-width="2.4"/>
      <path d="M55 56C60 39 69 21 86 16C97 12 111 14 120 18C97 15 79 31 73 53Z" fill="#ff646f"/>
      <path d="M110 33C116 35 123 49 126 58L107 56C108 47 105 40 99 35C102 33 106 32 110 33Z" fill="#a41845"/>
      <path d="M47 61C47 56 50 54 56 54C79 50 106 49 126 54C132 55 134 59 132 64L130 68C129 71 126 72 122 71C102 66 77 66 55 72C51 73 48 71 47 68Z" fill="url(#winter-paint-frost)" stroke="#781739" stroke-width="2.1"/>
      <path d="M54 66C78 60 105 60 125 65" fill="none" stroke="#efc3b0" stroke-width="2.3"/>
      <circle cx="147" cy="39" r="8" fill="url(#winter-paint-frost)" stroke="#781739" stroke-width="2.1"/>
      <path d="M145 35L143 38" stroke="#fffdf5" stroke-width="2.5"/>
    </g>`,
  },
  {
    id: 'santa-coat', name: 'Пиджак Санты', slot: 'body', price: 60, newYear: true, box: '16 100 148 72',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-coat-velvet" x1="0%" y1="0%" x2="40%" y2="100%"><stop offset="0" stop-color="#e0304c"/><stop offset=".5" stop-color="#c01432"/><stop offset="1" stop-color="#7c0a24"/></linearGradient>
        <linearGradient id="winter-paint-coat-lapel" x1="0%" y1="0%" x2="20%" y2="100%"><stop offset="0" stop-color="#a80f2c"/><stop offset="1" stop-color="#cf1f3e"/></linearGradient>
        <linearGradient id="winter-paint-coat-gold" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#fff2a1"/><stop offset=".52" stop-color="#f8bf3a"/><stop offset="1" stop-color="#b06a1c"/></linearGradient>
        <radialGradient id="winter-paint-coat-paw" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8a5130"/><stop offset="1" stop-color="#4e2a18"/></radialGradient>
      </defs>
      <path d="M62 123C53 127 46 138 41 152Q90 170 139 152C134 138 128 124 118 123Q90 136 62 123Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M61 134Q58 142 57 151M119 134Q122 142 123 151M75 148L73 157M105 148L107 157" fill="none" stroke="#7c0a24" stroke-width="1.8" opacity=".7"/>
      <path d="M56 120C43 121 31 126 23 139Q34 150 52 148C54 140 58 133 65 128Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M124 120C137 121 149 126 157 139Q146 150 128 148C126 140 122 133 115 128Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M33 132Q41 124 51 121M147 132Q139 124 129 121" fill="none" stroke="#ff7086" stroke-width="2.2" opacity=".55"/>
      ${fluff('M90 134V158', 7.5)}
      ${fluff('M41 152Q64 161 90 161T139 152', 7.5)}
      <path d="M50 137.5Q90 147 130 137.5V146Q90 155.5 50 146Z" fill="#33211f" stroke="#1d1113" stroke-width="1.4"/>
      <path d="M53 139.8Q90 148.5 127 139.8" fill="none" stroke="#7a5a50" stroke-width=".9"/>
      <rect x="81" y="140.5" width="18" height="13.5" rx="2" fill="url(#winter-paint-coat-gold)" stroke="#8a4f14" stroke-width="1.4"/>
      <rect x="85" y="144" width="10" height="6.5" rx="1" fill="#33211f" stroke="#8a4f14" stroke-width=".8"/>
      <path d="M50 118L34 127L55 126L62 140L83 130ZM130 118L146 127L125 126L118 140L97 130Z" fill="url(#winter-paint-coat-lapel)" stroke="#5e0a1e" stroke-width="1.8"/>
      <path d="M41 125.2L57.2 124L63.8 137L79 128.5M139 125.2L122.8 124L116.2 137L101 128.5" fill="none" stroke="#f0828c" stroke-width="1" stroke-dasharray="1.6 2"/>
      ${fluff('M23.5 139Q33 147 49 147.5', 7)}
      ${fluff('M156.5 139Q147 147 131 147.5', 7)}
      <g fill="url(#winter-paint-coat-paw)" stroke="#3a1f12" stroke-width="1.3">
        <circle cx="51" cy="143" r="8"/><circle cx="129" cy="143" r="8"/>
        <ellipse cx="68" cy="161.5" rx="11.5" ry="7.5"/><ellipse cx="112" cy="161.5" rx="11.5" ry="7.5"/>
      </g>
      ${fluff('M51 118Q68 129 90 130.5Q112 129 129 118', 10)}
    </g>`,
  },
  {
    id: 'snow-maiden', name: 'Костюм Снегурочки', slot: 'body', covers: ['head'], price: 60, newYear: true, box: '8 6 164 166',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-ice" x1="0%" y1="0%" x2="60%" y2="100%"><stop offset="0" stop-color="#3f86ea"/><stop offset=".5" stop-color="#1f55c0"/><stop offset="1" stop-color="#143585"/></linearGradient>
        <linearGradient id="winter-paint-brocade" x1="10%" y1="0%" x2="50%" y2="100%"><stop offset="0" stop-color="#2f6fdc"/><stop offset=".5" stop-color="#1746ae"/><stop offset="1" stop-color="#0e2a78"/></linearGradient>
        <linearGradient id="winter-paint-braid" x1="0%" y1="0%" x2="100%" y2="60%"><stop offset="0" stop-color="#ffe6a0"/><stop offset=".5" stop-color="#f2c25c"/><stop offset="1" stop-color="#c98a35"/></linearGradient>
        <radialGradient id="winter-paint-paw" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8a5130"/><stop offset="1" stop-color="#4e2a18"/></radialGradient>
      </defs>
      <path d="M58 116C43 121 27 133 20 147Q50 163 90 164Q130 163 160 147C153 133 137 121 122 116Q90 136 58 116Z" fill="url(#winter-paint-brocade)" stroke="#0c2362" stroke-width="2"/>
      <path d="M46 124Q35 134 30 147M53 126Q45 137 42 150M134 124Q145 134 150 147M127 126Q135 137 138 150" fill="none" stroke="#0c2362" stroke-width="1.7" opacity=".45"/>
      <path d="M41 125Q31 133 26 143M139 125Q149 133 154 143" fill="none" stroke="#7db4ff" stroke-width="1.8" opacity=".55"/>
      ${snowflake(67, 141, 1)}${snowflake(113, 141, 1)}${snowflake(46, 144, .55)}${snowflake(134, 144, .55)}
      <g fill="#f4f7ff"><circle cx="67" cy="141" r="1.7"/><circle cx="113" cy="141" r="1.7"/><circle cx="34" cy="143" r="1.5"/><circle cx="146" cy="143" r="1.5"/><circle cx="55" cy="133" r="1"/><circle cx="125" cy="133" r="1"/></g>
      ${fluff('M90 133V160', 11, SNOW_FUR)}
      <path d="M90 137V163" fill="none" stroke="#7f95bd" stroke-width="1.1"/>
      ${fluff('M20 147.5Q52 162 90 163T160 147.5', 8.5, SNOW_FUR)}
      <g fill="url(#winter-paint-paw)" stroke="#3a1f12" stroke-width="1.3">
        <ellipse cx="68" cy="161" rx="11.5" ry="8"/><ellipse cx="112" cy="161" rx="11.5" ry="8"/>
      </g>
      ${fluff('M54 115Q68 127 90 130.5Q112 127 126 115', 10, SNOW_FUR)}
      ${braid}<g transform="matrix(-1 0 0 1 180 0)">${braid}</g>
      <path d="M40 79C46 55 64 27 90 13C116 27 134 55 140 79Q138 85 132 82Q90 57 48 82Q42 85 40 79Z" fill="url(#winter-paint-ice)" stroke="#0c2362" stroke-width="2.2"/>
      <path d="M52 71C59 53 72 35 90 24C108 35 121 53 128 71Q90 50 52 71Z" fill="url(#winter-paint-brocade)" stroke="#8fc0ff" stroke-width="1"/>
      ${pearls('M44.5 77C51 56 66 31 90 17.5C114 31 129 56 135.5 77')}
      ${pearls('M50 77Q90 54 130 77')}
      <path d="M61 62Q66 51 73 54Q77 57 72 59M119 62Q114 51 107 54Q103 57 108 59M70 47Q75 40 79 44M110 47Q105 40 101 44M79 58Q84 53 90 56Q96 53 101 58" fill="none" stroke="#dcebff" stroke-width="1.5"/>
      ${snowflake(90, 40, 1.15)}
      <circle cx="90" cy="40" r="1.9" fill="#f4f7ff"/>
      <circle cx="90" cy="13" r="3.6" fill="#f4f7ff" stroke="#6f86b4" stroke-width="1.1"/><circle cx="89" cy="12" r="1.1" fill="#fff"/>
    </g>`,
  },
  {
    id: 'holiday-elf', name: 'Костюм эльфа', slot: 'body', covers: ['head', 'neck'], price: 70, newYear: true, box: '10 8 160 164',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-pine" x1="0%" y1="0%" x2="50%" y2="100%"><stop offset="0" stop-color="#1f9a5c"/><stop offset=".5" stop-color="#0d6b3f"/><stop offset="1" stop-color="#063d28"/></linearGradient>
        <linearGradient id="winter-paint-ribbon" x1="0%" y1="0%" x2="30%" y2="100%"><stop offset="0" stop-color="#e2385a"/><stop offset=".55" stop-color="#c21c3f"/><stop offset="1" stop-color="#8a0f2c"/></linearGradient>
        <linearGradient id="winter-paint-gold" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#fff2a1"/><stop offset=".52" stop-color="#f8bf3a"/><stop offset="1" stop-color="#b06a1c"/></linearGradient>
        <radialGradient id="winter-paint-paw" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8a5130"/><stop offset="1" stop-color="#4e2a18"/></radialGradient>
      </defs>
      <path d="M62 123C53 127 46 136 39 148Q56 158 76 164L90 152L104 164Q124 158 141 148C134 136 128 124 118 123Q90 136 62 123Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M60 134Q57 142 56 149M120 134Q123 142 124 149" fill="none" stroke="#053322" stroke-width="1.8" opacity=".6"/>
      <path d="M42 147.5Q58 156 75.5 161.5L90 149.5L104.5 161.5Q122 156 138 147.5" fill="none" stroke="#f0be45" stroke-width="2"/>
      <path d="M56 120C43 121 31 126 22 140Q35 150 52 148C54 140 58 133 65 128Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M124 120C137 121 149 126 158 140Q145 150 128 148C126 140 122 133 115 128Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M25 139.5Q37 147 51 145.5M155 139.5Q143 147 129 145.5" fill="none" stroke="#f0be45" stroke-width="2"/>
      <path d="M50 137.5Q90 147 130 137.5V146Q90 155.5 50 146Z" fill="#33211f" stroke="#1d1113" stroke-width="1.4"/>
      <path d="M53 139.8Q90 148.5 127 139.8" fill="none" stroke="#7a5a50" stroke-width=".9"/>
      <rect x="81" y="140.5" width="18" height="13.5" rx="2" fill="url(#winter-paint-gold)" stroke="#8a4f14" stroke-width="1.4"/>
      <rect x="85" y="144" width="10" height="6.5" rx="1" fill="#33211f" stroke="#8a4f14" stroke-width=".8"/>
      <path d="M50 113Q68 124.5 90 126Q112 124.5 130 113L149 125L126 124.5L119 141.5L98 131.5L90 141L82 131.5L61 141.5L54 124.5L31 125Z" fill="url(#winter-paint-ribbon)" stroke="#6d0b22" stroke-width="1.8"/>
      <path d="M35 123.2L55.5 122.7L62.3 138.7L82.5 129.2L90 138L97.5 129.2L117.7 138.7L124.5 122.7L145 123.2" fill="none" stroke="#f0be45" stroke-width="1.3"/>
      <g fill="url(#winter-paint-paw)" stroke="#3a1f12" stroke-width="1.3">
        <circle cx="51" cy="143" r="8"/><circle cx="129" cy="143" r="8"/>
        <ellipse cx="68" cy="161.5" rx="11.5" ry="7.5"/><ellipse cx="112" cy="161.5" rx="11.5" ry="7.5"/>
      </g>
      <path d="M50 66C62 48 70 22 94 13C116 5 140 13 149 33L142 37C134 28 121 26 112 35C113 45 122 54 130 66Q90 50 50 66Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2.2"/>
      <path d="M61 56C70 42 78 24 97 18C107 15 118 16 126 19C108 20 96 33 88 52Q74 52 61 56Z" fill="#3dbb7a" opacity=".6"/>
      <path d="M112 35C104 37 101 44 101 53Q117 55 129 63C122 54 113 45 112 35Z" fill="#063d28" opacity=".55"/>
      <path d="M43 74Q43 66 49 63Q90 45 131 63Q137 66 137 74L135.5 80Q133.5 84 129 82Q90 66 51 82Q46.5 84 44.5 80Z" fill="url(#winter-paint-ribbon)" stroke="#6d0b22" stroke-width="2"/>
      <path d="M49 69Q90 51 131 69" fill="none" stroke="#ff8096" stroke-width="2" opacity=".6"/>
      <circle cx="148" cy="40" r="8" fill="url(#winter-paint-gold)" stroke="#8a4f14" stroke-width="1.5"/>
      <path d="M140.5 40Q148 44.5 155.5 40M148 43V46.5" fill="none" stroke="#8a4f14" stroke-width="1.5"/>
      <path d="M143.5 36Q145 34 147 34" fill="none" stroke="#fffbe0" stroke-width="1.6"/>
    </g>`,
  },
  {
    id: 'holiday-tree', name: 'Костюм ёлочки', slot: 'body', covers: ['head', 'neck'], price: 100, newYear: true, box: '17 3 146 166',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-fir" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#63d6a1"/><stop offset=".52" stop-color="#168f70"/><stop offset="1" stop-color="#0b4d45"/></linearGradient>
        <linearGradient id="winter-paint-gold" x1="0%" y1="0%" x2="95%" y2="100%"><stop offset="0" stop-color="#fff6af"/><stop offset=".52" stop-color="#ffd873"/><stop offset="1" stop-color="#c78637"/></linearGradient>
      </defs>
      <path fill-rule="evenodd" d="M89 25C75 46 61 55 46 65Q59 70 67 67C56 83 38 100 30 104Q41 110 52 106C47 122 32 139 20 148Q39 157 55 152Q72 168 90 161Q108 168 125 152Q141 157 160 148C148 139 133 122 128 106Q139 110 150 104C142 100 124 83 113 67Q121 70 134 65C119 55 105 46 91 25Z
        M90 72C70 72 55 81 55 96C55 116 70 127 90 127C110 127 125 116 125 96C125 81 110 72 90 72Z" fill="url(#winter-paint-fir)" stroke="#10463b" stroke-width="2.4"/>
      <path d="M48 65C64 55 78 45 90 29C102 45 116 55 132 65C124 65 116 63 110 66C98 61 82 61 70 66C64 63 56 65 48 65Z" fill="#49bd80"/>
      <path d="M49 111C46 126 33 140 24 148Q39 153 55 149Q74 166 90 158Q106 166 125 149Q141 153 156 148C147 140 134 126 131 111C124 124 109 131 90 131C71 131 56 124 49 111Z" fill="url(#winter-paint-fir)"/>
      <path d="M48 64Q66 58 79 53Q94 47 112 52M33 140Q56 129 75 139T112 141Q130 138 145 144" fill="none" stroke="#ffd173" stroke-width="1.9"/>
      <path d="M90 7L93 15L102 16L95 22L97 30L90 26L83 30L85 22L78 16L87 15Z" fill="url(#winter-paint-gold)" stroke="#a26929" stroke-width="1.6"/>
      <circle cx="72" cy="52" r="3" fill="#ff6478"/><circle cx="106" cy="52" r="2.8" fill="#fff1aa"/>
      <circle cx="47" cy="136" r="3.1" fill="#ff6478"/><circle cx="80" cy="140" r="3.2" fill="#93e9ea"/>
      <circle cx="111" cy="143" r="3.4" fill="#ffd879"/><circle cx="136" cy="142" r="2.8" fill="#ff6478"/>
    </g>`,
  },
];

export const BOOKWORM_OUTFIT = {
  id: 'kirpi-bookworm', name: 'Кирпи-книголюб', slot: 'body', covers: ['face'], shopOnly: true, rarity: 'epic', box: '20 53 140 140',
  svg: `<g stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="winter-paint-book-wool" x1="0%" y1="0%" x2="40%" y2="100%"><stop offset="0" stop-color="#7a74c4"/><stop offset=".5" stop-color="#5a5597"/><stop offset="1" stop-color="#403d78"/></linearGradient>
      <linearGradient id="winter-paint-book-linen" x1="0%" y1="0%" x2="30%" y2="100%"><stop offset="0" stop-color="#fff6dd"/><stop offset="1" stop-color="#e6d0a0"/></linearGradient>
      <linearGradient id="winter-paint-book-leather" x1="0%" y1="0%" x2="40%" y2="100%"><stop offset="0" stop-color="#e6b17a"/><stop offset="1" stop-color="#b3743f"/></linearGradient>
      <radialGradient id="winter-paint-book-paw" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8a5130"/><stop offset="1" stop-color="#4e2a18"/></radialGradient>
    </defs>
    <path d="M62 123C53 127 48 138 46 151Q47 155 51 156Q90 168 129 156Q133 155 134 151C132 138 128 124 118 123Q90 136 62 123Z" fill="url(#winter-paint-book-wool)" stroke="#343365" stroke-width="2"/>
    <path d="M49 151Q90 163.5 131 151" fill="none" stroke="#a79ad6" stroke-width="1.6" opacity=".8"/>
    <path d="M66 124L90 150L114 124Z" fill="url(#winter-paint-book-linen)" stroke="#343365" stroke-width="1.8"/>
    <path d="M90 150V165" stroke="#343365" stroke-width="1.8"/>
    <g fill="#f1dfb8" stroke="#343365" stroke-width="1"><circle cx="95" cy="153.5" r="1.9"/><circle cx="95" cy="160" r="1.9"/></g>
    <path d="M56 120C43 121 31 126 23 139Q34 150 52 148C54 140 58 133 65 128Z" fill="url(#winter-paint-book-wool)" stroke="#343365" stroke-width="2"/>
    <path d="M124 120C137 121 149 126 157 139Q146 150 128 148C126 140 122 133 115 128Z" fill="url(#winter-paint-book-wool)" stroke="#343365" stroke-width="2"/>
    <path d="M33 132Q41 124 51 121M147 132Q139 124 129 121" fill="none" stroke="#b9b2ea" stroke-width="2.2" opacity=".6"/>
    <path d="M24 139Q35 148 51.5 147M156 139Q145 148 128.5 147" fill="none" stroke="#343365" stroke-width="6.5"/>
    <path d="M24 139Q35 148 51.5 147M156 139Q145 148 128.5 147" fill="none" stroke="#8d86cf" stroke-width="4"/>
    <path d="M119 125L73 150" stroke="#74462e" stroke-width="6"/>
    <path d="M119 125L73 150" stroke="#c98c55" stroke-width="3.6"/>
    <rect x="59" y="143" width="23" height="16" rx="3" fill="url(#winter-paint-book-leather)" stroke="#74462e" stroke-width="1.8"/>
    <path d="M59.5 146V148Q70.5 156 81.5 148V146" fill="none" stroke="#74462e" stroke-width="1.5"/>
    <rect x="68" y="149.5" width="5" height="5" rx="1" fill="#ffd879" stroke="#74462e" stroke-width="1.1"/>
    <g fill="url(#winter-paint-book-paw)" stroke="#3a1f12" stroke-width="1.3">
      <circle cx="51" cy="143" r="8"/><circle cx="129" cy="143" r="8"/>
      <ellipse cx="68" cy="163" rx="11.5" ry="7"/><ellipse cx="112" cy="163" rx="11.5" ry="7"/>
    </g>
    <path d="M51.5 114Q48 121 53 128L73 142L90 131.5L107 142L127 128Q132 121 128.5 114Q113 124.5 90 124.5Q67 124.5 51.5 114Z" fill="url(#winter-paint-book-linen)" stroke="#343365" stroke-width="1.8"/>
    <path d="M90 125V131" stroke="#343365" stroke-width="1.6"/>
    <g fill="#c6f4f3" fill-opacity=".26" stroke="#205962" stroke-width="2.8">
      <circle cx="76.6" cy="87" r="11"/><circle cx="103.4" cy="87" r="11"/>
    </g>
    <path d="M87.4 85.5Q90 82.5 92.6 85.5M65.8 85L55 82M114.2 85L125 82" fill="none" stroke="#205962" stroke-width="2.8"/>
    <path d="M70 83.5L74 79.5M97 83.5L101 79.5" stroke="#e9fffa" stroke-width="1.7"/>
  </g>`,
};
