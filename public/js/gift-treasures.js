// Украшения только из сундуков Тропы. Координаты совпадают с маскотом Кирпи.
export const TRAIL_TREASURES = [
  {
    id: 'trail-moon-clip', name: 'Лунная заколка', slot: 'head', box: '104 21 51 51',
    svg: `<path d="M124 66l8-18" fill="none" stroke="#573c7c" stroke-width="5" stroke-linecap="round"/>
      <path d="M140 26a16 16 0 1 0 9 23 14 14 0 0 1-9-23Z" fill="#e1caff" stroke="#694294" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M131 31a11 11 0 0 0 1 20" fill="none" stroke="#fff4ff" stroke-width="2" stroke-linecap="round"/>
      <path d="m148 27 1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5Z" fill="#ffe38b" stroke="#8f5a78" stroke-width="1"/>`
  },
  {
    id: 'trail-jade-compass', name: 'Нефритовый компас', slot: 'neck', box: '57 118 66 57',
    svg: `<path d="M63 125q27 19 54 0" fill="none" stroke="#1b6658" stroke-width="4" stroke-linecap="round"/>
      <circle cx="90" cy="143" r="4" fill="#ffe19c" stroke="#815622" stroke-width="2"/>
      <circle cx="90" cy="156" r="13" fill="#d4a654" stroke="#815622" stroke-width="2.5"/>
      <circle cx="90" cy="156" r="9.5" fill="#26695e" stroke="#ffe49f" stroke-width="1.5"/>
      <path d="m93 149-1 8-5 6 1-8Z" fill="#fff1bc"/><path d="m93 149-1 8-4-2Z" fill="#f37164"/>
      <path d="M81 150q2-4 6-4" stroke="#fff3c2" stroke-width="1.5" stroke-linecap="round" fill="none"/>`
  },
  {
    id: 'trail-copper-beret', name: 'Медный берет', slot: 'head', box: '42 29 99 59', wearOffsetY: 6,
    svg: `<path d="m86 39-4-8" stroke="#86402a" stroke-width="5" stroke-linecap="round"/>
      <path d="M50 64q-6-13 13-21c19-8 51-10 67 5 7 6 1 16-9 22-18-8-45-8-71-6Z" fill="#d37956" stroke="#773725" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M55 58c11-10 41-17 63-9" fill="none" stroke="#ffc49b" stroke-width="3" stroke-linecap="round"/>
      <path d="M53 62q35-9 68 3l-5 8q-28-10-60-3Z" fill="#9e4e38" stroke="#773725" stroke-width="2.5"/>
      <path d="m113 51 2 4 5 1-4 3v5l-4-3-4 2 1-5-3-3 5-1Z" fill="#ffd979" stroke="#945a33" stroke-width="1.2"/>`
  },
  {
    id: 'trail-leaf-scarf', name: 'Шарф с лесными листьями', slot: 'neck', box: '49 119 83 58',
    svg: `<path d="m104 136 5 32 13-3-7-31Z" fill="#317b72" stroke="#184c4e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M55 124q36 17 70-1l4 10q-34 25-77 3Z" fill="#3c9483" stroke="#184c4e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M57 128q32 16 66-1M110 165l11-3" fill="none" stroke="#91d3ab" stroke-width="2" stroke-linecap="round"/>
      <path d="M73 135q-5-4-9 0 4 6 9 0Zm19 2q-4-5-9-1 4 6 9 1Zm18-4q-5-4-9 1 5 5 9-1Zm4 16q-5-2-6 2 4 4 6-2Z" fill="#f5d485"/>
      <path d="M111 168l1 4m4-5 1 4m3-5 1 4" stroke="#184c4e" stroke-width="1.7" stroke-linecap="round"/>`
  },
  {
    id: 'trail-aurora-diadem', name: 'Диадема северного сияния', slot: 'head', box: '46 19 88 64', rare: true, wearOffsetY: 6,
    svg: `<path d="M50 66q39-28 80 0l-4 7q-36-14-72 0Z" fill="#e9b86c" stroke="#79562d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M56 62q-4-14 3-27c4 11 13 13 17 19-4-12 6-26 14-32 8 6 18 20 14 32 4-6 13-8 17-19 7 13 3 27 3 27-24-11-45-12-68 0Z" fill="#8267ab" stroke="#57396f" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="m90 28 11 16-11 13-11-13Z" fill="#75deca" stroke="#fff2c3" stroke-width="2"/>
      <path d="m90 28 2 16-2 13-11-13Z" fill="#b5f6df"/><path d="m62 44 10 11-11 5Zm56 0-10 11 11 5Z" fill="#dfb1ff" stroke="#fff2c3" stroke-width="1.3"/>
      <path d="M57 66q33-13 66 0" fill="none" stroke="#fff3b7" stroke-width="2" stroke-linecap="round"/>`
  },
  {
    id: 'trail-stained-glass', name: 'Витражные очки', slot: 'face', box: '48 69 84 44', rare: true,
    svg: `<path d="M64 87l-9-4m61 4 9-4M86 89q4-5 8 0" fill="none" stroke="#765336" stroke-width="3" stroke-linecap="round"/>
      <path d="m65 86 8-7 11 3 4 11-9 8-12-4Zm27 7 4-11 11-3 8 7-2 11-12 4Z" fill="#a2cde9" stroke="#684368" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="m65 86 12 3 2 12-12-4Zm12 3 7-7 4 11-9 8Zm15 4 10-4-1 12Zm10-4 5-10 8 7-2 11Z" fill="#aa78cb"/>
      <path d="m67 87 10 2 4-5m13 8 8-3 9 2" fill="none" stroke="#fff1c3" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M64 86l9-7 11 3m12 0 11-3 8 7" fill="none" stroke="#ffd889" stroke-width="1.5" stroke-linecap="round"/>`
  }
].map(gift => ({ ...gift, chestOnly: true }));
