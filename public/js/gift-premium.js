// Украшения для лавки в координатах Кирпи.
const star = (x, y, scale = 1, fill = '#fff4bd') =>
  `<path transform="translate(${x} ${y}) scale(${scale})" d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12Z" fill="${fill}"/>`;

export const PREMIUM_GIFTS = [
  {
    id: 'north-star-brooch', name: 'Брошь «Северная звезда»', slot: 'neck', price: 150, premium: true, shopOnly: true, box: '62 120 56 48',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-star-gold" x2="95%" y2="100%"><stop offset="0" stop-color="#fff5c3"/><stop offset=".46" stop-color="#f8be53"/><stop offset="1" stop-color="#b06527"/></linearGradient>
        <linearGradient id="winter-paint-star-jewel" x2="90%" y2="100%"><stop offset="0" stop-color="#a1faf0"/><stop offset=".45" stop-color="#37c7c9"/><stop offset="1" stop-color="#176a83"/></linearGradient>
      </defs>
      <path d="M64 128q26 16 52 0" fill="none" stroke="#664829" stroke-width="4"/>
      <path d="M64 127q26 16 52 0" fill="none" stroke="#e8bb67" stroke-width="2"/>
      <path d="M90 123l4 12 9-5-5 9 13 4-13 4 5 9-9-5-4 12-4-12-9 5 5-9-13-4 13-4-5-9 9 5z" fill="url(#winter-paint-star-gold)" stroke="#885026" stroke-width="1.45"/>
      <path d="M90 133l8 10-8 10-8-10z" fill="url(#winter-paint-star-jewel)" stroke="#fff0b0" stroke-width="1.25"/>
      <path d="M90 133l-2 10-6 0zM90 153l2-10h6z" fill="#c2fbf6" opacity=".8"/>
      ${star(103, 133, .4, '#fff9dc')}
    </g>`,
  },
  {
    id: 'stargazer-hat', name: 'Шляпа звездочёта', slot: 'head', price: 250, premium: true, shopOnly: true, wearOffsetY: 4, box: '34 1 112 77',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-stargazer-velvet" x2="100%" y2="100%"><stop offset="0" stop-color="#8783fe"/><stop offset=".45" stop-color="#4f49b4"/><stop offset="1" stop-color="#211c59"/></linearGradient>
        <linearGradient id="winter-paint-stargazer-band"><stop offset="0" stop-color="#b87b31"/><stop offset=".44" stop-color="#ffe390"/><stop offset="1" stop-color="#c88a3d"/></linearGradient>
      </defs>
      <path d="M57 63C66 43 76 14 95 8c9-3 20 1 30 10-15-2-22 4-19 13 2 8 10 16 17 31Q92 72 57 63Z" fill="url(#winter-paint-stargazer-velvet)" stroke="#292051" stroke-width="2"/>
      <path d="M62 59C71 40 77 19 96 12c7-3 14-1 19 1-17-1-24 13-30 30l-5 15z" fill="#b9a2ff" opacity=".35"/>
      ${star(88, 30, .68)}${star(101, 42, .48, '#abdefe')}${star(76, 46, .42)}
      <path d="M93 19h.1m3 32h.1m11 1h.1" fill="none" stroke="#f8ecff" stroke-width="1.7"/>
      <path d="M61 53q27 7 56-3l6 10q-33 10-67 4z" fill="url(#winter-paint-stargazer-band)" stroke="#6b4050" stroke-width="1.5"/>
      <path d="M40 64c8-5 23-5 37-3 22 3 39 0 57-5 8-2 13 3 9 7-6 6-33 10-60 10-23 0-47-3-43-9z" fill="url(#winter-paint-stargazer-velvet)" stroke="#292051" stroke-width="2"/>
      <path d="M47 66c24 5 68 3 88-5" fill="none" stroke="#eec579" stroke-width="1.7"/>
      ${star(108, 57, .55)}
    </g>`,
  },
  {
    id: 'aurora-mantle', name: 'Мантия северного сияния', slot: 'body', price: 350, premium: true, rarity: 'legendary', shopOnly: true, box: '22 106 136 67',
    svg: `<g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="winter-paint-aurora-cloth" x2="100%" y2="85%"><stop offset="0" stop-color="#163265"/><stop offset=".46" stop-color="#275685"/><stop offset=".76" stop-color="#483381"/><stop offset="1" stop-color="#271d54"/></linearGradient>
        <linearGradient id="winter-paint-aurora-light" x2="100%" y2="40%"><stop offset="0" stop-color="#2e79d7"/><stop offset=".36" stop-color="#4ef0cc"/><stop offset=".69" stop-color="#aaebff"/><stop offset="1" stop-color="#bb80fa"/></linearGradient>
        <linearGradient id="winter-paint-aurora-gold"><stop offset="0" stop-color="#ac793f"/><stop offset=".55" stop-color="#fff0b5"/><stop offset="1" stop-color="#d3964d"/></linearGradient>
      </defs>
      <path d="M67 117C45 120 40 139 27 154c17 10 35 14 63 12 27 2 46-2 63-12-13-15-18-34-40-37-15 12-31 12-46 0z" fill="url(#winter-paint-aurora-cloth)" stroke="#22224a" stroke-width="2.2"/>
      <path d="M34 152c24 8 37 1 54-8 18-9 34-13 48-8l6 9c-21-9-38-4-54 4-20 11-35 15-54 7z" fill="url(#winter-paint-aurora-light)" opacity=".95"/>
      <path d="M40 146c20 7 33 0 51-8 16-8 29-10 39-8" fill="none" stroke="#81e8e7" stroke-width="1.2" opacity=".7"/>
      <path d="M52 127q-4 14-10 24m86-23q4 14 10 23" fill="none" stroke="#1b2451" stroke-width="1.5"/>
      <path d="M31 154c20 9 36 11 59 9 23 2 39 0 59-9M68 118q22 18 44 0" fill="none" stroke="url(#winter-paint-aurora-gold)" stroke-width="2"/>
      <path d="M71 121q19 15 38 0" fill="none" stroke="#bceadf" stroke-width="1"/>
      ${star(60, 137, .45, '#aaf4ea')}${star(121, 145, .5, '#d7e8ff')}${star(106, 155, .37, '#f2dfff')}
      <path d="M74 133h.1m-21 17h.1m66-18h.1m13 19h.1m-53 8h.1" fill="none" stroke="#e2f5ff" stroke-width="1.7"/>
      <path d="M90 122l6 7-6 8-6-8z" fill="url(#winter-paint-aurora-gold)" stroke="#4b426f" stroke-width="1.15"/>
      <path d="M90 125l3.2 4-3.2 4-3.2-4z" fill="#8de3e1"/>
    </g>`,
  },
];
