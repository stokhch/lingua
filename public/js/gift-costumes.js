// Наряды рисуются поверх Кирпи в его координатах 0–180.
const snowflake = (x, y, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="#e8f7ff" stroke-width="1.15">
    ${[0, 60, 120].map(angle => `<path transform="rotate(${angle})" d="M0-10V10M-2.4-7L0-4.6L2.4-7M-2.4 7L0 4.6L2.4 7"/>`).join('')}
  </g>`;

// Пушистая опушка вдоль линии: круглые точки пунктира дают мягкий волнистый край.
const fluff = (d, width) => `<g fill="none">
    <path d="${d}" stroke="#8a5a62" stroke-width="${width + 1.8}" stroke-dasharray=".1 3.6"/>
    <path d="${d}" stroke="#fff3e4" stroke-width="${width}" stroke-dasharray=".1 3.6"/>
    <path d="${d}" stroke="#fff3e4" stroke-width="${width - 2}"/>
    <path d="${d}" stroke="#e2c9bd" stroke-width="${width * .7}" stroke-dasharray=".5 3.1 .3 4.3" stroke-linecap="butt" opacity=".75"/>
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
      <path d="M62 117C52 124 46 138 41 152Q90 170 139 152C134 138 128 124 118 117Q90 136 62 117Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M61 134Q58 142 57 151M119 134Q122 142 123 151M75 148L73 157M105 148L107 157" fill="none" stroke="#7c0a24" stroke-width="1.8" opacity=".7"/>
      <path d="M59 116C44 118 31 126 23 139Q34 150 52 148C54 140 58 133 65 128Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M121 116C136 118 149 126 157 139Q146 150 128 148C126 140 122 133 115 128Z" fill="url(#winter-paint-coat-velvet)" stroke="#5e0a1e" stroke-width="2"/>
      <path d="M33 132Q41 124 51 121M147 132Q139 124 129 121" fill="none" stroke="#ff7086" stroke-width="2.2" opacity=".55"/>
      ${fluff('M90 134V158', 7.5)}
      ${fluff('M41 152Q64 161 90 161T139 152', 7.5)}
      <path d="M50 137.500Q90 147 130 137.500V146Q90 155.5 50 146Z" fill="#33211f" stroke="#1d1113" stroke-width="1.4"/>
      <path d="M53 139.800Q90 148.5 127 139.8" fill="none" stroke="#7a5a50" stroke-width=".9"/>
      <rect x="81" y="140.5" width="18" height="13.5" rx="2" fill="url(#winter-paint-coat-gold)" stroke="#8a4f14" stroke-width="1.4"/>
      <rect x="85" y="144" width="10" height="6.5" rx="1" fill="#33211f" stroke="#8a4f14" stroke-width=".8"/>
      <path d="M52 113L34 127L55 126L62 140L83 127ZM128 113L146 127L125 126L118 140L97 127Z" fill="url(#winter-paint-coat-lapel)" stroke="#5e0a1e" stroke-width="1.8"/>
      <path d="M41 125.200L57.2 124L63.8 137L79 128.500M139 125.200L122.8 124L116.2 137L101 128.5" fill="none" stroke="#f0828c" stroke-width="1" stroke-dasharray="1.6 2"/>
      ${fluff('M23.5 139Q33 147 49 147.5', 7)}
      ${fluff('M156.5 139Q147 147 131 147.5', 7)}
      <g fill="url(#winter-paint-coat-paw)" stroke="#3a1f12" stroke-width="1.3">
        <circle cx="51" cy="143" r="8"/><circle cx="129" cy="143" r="8"/>
        <ellipse cx="68" cy="161.5" rx="11.5" ry="7.5"/><ellipse cx="112" cy="161.5" rx="11.5" ry="7.5"/>
      </g>
      ${fluff('M50 114Q66 127 90 130.5Q114 127 130 114', 10)}
    </g>`,
  },
  {
    id: 'snow-maiden', name: 'Костюм Снегурочки', slot: 'body', covers: ['head'], price: 60, newYear: true, box: '29 9 122 161',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-ice" x1="8%" y1="0%" x2="90%" y2="100%"><stop offset="0" stop-color="#76d4ff"/><stop offset=".38" stop-color="#3880dc"/><stop offset=".72" stop-color="#2457b0"/><stop offset="1" stop-color="#203776"/></linearGradient>
        <linearGradient id="winter-paint-brocade" x1="15%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="#3d86db"/><stop offset=".46" stop-color="#2153a7"/><stop offset="1" stop-color="#182e70"/></linearGradient>
        <linearGradient id="winter-paint-frost" x1="0%" y1="0%" x2="25%" y2="100%"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eff8ff"/><stop offset="1" stop-color="#bfdaef"/></linearGradient>
        <linearGradient id="winter-paint-braid"><stop offset="0" stop-color="#b76d35"/><stop offset=".25" stop-color="#e8a34d"/><stop offset=".54" stop-color="#ffdc8a"/><stop offset=".77" stop-color="#f6bf66"/><stop offset="1" stop-color="#be763c"/></linearGradient>
      </defs>
      <path d="M66 120C51 124 46 132 33 151C46 156 56 158 66 158C81 168 104 168 118 159C129 158 139 156 147 151C137 135 128 124 114 120C96 133 84 133 66 120Z" fill="url(#winter-paint-brocade)" stroke="#172c67" stroke-width="2.4"/>
      <path d="M56 128C53 140 48 149 44 153L55 155C59 145 65 134 72 125C67 124 61 125 56 128Z" fill="#4a8fdb" opacity=".8"/>
      <path d="M108 126C116 135 121 148 123 157L133 155C128 145 121 134 116 127Z" fill="#153d8b" opacity=".8"/>
      <path d="M55 150C61 155 73 154 80 149M100 149C107 154 119 155 125 150M59 139Q64 131 70 132M110 132Q116 131 121 139" fill="none" stroke="#bce4fc" stroke-width="1.1"/>
      ${snowflake(68, 142, .88)}${snowflake(112, 142, .88)}
      ${snowflake(53, 146, .42)}${snowflake(127, 146, .42)}
      <path d="M74 151l3 2-3 2-3-2ZM106 151l3 2-3 2-3-2ZM61 133l2 1.4-2 1.4-2-1.4ZM119 133l2 1.4-2 1.4-2-1.4Z" fill="#cfefff"/>
      <path d="M39 149C59 160 78 162 89 160C107 162 132 154 141 148L147 153C131 164 108 168 90 167C71 167 49 162 33 153Z" fill="url(#winter-paint-frost)" stroke="#6b95c1" stroke-width="1.5"/>
      <path d="M40 151C60 161 77 163 90 162C104 162 126 158 140 151" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 2.4"/>
      <path d="M63 122L70 118C81 126 94 129 110 118L117 122C112 134 102 136 94 136L94 162H86V136C76 135 68 132 63 122Z" fill="url(#winter-paint-frost)" stroke="#6b95c1" stroke-width="1.4"/>
      <path d="M68 122Q90 137 112 122M89 137V160" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 2.4"/>
      <path d="M53 76C49 82 53 89 48 97C46 103 48 109 51 115C57 118 61 114 58 109C55 101 59 98 59 91C56 85 61 80 60 74ZM127 76C131 82 127 89 132 97C134 103 132 109 129 115C123 118 119 114 122 109C125 101 121 98 121 91C124 85 119 80 120 74Z" fill="url(#winter-paint-braid)" stroke="#995832" stroke-width="1.55"/>
      <path d="M52 82q3 1 6 6M52 89q3 1 5 5M49 96q3 1 7 6M49 104q3 1 7 5M128 82q-3 1-6 6M128 89q-3 1-5 5M131 96q-3 1-7 6M131 104q-3 1-7 5" fill="none" stroke="#fff0b5" stroke-width="1.65"/>
      <path d="M50 111L58 109M122 109L130 111" stroke="#2253ad" stroke-width="3.3"/>
      <path d="M51 111L57 109.4M123 109.4L129 111" stroke="#a9e3ff" stroke-width="1.2"/>
      <g transform="translate(0 11)">
        <path d="M45 67C51 48 66 24 90 13C114 24 129 48 135 67C106 58 74 58 45 67Z" fill="url(#winter-paint-ice)" stroke="#172c67" stroke-width="2.4"/>
        <path d="M52 62C59 43 74 27 90 19C106 27 121 43 128 62Q90 50 52 62Z" fill="url(#winter-paint-brocade)" stroke="#9dd8fa" stroke-width="1"/>
        <path d="M46 64C53 46 69 24 90 13C111 24 127 46 134 64" fill="none" stroke="#e4f8ff" stroke-width="1.8" stroke-dasharray=".2 3.8"/>
        <path d="M59 55Q65 45 73 47Q78 48 74 51M121 55Q115 45 107 47Q102 48 106 51M76 30Q77 36 83 39M104 30Q103 36 97 39" fill="none" stroke="#bce7fe" stroke-width="1.3"/>
        ${snowflake(90, 37, 1.12)}
        <circle cx="74" cy="40" r="1.65" fill="#f5fcff"/><circle cx="106" cy="40" r="1.65" fill="#f5fcff"/>
        <path d="M48 64Q90 51 132 64" fill="none" stroke="#abd3f0" stroke-width="3.8"/>
        <path d="M48 63.5Q90 50.5 132 63.5" fill="none" stroke="#f8ffff" stroke-width="2.2" stroke-dasharray=".2 4.1"/>
        <circle cx="90" cy="13" r="3.3" fill="url(#winter-paint-frost)" stroke="#497eb2" stroke-width="1.1"/>
        <path d="M90 53l4.8 4.5-4.8 4.5-4.8-4.5Z" fill="url(#winter-paint-frost)" stroke="#699ac6" stroke-width="1"/>
        <circle cx="89" cy="56.4" r="1.35" fill="#fff"/>
      </g>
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
      <path d="M62 117C52 124 46 136 39 148Q56 158 76 164L90 152L104 164Q124 158 141 148C134 136 128 124 118 117Q90 136 62 117Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M60 134Q57 142 56 149M120 134Q123 142 124 149" fill="none" stroke="#053322" stroke-width="1.8" opacity=".6"/>
      <path d="M42 147.5Q58 156 75.5 161.5L90 149.5L104.5 161.5Q122 156 138 147.5" fill="none" stroke="#f0be45" stroke-width="2"/>
      <path d="M59 116C44 118 31 126 22 140Q35 150 52 148C54 140 58 133 65 128Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M121 116C136 118 149 126 158 140Q145 150 128 148C126 140 122 133 115 128Z" fill="url(#winter-paint-pine)" stroke="#053322" stroke-width="2"/>
      <path d="M25 139.5Q37 147 51 145.5M155 139.5Q143 147 129 145.5" fill="none" stroke="#f0be45" stroke-width="2"/>
      <path d="M50 137.5Q90 147 130 137.5V146Q90 155.5 50 146Z" fill="#33211f" stroke="#1d1113" stroke-width="1.4"/>
      <path d="M53 139.8Q90 148.5 127 139.8" fill="none" stroke="#7a5a50" stroke-width=".9"/>
      <rect x="81" y="140.5" width="18" height="13.5" rx="2" fill="url(#winter-paint-gold)" stroke="#8a4f14" stroke-width="1.4"/>
      <rect x="85" y="144" width="10" height="6.5" rx="1" fill="#33211f" stroke="#8a4f14" stroke-width=".8"/>
      <path d="M50 109Q66 122 90 126Q114 122 130 109L149 125L126 124.5L119 141.5L98 131.5L90 141L82 131.5L61 141.5L54 124.5L31 125Z" fill="url(#winter-paint-ribbon)" stroke="#6d0b22" stroke-width="1.8"/>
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
  id: 'kirpi-bookworm', name: 'Кирпи-книголюб', slot: 'body', covers: ['face'], shopOnly: true, box: '45 69 94 95',
  svg: `<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M60 123L76 117L90 133L104 117L120 123L131 153Q90 170 49 153Z" fill="#5a5597" stroke="#343365" stroke-width="3"/>
    <path d="M70 121L80 139L90 132L100 139L110 121" fill="#f1dfb8" stroke="#343365" stroke-width="2"/>
    <path d="M90 136V158M60 148L79 153M101 153L120 148" fill="none" stroke="#a79ad6" stroke-width="2"/>
    <path d="M101 126L83 157" stroke="#b37c48" stroke-width="5"/>
    <rect x="74" y="148" width="16" height="12" rx="3" fill="#dba46e" stroke="#74462e" stroke-width="2"/>
    <g fill="#c6f4f3" fill-opacity=".26" stroke="#205962" stroke-width="3.3">
      <circle cx="75" cy="90" r="12"/><circle cx="105" cy="90" r="12"/>
    </g>
    <path d="M87 89Q90 85 93 89M63 88L55 85M117 88L125 85" fill="none" stroke="#205962" stroke-width="3"/>
    <path d="M68 85L72 80M98 85L102 80" stroke="#e9fffa" stroke-width="1.8"/>
  </g>`,
};
