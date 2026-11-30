// Музыка праздничных открыток (js/holiday-card.js). Всё синтезируется в Web Audio — никаких записей и чужих сэмплов.
// Мелодии — либо из общественного достояния (народные песни, Грубер, Бетховен, Григ, Штраус), либо свои,
// сочинённые для Лингвы «в духе» праздничной музыки народа: с дарбукой в макаме хиджаз, греческий
// каламациано на 7/8 с треугольником, лезгинка на 6/8, духовой марш.
// Музыка играет только по кнопке: браузеры не дают сайтам включать звук без действия пользователя.
//
// Запись мелодии: «E5/2 F#4/1.5 r/2» — нота с октавой (или r — пауза) / длительность в восьмых.
// Аккорды: [['C', 8], ['Am', 8], ['r', 2]…] — аккорд и сколько восьмых он звучит; bar — восьмых в такте (8);
// beats — доли такта,
// на которые идёт аккомпанемент (первая — бас, нечётные — аккорд, остальные чётные — квинта в басу).
// Ударные: строка на такт, одна буква — одна восьмая: D дум, T тек (дарбука), K бочка, S малый барабан,
// s тихий малый, x треугольник, j бубенцы, . — тишина.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error(`нота? ${name}`);
  return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
// «E5/2 r/1» → [[76, 2], [null, 1]]
export const parse = s => s.trim().split(/\s+/).filter(t => t !== '|').map(t => {
  const [n, d] = t.split('/');
  return [n === 'r' ? null : midi(n), +d];
});
const CHORD = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10] };
export function chordNotes(name) {
  if (name === 'r') return null;
  const m = /^([A-G])(#|b)?(m|7)?$/.exec(name);
  if (!m) throw new Error(`аккорд? ${name}`);
  const root = 48 + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return CHORD[m[3] || ''].map(i => root + i);
}

const PD = 'общественное достояние', OURS = 'мелодия Лингвы';
const bars = (name, n, len = 8) => Array.from({ length: n }, () => [name, len]);

export const TUNES = {
  jingle: { title: 'Jingle Bells', by: 'Джеймс Пирпонт, 1857', license: PD, bpm: 150, lead: 'bells', pad: 'pluck', beats: [0, 2, 4, 6], drums: 'jjjjjjjj',
    melody: `E5/2 E5/2 E5/4 | E5/2 E5/2 E5/4 | E5/2 G5/2 C5/3 D5/1 | E5/8 | F5/2 F5/2 F5/3 F5/1 | F5/2 E5/2 E5/2 E5/1 E5/1 | E5/2 D5/2 D5/2 E5/2 | D5/4 G5/4 |
      E5/2 E5/2 E5/4 | E5/2 E5/2 E5/4 | E5/2 G5/2 C5/3 D5/1 | E5/8 | F5/2 F5/2 F5/3 F5/1 | F5/2 E5/2 E5/2 E5/1 E5/1 | G5/2 G5/2 F5/2 D5/2 | C5/8`,
    chords: [['C', 8], ['C', 8], ['C', 8], ['C', 8], ['F', 8], ['C', 8], ['D7', 8], ['G', 8], ['C', 8], ['C', 8], ['C', 8], ['C', 8], ['F', 8], ['C', 8], ['G7', 8], ['C', 8]] },
  silent: { bar: 6, title: 'Stille Nacht', by: 'Франц Грубер, Австрия, 1818', license: PD, bpm: 120, lead: 'musicbox', pad: 'organ', beats: [0, 2, 4],
    melody: `G4/3 A4/1 G4/2 E4/6 | G4/3 A4/1 G4/2 E4/6 | D5/4 D5/2 B4/6 | C5/4 C5/2 G4/6 | A4/4 A4/2 C5/3 B4/1 A4/2 G4/3 A4/1 G4/2 E4/6 |
      A4/4 A4/2 C5/3 B4/1 A4/2 G4/3 A4/1 G4/2 E4/6 | D5/4 D5/2 F5/3 D5/1 B4/2 | C5/6 E5/6 | C5/3 G4/1 E4/2 G4/3 F4/1 D4/2 | C4/12`,
    chords: [['C', 24], ['G', 12], ['C', 12], ['F', 12], ['C', 12], ['F', 12], ['C', 12], ['G7', 12], ['C', 12], ['C', 6], ['G7', 6], ['C', 12]] },
  wewish: { bar: 6, title: 'We Wish You a Merry Christmas', by: 'английская народная песня', repeat: 2, license: PD, bpm: 160, lead: 'bells', pad: 'pluck', beats: [0, 2, 4], drums: 'jjjjjj',
    melody: `G4/2 | C5/2 C5/1 D5/1 C5/1 B4/1 | A4/2 A4/2 A4/2 | D5/2 D5/1 E5/1 D5/1 C5/1 | B4/2 G4/2 G4/2 | E5/2 E5/1 F5/1 E5/1 D5/1 | C5/2 A4/2 G4/1 G4/1 | A4/2 D5/2 B4/2 | C5/6`,
    chords: [['r', 2], ['C', 6], ['F', 6], ['D', 6], ['G', 6], ['E', 6], ['F', 6], ['G7', 6], ['C', 6]] },
  auld: { title: 'Auld Lang Syne', by: 'шотландская народная мелодия, слова Роберта Бёрнса', license: PD, bpm: 96, lead: 'flute', pad: 'organ', beats: [0, 4],
    melody: `G4/2 | C5/3 C5/1 C5/2 E5/2 | D5/3 C5/1 D5/2 E5/2 | C5/3 C5/1 E5/2 G5/2 | A5/6 A5/2 | G5/3 E5/1 E5/2 C5/2 | D5/3 C5/1 D5/2 E5/2 | C5/3 A4/1 A4/2 G4/2 | C5/8`,
    chords: [['r', 2], ['C', 8], ['G', 8], ['C', 8], ['F', 8], ['C', 8], ['G', 8], ['F', 8], ['C', 8]] },
  ode: { title: 'Ода к радости', by: 'Людвиг ван Бетховен, 9-я симфония, 1824 — гимн Евросоюза', license: PD, bpm: 120, lead: 'brass', pad: 'organ', beats: [0, 2, 4, 6], drums: 'K.s.K.s.',
    melody: `E5/2 E5/2 F5/2 G5/2 | G5/2 F5/2 E5/2 D5/2 | C5/2 C5/2 D5/2 E5/2 | E5/3 D5/1 D5/4 | E5/2 E5/2 F5/2 G5/2 | G5/2 F5/2 E5/2 D5/2 | C5/2 C5/2 D5/2 E5/2 | D5/3 C5/1 C5/4`,
    chords: [['C', 8], ['G', 8], ['C', 8], ['G', 8], ['C', 8], ['G', 8], ['C', 8], ['G', 4], ['C', 4]] },
  yankee: { title: 'Yankee Doodle', by: 'американская народная песня, XVIII век', license: PD, bpm: 132, lead: 'whistle', pad: 'pluck', beats: [0, 2, 4, 6], drums: 'K.S.KsS.',
    melody: `C5/2 C5/2 D5/2 E5/2 | C5/2 E5/2 D5/2 G4/2 | C5/2 C5/2 D5/2 E5/2 | C5/4 B4/4 | C5/2 C5/2 D5/2 E5/2 | F5/2 E5/2 D5/2 C5/2 | B4/2 G4/2 A4/2 B4/2 | C5/4 C5/4`,
    chords: [['C', 8], ['G', 8], ['C', 8], ['C', 4], ['G', 4], ['C', 8], ['F', 8], ['G', 8], ['C', 8]] },
  hotcross: { title: 'Hot Cross Buns', by: 'английская детская песенка', license: PD, bpm: 104, lead: 'musicbox', pad: 'pluck', beats: [0, 4], repeat: 2,
    melody: `E5/2 D5/2 C5/4 | E5/2 D5/2 C5/4 | C5/1 C5/1 C5/1 C5/1 D5/1 D5/1 D5/1 D5/1 | E5/2 D5/2 C5/4`,
    chords: [['C', 8], ['C', 8], ['C', 4], ['G', 4], ['C', 8]] },
  mountain: { title: 'В пещере горного короля', by: 'Эдвард Григ, «Пер Гюнт», 1875', license: PD, bpm: 150, lead: 'pizz', pad: 'pizz', beats: [0, 2, 4, 6], drums: 'K...K...',
    melody: `B3/1 C#4/1 D4/1 E4/1 F#4/1 D4/1 F#4/2 | F4/1 C#4/1 F4/2 E4/1 C4/1 E4/2 | B3/1 C#4/1 D4/1 E4/1 F#4/1 D4/1 F#4/1 B4/1 | A4/1 F#4/1 D4/1 F#4/1 A4/4 |
      F#4/1 G#4/1 A#4/1 B4/1 C#5/1 A#4/1 C#5/2 | D5/1 A#4/1 D5/2 C#5/1 A#4/1 C#5/2 | F#4/1 G#4/1 A#4/1 B4/1 C#5/1 A#4/1 C#5/1 F#5/1 | E5/1 C#5/1 A#4/1 C#5/1 E5/4 | B4/8`,
    chords: [...bars('Bm', 4), ...bars('F#', 4), ['Bm', 8]] },
  greensleeves: { bar: 6, title: 'Greensleeves', by: 'английская народная мелодия, XVI век', license: PD, bpm: 132, lead: 'flute', pad: 'pluck', beats: [0, 2, 4],
    melody: `A4/2 | C5/4 D5/2 E5/3 F5/1 E5/2 | D5/4 B4/2 G4/3 A4/1 B4/2 | C5/4 A4/2 A4/3 G#4/1 A4/2 | B4/4 G#4/2 E4/4 A4/2 | C5/4 D5/2 E5/3 F5/1 E5/2 | D5/4 B4/2 G4/3 A4/1 B4/2 | C5/3 B4/1 A4/2 G#4/3 F#4/1 G#4/2 | A4/6 A4/6`,
    chords: [['r', 2], ['Am', 12], ['G', 12], ['Am', 12], ['E', 12], ['Am', 12], ['G', 12], ['Am', 6], ['E', 6], ['Am', 12]] },
  danube: { bar: 6, title: 'На прекрасном голубом Дунае', by: 'Иоганн Штраус-сын, Вена, 1866', license: PD, bpm: 168, lead: 'flute', pad: 'pluck', beats: [0, 2, 4],
    melody: `D4/2 | D4/2 F#4/2 A4/2 | A4/6 | r/2 A5/2 A5/2 | r/2 F#5/2 F#5/2 | D4/2 D4/2 F#4/2 | A4/6 | r/2 A5/2 A5/2 | r/2 G5/2 G5/2 |
      C#4/2 C#4/2 E4/2 | B4/6 | r/2 B5/2 B5/2 | r/2 G5/2 G5/2 | C#4/2 C#4/2 E4/2 | B4/6 | r/2 B5/2 B5/2 | r/2 F#5/2 F#5/2 |
      D4/2 D4/2 F#4/2 | A4/2 D5/4 | r/2 D6/2 D6/2 | r/2 A5/2 A5/2 | D4/2 D4/2 F#4/2 | A4/2 D5/4 | r/2 D6/2 D6/2 | r/2 B5/2 B5/2 | A5/2 F#5/2 E5/2 | D5/6`,
    chords: [['r', 2], ...bars('D', 8, 6), ...bars('A7', 8, 6), ...bars('D', 4, 6), ...bars('G', 4, 6), ['A7', 6], ['D', 6]] },
  // ---- свои мелодии ----
  bayram: { title: 'Байрам', by: 'в духе праздничной музыки: макам хиджаз, дарбука', license: OURS, bpm: 104, lead: 'kanun', drone: 'D3', drums: 'DT.TD.T.',
    melody: `D4/1 Eb4/1 F#4/2 G4/1 F#4/1 Eb4/2 | D4/1 Eb4/1 F#4/1 G4/1 A4/4 | Bb4/1 A4/1 G4/1 A4/1 F#4/2 G4/2 | A4/2 G4/1 F#4/1 Eb4/2 D4/2 |
      A4/1 Bb4/1 C5/2 Bb4/1 A4/1 G4/2 | A4/1 Bb4/1 A4/1 G4/1 F#4/4 | G4/1 F#4/1 Eb4/1 F#4/1 G4/2 F#4/1 Eb4/1 | D4/8` },
  ramadan: { title: 'Ночь Рамадана', by: 'в духе ночной музыки Рамадана: ней и бендир', license: OURS, bpm: 72, lead: 'ney', drone: 'D3', drums: 'D...T...',
    melody: `A3/2 D4/2 Eb4/2 F#4/2 | G4/3 F#4/1 Eb4/4 | D4/2 Eb4/1 F#4/1 G4/2 A4/2 | A4/8 | Bb4/2 A4/2 G4/2 F#4/2 | G4/3 F#4/1 Eb4/2 F#4/2 | Eb4/2 D4/2 C4/2 Eb4/2 | D4/8` },
  syrtos: { bar: 7, title: 'Каламациано', by: 'в духе греческого танца на 7/8 с бузуки', repeat: 2, license: OURS, bpm: 200, lead: 'kanun', pad: 'pluck', beats: [0, 3, 5], drums: 'D..T.T.',
    melody: `D5/3 C5/2 Bb4/2 | A4/3 G4/2 A4/2 | Bb4/1 A4/1 G4/1 F4/2 G4/2 | A4/7 | D5/3 E5/2 F5/2 | E5/3 D5/2 C5/2 | D5/1 C5/1 Bb4/1 A4/2 G4/2 | A4/3 G4/2 F4/1 E4/1 | D4/7`,
    chords: [['Dm', 7], ['Dm', 7], ['Gm', 7], ['A', 7], ['Dm', 7], ['C', 7], ['Gm', 7], ['A', 7], ['Dm', 7]] },
  kalanta: { bar: 4, title: 'Коляда с треугольником', by: 'в духе греческих калант: дети поют их с металлическим треугольником', repeat: 2, license: OURS, bpm: 120, lead: 'kanun', pad: 'pluck', beats: [0, 2], drums: 'x.xx',
    melody: `G4/1 A4/1 B4/1 C5/1 | D5/2 D5/2 | E5/1 D5/1 C5/1 B4/1 | A4/4 | A4/1 B4/1 C5/1 D5/1 | E5/2 E5/2 | F5/1 E5/1 D5/1 C5/1 | B4/4 | C5/1 D5/1 E5/1 C5/1 | D5/1 C5/1 B4/1 A4/1 | G4/2 B4/2 | C5/4`,
    chords: [['C', 4], ['G', 4], ['C', 4], ['Am', 4], ['Dm', 4], ['C', 4], ['F', 4], ['G', 4], ['C', 4], ['G', 4], ['G', 4], ['C', 4]] },
  bells: { title: 'Праздничные колокола', by: 'перезвон колоколов', license: OURS, bpm: 80, lead: 'bells', pad: 'organ', beats: [0],
    melody: `C5/2 G4/2 A4/2 E4/2 | F4/2 C5/2 G4/4 | C5/2 E5/2 D5/2 G4/2 | C5/8`,
    chords: [['C', 8], ['F', 4], ['G', 4], ['C', 8], ['C', 8]], repeat: 2 },
  march: { title: 'Праздничный марш', by: 'в духе духового оркестра', license: OURS, bpm: 112, lead: 'brass', pad: 'brass', beats: [0, 2, 4, 6], drums: 'K.S.K.Ss',
    melody: `G4/1.5 G4/0.5 C5/2 E5/2 C5/2 | G5/3 E5/1 C5/4 | D5/1.5 D5/0.5 E5/1 F5/1 E5/2 D5/2 | E5/6 r/2 | G4/1.5 G4/0.5 C5/2 E5/2 G5/2 | A5/3 G5/1 F5/2 E5/2 | D5/2 G5/2 B4/2 D5/2 | C5/6 r/2`,
    chords: [['C', 8], ['C', 8], ['G', 8], ['C', 8], ['C', 8], ['F', 8], ['G', 8], ['C', 8]] },
  lezginka: { bar: 6, title: 'Горский танец', by: 'в духе кавказской лезгинки на 6/8: гармонь и барабан', license: OURS, bpm: 180, lead: 'accordion', pad: 'accordion', beats: [0, 3], drums: 'D.TDTT',
    melody: `E5/1 E5/1 E5/1 D5/1 C5/1 B4/1 | A4/2 B4/1 C5/3 | D5/1 D5/1 D5/1 C5/1 B4/1 A4/1 | G4/2 A4/1 B4/3 | E5/1 E5/1 E5/1 D5/1 C5/1 B4/1 | A4/2 B4/1 C5/1 D5/1 E5/1 | D5/1 C5/1 B4/1 C5/1 B4/1 G4/1 | A4/6`,
    chords: [['Am', 6], ['Am', 6], ['G', 6], ['G', 6], ['Am', 6], ['Am', 6], ['E', 6], ['Am', 6]], repeat: 2 },
  oompah: { title: 'Карнавальная полька', by: 'в духе духового оркестра на карнавале', license: OURS, bpm: 132, lead: 'brass', pad: 'brass', beats: [0, 2, 4, 6], drums: 'K.S.K.S.',
    melody: `C5/1 E5/1 G5/2 G5/2 E5/2 | F5/1 A5/1 G5/2 E5/2 C5/2 | D5/1 E5/1 F5/2 D5/1 E5/1 F5/2 | E5/2 G5/2 C5/4 | C5/1 E5/1 G5/2 G5/2 E5/2 | A5/1 G5/1 F5/1 E5/1 D5/4 | G5/1 F5/1 E5/1 D5/1 G4/2 B4/2 | C5/6 r/2`,
    chords: [['C', 8], ['F', 8], ['G', 8], ['C', 8], ['C', 8], ['F', 8], ['G', 8], ['C', 8]] },
  jig: { bar: 6, title: 'Джига', by: 'в духе ирландской джиги: вистл и бойран', license: OURS, bpm: 200, lead: 'whistle', pad: 'pluck', beats: [0, 3], drums: 'D.TD.T',
    melody: `D5/1 F#5/1 A5/1 A5/2 F#5/1 | G5/1 E5/1 G5/1 B5/2 G5/1 | F#5/1 A5/1 F#5/1 E5/1 D5/1 E5/1 | F#5/1 D5/1 F#5/1 E5/3 | D5/1 F#5/1 A5/1 A5/2 F#5/1 | G5/1 B5/1 G5/1 E5/1 F#5/1 G5/1 | A5/1 F#5/1 D5/1 E5/1 C#5/1 E5/1 | D5/6`,
    chords: [['D', 6], ['G', 6], ['D', 6], ['A', 6], ['D', 6], ['G', 6], ['A', 6], ['D', 6]], repeat: 2 },
  spring: { bar: 6, title: 'Весенний вальс', by: 'нежная мелодия для музыкальной шкатулки', license: OURS, bpm: 132, lead: 'musicbox', pad: 'pluck', beats: [0, 2, 4], drums: 'x.....',
    melody: `E5/2 G5/2 C6/2 | B5/4 G5/2 | A5/2 F5/2 D5/2 | G5/6 | F5/2 A5/2 D6/2 | C6/4 A5/2 | G5/2 E5/2 D5/2 | C5/6`,
    chords: [['C', 6], ['G', 6], ['Dm', 6], ['G', 6], ['Dm', 6], ['F', 6], ['G', 6], ['C', 6]], repeat: 2 },
  lantern: { title: 'Песенка фонариков', by: 'тихая колыбельная для шествия с фонариками', license: OURS, bpm: 84, lead: 'musicbox', pad: 'organ', beats: [0, 4],
    melody: `D5/2 B4/2 G4/2 B4/2 | D5/2 E5/2 D5/4 | C5/2 A4/2 F#4/2 A4/2 | C5/2 D5/2 C5/4 | B4/2 G4/2 D5/2 G5/2 | F#5/2 E5/2 D5/4 | C5/2 A4/2 B4/1 A4/1 F#4/2 | G4/8`,
    chords: [['G', 8], ['G', 8], ['D', 8], ['D', 8], ['G', 8], ['D', 8], ['D', 8], ['G', 8]] },
  hymn: { title: 'Благодарственный гимн', by: 'спокойная мелодия для органа', license: OURS, bpm: 92, lead: 'flute', pad: 'organ', beats: [0, 4],
    melody: `C5/2 E5/2 G5/2 E5/2 | F5/2 A5/2 G5/4 | E5/2 G5/2 F5/2 D5/2 | E5/6 r/2 | C5/2 E5/2 G5/2 C6/2 | A5/2 F5/2 G5/4 | E5/2 D5/2 F5/2 B4/2 | C5/6 r/2`,
    chords: [['C', 8], ['F', 8], ['G', 8], ['C', 8], ['C', 8], ['F', 8], ['G', 8], ['C', 8]] }
};

// Какая музыка у какого праздника (id из js/holidays.js)
export const HOLIDAY_TUNE = {
  // английский
  'new-year': 'auld', valentine: 'greensleeves', 'st-patrick': 'jig', 'mothering-sunday': 'greensleeves', easter: 'hotcross',
  'july-4': 'yankee', halloween: 'mountain', 'bonfire-night': 'march', thanksgiving: 'hymn', christmas: 'jingle',
  // немецкий
  neujahr: 'danube', rosenmontag: 'oompah', ostern: 'spring', pfingsten: 'spring', einheit: 'ode', nationalfeiertag: 'danube',
  martinstag: 'lantern', advent: 'silent', nikolaus: 'wewish', weihnachten: 'silent', silvester: 'danube',
  // греческий
  protochronia: 'kalanta', theofania: 'bells', 'kathara-deftera': 'syrtos', '25-martiou': 'syrtos', pascha: 'bells', protomagia: 'syrtos',
  'agiou-pnevmatos': 'syrtos', dekapentavgoustos: 'syrtos', ochi: 'syrtos', 'agios-nikolaos': 'kalanta', christougenna: 'kalanta',
  // турецкий
  yilbasi: 'jingle', ramazan: 'ramadan', 'ramazan-bayrami': 'bayram', '23-nisan': 'march', hidrellez: 'spring', '19-mayis': 'march',
  'kurban-bayrami': 'bayram', '30-agustos': 'march', cumhuriyet: 'march',
  // арабский
  'eid-alumm': 'spring', ramadan: 'ramadan', 'eid-alfitr': 'bayram', 'eid-aladha': 'bayram', 'hijri-new-year': 'ramadan', mawlid: 'bayram',
  // карачаево-балкарский
  'dzhangy-dzhyl': 'lezginka', 'malkar-revival': 'lezginka', 'karachay-revival': 'lezginka', 'oraza-bayram': 'bayram', 'kurman-bayram': 'bayram'
};

export const tuneFor = holidayId => TUNES[HOLIDAY_TUNE[holidayId]] ? { key: HOLIDAY_TUNE[holidayId], ...TUNES[HOLIDAY_TUNE[holidayId]] } : null;
const eighth = t => 30 / t.bpm;
export const tuneEighths = t => parse(t.melody).reduce((s, [, d]) => s + d, 0);
// Длительность в секундах (с повторами)
export const tuneLength = t => tuneEighths(t) * eighth(t) * (t.repeat || 1);

// ---------- Синтез ----------
const hz = n => 440 * 2 ** ((n - 69) / 12);
let noiseBuf = null;
function noise(a) {
  if (noiseBuf?.sampleRate === a.sampleRate) return noiseBuf;
  noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
function env(a, g, t0, { at = 0.01, peak, sus = peak, dec = 0.1, end }) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + at);
  g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0002), t0 + at + dec);
  if (end > t0 + at + dec) g.gain.setValueAtTime(Math.max(sus, 0.0002), end - 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, Math.max(end, t0 + at + dec + 0.02));
}
function osc(a, type, f, t0, stop, dest, detune = 0) {
  const o = a.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune;
  o.connect(dest); o.start(t0); o.stop(stop + 0.05); return o;
}
function vibrato(a, o, t0, stop, rate = 5, cents = 12) {
  const l = a.createOscillator(), d = a.createGain(); l.frequency.value = rate; d.gain.value = cents;
  l.connect(d).connect(o.detune); l.start(t0 + 0.12); l.stop(stop + 0.05);
}

// Инструменты: (a, выход, MIDI-нота, начало, длительность, громкость)
const INSTR = {
  bells(a, out, n, t0, d, v = 0.22) {
    for (const [mul, vol, len] of [[1, 1, 1.6], [2.76, 0.35, 0.7], [5.4, 0.12, 0.35]]) {
      const g = a.createGain(); g.connect(out);
      env(a, g, t0, { at: 0.004, peak: v * vol, sus: v * vol * 0.4, dec: 0.08, end: t0 + len });
      osc(a, 'sine', hz(n) * mul, t0, t0 + len, g);
    }
  },
  musicbox(a, out, n, t0, d, v = 0.2) {
    for (const [mul, vol, len] of [[1, 1, 1.1], [2, 0.25, 0.5], [4, 0.08, 0.25]]) {
      const g = a.createGain(); g.connect(out);
      env(a, g, t0, { at: 0.003, peak: v * vol, sus: v * vol * 0.3, dec: 0.12, end: t0 + len });
      osc(a, mul === 1 ? 'triangle' : 'sine', hz(n) * mul, t0, t0 + len, g);
    }
  },
  flute(a, out, n, t0, d, v = 0.2) {
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600;
    f.connect(g).connect(out);
    const end = t0 + d * 0.95;
    env(a, g, t0, { at: 0.05, peak: v, sus: v * 0.8, dec: 0.1, end });
    vibrato(a, osc(a, 'triangle', hz(n), t0, end, f), t0, end, 5, d > 0.4 ? 14 : 4);
  },
  whistle(a, out, n, t0, d, v = 0.16) {
    const g = a.createGain(); g.connect(out);
    const end = t0 + d * 0.9;
    env(a, g, t0, { at: 0.02, peak: v, sus: v * 0.75, dec: 0.06, end });
    vibrato(a, osc(a, 'sine', hz(n), t0, end, g), t0, end, 6, 10);
    const g2 = a.createGain(); g2.gain.value = 0.25; g2.connect(g); osc(a, 'triangle', hz(n), t0, end, g2);
  },
  ney(a, out, n, t0, d, v = 0.2) {
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
    f.connect(g).connect(out);
    const end = t0 + d * 0.97;
    env(a, g, t0, { at: 0.09, peak: v, sus: v * 0.85, dec: 0.15, end });
    vibrato(a, osc(a, 'sine', hz(n), t0, end, f), t0, end, 4.5, d > 0.5 ? 18 : 6);
    osc(a, 'triangle', hz(n), t0, end, f, 3);
    // «дыхание»: короткий шум в начале ноты
    const s = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain();
    s.buffer = noise(a); nf.type = 'bandpass'; nf.frequency.value = hz(n) * 2; nf.Q.value = 3;
    s.connect(nf).connect(ng).connect(out); env(a, ng, t0, { at: 0.03, peak: v * 0.35, sus: v * 0.05, dec: 0.12, end: t0 + 0.2 });
    s.start(t0, Math.random() * 0.5); s.stop(t0 + 0.25);
  },
  brass(a, out, n, t0, d, v = 0.16) {
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1;
    const end = t0 + d * 0.9;
    f.frequency.setValueAtTime(600, t0); f.frequency.exponentialRampToValueAtTime(2800, t0 + 0.06); f.frequency.exponentialRampToValueAtTime(1600, end);
    f.connect(g).connect(out);
    env(a, g, t0, { at: 0.03, peak: v, sus: v * 0.7, dec: 0.1, end });
    osc(a, 'sawtooth', hz(n), t0, end, f); osc(a, 'square', hz(n), t0, end, f, 7);
  },
  kanun(a, out, n, t0, d, v = 0.22) { // щипковый: канун, бузуки, уд
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2;
    const len = Math.max(0.35, Math.min(d * 1.3, 1.4));
    f.frequency.setValueAtTime(5000, t0); f.frequency.exponentialRampToValueAtTime(700, t0 + len);
    f.connect(g).connect(out);
    env(a, g, t0, { at: 0.003, peak: v, sus: v * 0.35, dec: 0.15, end: t0 + len });
    osc(a, 'sawtooth', hz(n), t0, t0 + len, f); osc(a, 'sawtooth', hz(n), t0, t0 + len, f, 6);
  },
  pluck(a, out, n, t0, d, v = 0.14) {
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass';
    const len = Math.max(0.25, Math.min(d, 0.9));
    f.frequency.setValueAtTime(2600, t0); f.frequency.exponentialRampToValueAtTime(500, t0 + len);
    f.connect(g).connect(out);
    env(a, g, t0, { at: 0.004, peak: v, sus: v * 0.3, dec: 0.12, end: t0 + len });
    osc(a, 'triangle', hz(n), t0, t0 + len, f); osc(a, 'sawtooth', hz(n), t0, t0 + len, f);
  },
  pizz(a, out, n, t0, d, v = 0.2) {
    const g = a.createGain(); g.connect(out);
    const len = Math.min(d, 0.22);
    env(a, g, t0, { at: 0.004, peak: v, sus: v * 0.2, dec: 0.08, end: t0 + len });
    osc(a, 'triangle', hz(n), t0, t0 + len, g);
  },
  accordion(a, out, n, t0, d, v = 0.1) {
    const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
    f.connect(g).connect(out);
    const end = t0 + d * 0.92;
    env(a, g, t0, { at: 0.02, peak: v, sus: v * 0.85, dec: 0.05, end });
    osc(a, 'square', hz(n), t0, end, f, -8); osc(a, 'square', hz(n), t0, end, f, 8); osc(a, 'sawtooth', hz(n) / 2, t0, end, f);
  },
  organ(a, out, n, t0, d, v = 0.07) {
    const g = a.createGain(); g.connect(out);
    const end = t0 + d * 0.98;
    env(a, g, t0, { at: 0.06, peak: v, sus: v, dec: 0.01, end });
    for (const [mul, vol] of [[1, 1], [2, 0.5], [3, 0.25]]) { const gg = a.createGain(); gg.gain.value = vol; gg.connect(g); osc(a, 'sine', hz(n) * mul, t0, end, gg); }
  }
};

// Ударные
function hit(a, out, kind, t0) {
  const tone = (f0, f1, len, v, type = 'sine') => {
    const g = a.createGain(); g.connect(out);
    env(a, g, t0, { at: 0.003, peak: v, sus: v * 0.2, dec: len * 0.5, end: t0 + len });
    const o = osc(a, type, f0, t0, t0 + len, g); o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
  };
  const hiss = (type, f, q, len, v) => {
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise(a); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    s.connect(fl).connect(g).connect(out);
    env(a, g, t0, { at: 0.002, peak: v, sus: v * 0.15, dec: len * 0.4, end: t0 + len });
    s.start(t0, Math.random() * 0.8); s.stop(t0 + len + 0.02);
  };
  if (kind === 'D') { tone(110, 55, 0.3, 0.45); hiss('lowpass', 400, 1, 0.08, 0.12); }
  else if (kind === 'T') hiss('bandpass', 3200, 1.5, 0.07, 0.22);
  else if (kind === 'K') tone(130, 45, 0.25, 0.5);
  else if (kind === 'S') { hiss('highpass', 1500, 0.7, 0.16, 0.22); tone(200, 160, 0.08, 0.12, 'triangle'); }
  else if (kind === 's') hiss('highpass', 2000, 0.7, 0.1, 0.09);
  else if (kind === 'x') { tone(2600, 2600, 1, 0.05); tone(4300, 4300, 0.6, 0.025); }
  else if (kind === 'j') { hiss('highpass', 7000, 0.5, 0.06, 0.08); hiss('bandpass', 9000, 2, 0.05, 0.05); }
}

// Расписать всю мелодию на контексте a в момент t (одно проигрывание), вернуть длительность
export function scheduleTune(a, out, t, start = 0) {
  const e = eighth(t), lead = INSTR[t.lead] || INSTR.flute;
  let at = start;
  for (const [n, d] of parse(t.melody)) { if (n !== null) lead(a, out, n, at, d * e); at += d * e; }
  const total = at - start;
  // аккомпанемент: бас на первую долю, на остальные — аккорд (нечётные) или квинта в басу (чётные);
  // у органа аккорд просто тянется, пока звучит
  if (t.chords) {
    const pad = INSTR[t.pad] || INSTR.pluck, beats = t.beats || [0], bar = t.bar || 8, held = t.pad === 'organ';
    let pos = 0;
    for (const [name, len] of t.chords) {
      const ch = chordNotes(name);
      if (ch) {
        if (held) ch.forEach(n => pad(a, out, n + 12, start + pos * e, len * e, 0.045));
        for (let off = 0; off < len; off += bar) {
          const bs = beats.filter(b => off + b < len);
          bs.forEach((b, i) => {
            const tt = start + (pos + off + b) * e, dur = (Math.min(bs[i + 1] ?? bar, len - off) - b) * e;
            if (i === 0) INSTR.pizz(a, out, ch[0] - 12, tt, dur, 0.26);
            else if (i % 2 === 1 && !held) ch.forEach(n => pad(a, out, n + 12, tt, dur, 0.06));
            else INSTR.pizz(a, out, ch[0] - 5, tt, dur, 0.2);
          });
        }
      }
      pos += len;
    }
  }
  if (t.drone) { // бурдон: тоника и квинта весь фрагмент
    const r = midi(t.drone);
    INSTR.organ(a, out, r, start, total, 0.05); INSTR.organ(a, out, r + 7, start, total, 0.03);
  }
  if (t.drums) {
    const pat = t.drums, n = Math.round(total / e);
    for (let i = 0; i < n; i++) { const c = pat[i % pat.length]; if (c !== '.') hit(a, out, c, start + i * e); }
  }
  return total;
}

let ctx = null, current = null;
function audio() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  try { ctx = AC ? new AC() : null; } catch { ctx = null; }
  return ctx;
}

// Сыграть мелодию. Возвращает { length, stop() } или null, если звука нет.
export function playTune(t, onEnd) {
  stopTune();
  const a = audio();
  if (!a || !t) return null;
  if (a.state === 'suspended') a.resume?.().catch(() => {});
  const out = a.createGain(), comp = a.createDynamicsCompressor();
  out.gain.value = 0.7;
  // немного «зала»: задержка с затуханием
  const dl = a.createDelay(), fb = a.createGain(), wet = a.createGain();
  dl.delayTime.value = 0.19; fb.gain.value = 0.28; wet.gain.value = 0.22;
  out.connect(comp); out.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(comp);
  comp.connect(a.destination);
  const t0 = a.currentTime + 0.08;
  let len = 0;
  for (let r = 0; r < (t.repeat || 1); r++) len += scheduleTune(a, out, t, t0 + len);
  const timer = setTimeout(() => { if (current === p) { current = null; onEnd?.(); } }, (len + 0.6) * 1000);
  const p = {
    length: len,
    stop() {
      clearTimeout(timer);
      const now = a.currentTime;
      out.gain.cancelScheduledValues(now); out.gain.setValueAtTime(out.gain.value, now); out.gain.linearRampToValueAtTime(0, now + 0.15);
      wet.gain.setValueAtTime(0, now + 0.15);
      setTimeout(() => { try { out.disconnect(); comp.disconnect(); } catch {} }, 250);
      if (current === p) current = null;
    }
  };
  current = p;
  return p;
}

export function stopTune() { current?.stop(); current = null; }
