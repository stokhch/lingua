// Праздники народов изучаемых языков — для праздничной открытки на главной (см. js/holiday-card.js).
// Модуль без DOM: только календарь и выбор ближайшего праздника, поэтому его проверяют тесты (tests/holidays.test.js).
//
// У каждого праздника:
//   date(year) → Date (местная полночь) первого дня праздника в этом году — или массив дат
//     (у праздников по хиджре их бывает 0, 1 или 2 за год);
//   days — сколько дней длится (открытка показывает «Сегодня праздник» все эти дни);
//   name — название на изучаемом языке, ru — по-русски;
//   greet — поздравление на изучаемом языке, greetRu — его перевод, tr — транслитерация (для арабского);
//   note — коротко о традиции; fx — анимация (snow, confetti, petals, stars, leaves, lanterns, hearts);
//   deco — эмодзи-украшения открытки; bg — два цвета фона.
//
// Плавающие даты считаются: Пасха западная (Григорианская пасхалия) и православная (Юлианская + 13 дней),
// праздники от Пасхи (Масленица/Чистый понедельник, Троица), «n-й день недели месяца» (День благодарения, Адвент),
// исламские праздники — по календарю Умм аль-Кура (Intl), а если браузер его не знает — по табличному хиджрийскому календарю.

const D = (y, m, d) => new Date(y, m - 1, d);
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const fixed = (m, d) => y => D(y, m, d);
const fromEaster = (easter, n) => y => addDays(easter(y), n);

// ---------- Пасха ----------
// Католическая/протестантская Пасха (алгоритм Мееуса — Джонса — Бутчера)
export function westernEaster(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return D(y, month, day);
}

// Православная Пасха: дата по юлианскому календарю (алгоритм Мееуса) + 13 дней (верно для 1900–2099)
export function orthodoxEaster(y) {
  const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  return addDays(D(y, month, day), 13);
}

// n-й день недели (0 — воскресенье) месяца; n = -1 — последний
export function nthWeekday(y, m, weekday, n) {
  if (n < 0) { const last = D(y, m + 1, 0); return addDays(last, -((last.getDay() - weekday + 7) % 7)); }
  const first = D(y, m, 1);
  return addDays(first, (weekday - first.getDay() + 7) % 7 + 7 * (n - 1));
}

// Первое воскресенье Адвента: четвёртое воскресенье перед Рождеством (27 ноября — 3 декабря)
export const firstAdvent = y => { const xmas = D(y, 12, 25); return addDays(xmas, -((xmas.getDay() || 7) + 21)); };

// ---------- Хиджра ----------
// Табличный (арифметический) хиджрийский календарь: запасной вариант, ошибается не больше чем на 1–2 дня
export function tabularHijriToDate(hy, hm, hd) {
  const jd = hd + Math.ceil(29.5 * (hm - 1)) + (hy - 1) * 354 + Math.floor((3 + 11 * hy) / 30) + 1948439.5 - 1;
  return fromJd(jd);
}
function fromJd(jd) {
  const ms = (jd - 2440587.5) * 864e5, u = new Date(ms);
  return D(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate());
}

let umalqura;
function hijriParts(date) {
  if (umalqura === undefined) {
    try {
      const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
      umalqura = /islamic/.test(f.resolvedOptions().calendar) ? f : null;
    } catch { umalqura = null; }
  }
  if (!umalqura) return null;
  const p = {};
  for (const { type, value } of umalqura.formatToParts(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))) p[type] = value;
  const y = parseInt(p.year ?? p.relatedYear, 10);
  return { y, m: +p.month, d: +p.day };
}

// Даты (григорианские) дня hd месяца hm хиджры, которые приходятся на григорианский год y
export function hijriAllInYear(y, hm, hd) {
  // Хиджрийский год короче на ~11 дней: в григорианском году может быть 0, 1 или (редко) 2 таких дня — берём первый
  const out = [];
  const guessHy = Math.floor((y - 622) * 33 / 32);
  for (let hy = guessHy - 1; hy <= guessHy + 2; hy++) {
    let date = tabularHijriToDate(hy, hm, hd);
    const exact = hijriParts(date);
    if (exact) { // уточняем по Умм аль-Кура: сдвигаемся, пока не совпадёт
      for (let shift = -3; shift <= 3; shift++) {
        const c = addDays(date, shift), p = hijriParts(c);
        if (p.y === hy && p.m === hm && p.d === hd) { date = c; break; }
      }
    }
    if (date.getFullYear() === y) out.push(date);
  }
  return out.sort((a, b) => a - b);
}
// Первая такая дата в году
export const hijriInYear = (y, hm, hd) => hijriAllInYear(y, hm, hd)[0] || null;
// Для календаря — все даты: раз в ~33 года праздник случается в одном году дважды
const hijri = (m, d) => y => hijriAllInYear(y, m, d);

// ---------- Календари ----------
const NEW_YEAR_BG = ['#173a6b', '#0d1f3c'], XMAS_BG = ['#9b1c24', '#5e0f15'], SPRING_BG = ['#e8f6d8', '#a9dc8a'];
const EID_BG = ['#0f4c45', '#0a2b33'], AUTUMN_BG = ['#c2571a', '#6e2a0d'], FLAG_GR = ['#0d5eaf', '#08386b'], FLAG_TR = ['#c8102e', '#7c0a1c'];

export const HOLIDAYS = {
  en: [
    { id: 'new-year', date: fixed(1, 1), name: "New Year's Day", ru: 'Новый год', greet: 'Happy New Year!', greetRu: 'С Новым годом!',
      note: 'В полночь поют «Auld Lang Syne» — старую шотландскую песню о дружбе, а в Лондоне смотрят салют над Темзой у колеса London Eye.', fx: 'stars', deco: ['🎆', '🥂', '✨'], bg: NEW_YEAR_BG },
    { id: 'valentine', date: fixed(2, 14), name: "Valentine's Day", ru: 'День святого Валентина', greet: 'Happy Valentine’s Day!', greetRu: 'С Днём святого Валентина!',
      note: 'В Британии валентинки традиционно отправляют анонимно и подписывают просто: «From your Valentine» — «От твоего Валентина».', fx: 'hearts', deco: ['💌', '🌹', '💘'], bg: ['#d8345f', '#7d1238'] },
    { id: 'st-patrick', date: fixed(3, 17), name: "St Patrick's Day", ru: 'День святого Патрика', greet: 'Happy St Patrick’s Day!', greetRu: 'С Днём святого Патрика!',
      note: 'Праздник покровителя Ирландии: всё вокруг зелёное, на одежду прикалывают трилистник, по улицам идут парады — от Дублина до Нью-Йорка.', fx: 'leaves', deco: ['☘️', '🎩', '🌈'], bg: ['#1c8a43', '#0b4a22'] },
    { id: 'mothering-sunday', date: fromEaster(westernEaster, -21), name: 'Mothering Sunday', ru: 'День матери в Британии', greet: 'Happy Mother’s Day!', greetRu: 'С Днём матери!',
      note: 'В Британии День матери — за три недели до Пасхи. Мамам дарят цветы и открытки, а дети пекут симнел-кейк — фруктовый пирог с марципаном.', fx: 'petals', deco: ['💐', '💝', '🌷'], bg: ['#f3a6c0', '#b24a78'] },
    { id: 'easter', date: fromEaster(westernEaster, 0), days: 2, name: 'Easter', ru: 'Пасха', greet: 'Happy Easter!', greetRu: 'Счастливой Пасхи!',
      note: 'Детям прячут в саду шоколадные яйца — это egg hunt, «охота за яйцами», а на завтрак едят hot cross buns, булочки с крестом.', fx: 'petals', deco: ['🐣', '🥚', '🌷'], bg: SPRING_BG, light: true },
    { id: 'july-4', date: fixed(7, 4), name: 'Independence Day', ru: 'День независимости США', greet: 'Happy Fourth of July!', greetRu: 'С Четвёртым июля!',
      note: 'Главный праздник США: пикники с барбекю, парады и фейерверки в честь Декларации независимости 1776 года.', fx: 'stars', deco: ['🎆', '🇺🇸', '🌭'], bg: ['#1f3a8a', '#7a1020'] },
    { id: 'halloween', date: fixed(10, 31), name: 'Halloween', ru: 'Хэллоуин', greet: 'Trick or treat! Happy Halloween!', greetRu: 'Сладость или гадость! Весёлого Хэллоуина!',
      note: 'Из тыкв вырезают фонари — jack-o’-lanterns, а дети в костюмах ходят по домам и просят сладости.', fx: 'leaves', deco: ['🎃', '👻', '🦇'], bg: ['#ef7a1a', '#2b1238'] },
    { id: 'bonfire-night', date: fixed(11, 5), name: 'Bonfire Night', ru: 'Ночь костров', greet: 'Remember, remember the fifth of November!', greetRu: 'Помни, помни пятое ноября!',
      note: 'Британцы жгут костры и запускают фейерверки в память о раскрытом «Пороховом заговоре» Гая Фокса в 1605 году.', fx: 'stars', deco: ['🎇', '🔥', '🎆'], bg: ['#3b1d5e', '#140b24'] },
    { id: 'thanksgiving', date: y => nthWeekday(y, 11, 4, 4), name: 'Thanksgiving', ru: 'День благодарения', greet: 'Happy Thanksgiving!', greetRu: 'С Днём благодарения!',
      note: 'В четвёртый четверг ноября американцы собираются всей семьёй за индейкой с клюквенным соусом и тыквенным пирогом и говорят, за что благодарны.', fx: 'leaves', deco: ['🦃', '🥧', '🍂'], bg: AUTUMN_BG },
    { id: 'christmas', date: fixed(12, 25), days: 2, name: 'Christmas', ru: 'Рождество', greet: 'Merry Christmas!', greetRu: 'Счастливого Рождества!',
      note: 'Подарки находят утром в чулках у камина, на обед — индейка и рождественский пудинг, а хлопушки-крекеры прячут бумажные короны и шутки.', fx: 'snow', deco: ['🎄', '🎁', '⭐'], bg: XMAS_BG }
  ],
  de: [
    { id: 'neujahr', date: fixed(1, 1), name: 'Neujahr', ru: 'Новый год', greet: 'Prosit Neujahr! Frohes neues Jahr!', greetRu: 'С Новым годом! Счастливого нового года!',
      note: 'В полночь чокаются шампанским и дарят друг другу на счастье трубочиста, клевер и марципановую свинку — Glücksschwein.', fx: 'stars', deco: ['🎆', '🍀', '🐷'], bg: NEW_YEAR_BG },
    { id: 'rosenmontag', date: fromEaster(westernEaster, -48), name: 'Rosenmontag', ru: 'Розовый понедельник (карнавал)', greet: 'Helau! Alaaf!', greetRu: 'Хелау! Алааф! — карнавальные кличи',
      note: 'Кульминация карнавала (в Австрии — Fasching): в Кёльне кричат «Alaaf!», в Майнце и Дюссельдорфе — «Helau!», а с повозок в толпу летят конфеты.', fx: 'confetti', deco: ['🎭', '🤡', '🎉'], bg: ['#e23b7a', '#4b2ab0'] },
    { id: 'ostern', date: fromEaster(westernEaster, 0), days: 2, name: 'Ostern', ru: 'Пасха', greet: 'Frohe Ostern!', greetRu: 'Счастливой Пасхи!',
      note: 'Пасхальный заяц — Osterhase — прячет крашеные яйца, а ветки в вазе украшают яйцами-подвесками: это Osterstrauch.', fx: 'petals', deco: ['🐰', '🥚', '🌷'], bg: SPRING_BG, light: true },
    { id: 'pfingsten', date: fromEaster(westernEaster, 49), days: 2, name: 'Pfingsten', ru: 'Троица (Пятидесятница)', greet: 'Frohe Pfingsten!', greetRu: 'Счастливой Троицы!',
      note: 'Через 50 дней после Пасхи — два выходных дня. В деревнях Австрии и Баварии выбирают «Pfingstochs» — самого нарядного быка, украшенного цветами.', fx: 'petals', deco: ['🕊️', '🌿', '🌼'], bg: ['#f6e7a6', '#9cc36b'], light: true },
    { id: 'einheit', date: fixed(10, 3), name: 'Tag der Deutschen Einheit', ru: 'День германского единства', greet: 'Einen schönen Tag der Deutschen Einheit!', greetRu: 'Хорошего Дня германского единства!',
      note: '3 октября 1990 года ФРГ и ГДР стали одной страной. Праздничные гуляния каждый год проходят в новой земле.', fx: 'confetti', deco: ['🇩🇪', '🎉', '🕊️'], bg: ['#2b2b2b', '#b8001f'] },
    { id: 'nationalfeiertag', date: fixed(10, 26), name: 'Österreichischer Nationalfeiertag', ru: 'Национальный праздник Австрии', greet: 'Einen schönen Nationalfeiertag!', greetRu: 'С Национальным праздником!',
      note: '26 октября 1955 года Австрия провозгласила вечный нейтралитет. В Вене на площади Хельденплац выставляют военную технику, а музеи открыты бесплатно.', fx: 'leaves', deco: ['🇦🇹', '🏔️', '🍂'], bg: ['#c8102e', '#7a0a1c'] },
    { id: 'martinstag', date: fixed(11, 11), name: 'Martinstag', ru: 'День святого Мартина', greet: 'Laterne, Laterne, Sonne, Mond und Sterne!', greetRu: 'Фонарик, фонарик, солнце, месяц и звёзды! (детская песенка)',
      note: 'Дети с самодельными фонариками идут шествием и поют песни, а на ужин — запечённый гусь, Martinsgans.', fx: 'lanterns', deco: ['🏮', '🪿', '🌙'], bg: ['#3a2a6b', '#141030'] },
    { id: 'advent', date: firstAdvent, name: '1. Advent', ru: 'Первое воскресенье Адвента', greet: 'Einen schönen ersten Advent!', greetRu: 'Хорошего первого Адвента!',
      note: 'На венке из еловых веток четыре свечи: каждое воскресенье до Рождества зажигают ещё одну. Открываются рождественские ярмарки — Weihnachtsmärkte.', fx: 'snow', deco: ['🕯️', '🌲', '⭐'], bg: ['#1f5e3a', '#0d2e1c'] },
    { id: 'nikolaus', date: fixed(12, 6), name: 'Nikolaustag', ru: 'День святого Николая', greet: 'Schönen Nikolaustag!', greetRu: 'Доброго Николина дня!',
      note: 'Накануне дети чистят сапоги и выставляют их за дверь, а утром находят в них орехи, мандарины и шоколад. В Австрии с Николаем ходит страшный Крампус.', fx: 'snow', deco: ['🎅', '🥾', '🍊'], bg: XMAS_BG },
    { id: 'weihnachten', date: fixed(12, 24), days: 3, name: 'Weihnachten', ru: 'Рождество', greet: 'Frohe Weihnachten!', greetRu: 'Счастливого Рождества!',
      note: 'Главный вечер — сочельник, Heiligabend, 24 декабря: наряжают ёлку, поют «Stille Nacht» (её сочинили в Австрии в 1818 году) и открывают подарки.', fx: 'snow', deco: ['🎄', '🎁', '⭐'], bg: XMAS_BG },
    { id: 'silvester', date: fixed(12, 31), name: 'Silvester', ru: 'Канун Нового года', greet: 'Guten Rutsch ins neue Jahr!', greetRu: 'Удачно «проскользнуть» в новый год!',
      note: 'По телевизору обязательно показывают скетч «Dinner for One», в Вене танцуют вальс «На прекрасном голубом Дунае», а в полночь — фейерверки.', fx: 'stars', deco: ['🎆', '🍾', '🍀'], bg: NEW_YEAR_BG }
  ],
  el: [
    { id: 'protochronia', date: fixed(1, 1), name: 'Πρωτοχρονιά', ru: 'Новый год', greet: 'Καλή χρονιά! Χρόνια πολλά!', greetRu: 'Хорошего года! Многая лета!',
      note: 'Режут василопиту — пирог святого Василия с запечённой монетой: кому достанется кусок с монетой, тому весь год везёт.', fx: 'stars', deco: ['🎆', '🥧', '🪙'], bg: NEW_YEAR_BG },
    { id: 'theofania', date: fixed(1, 6), name: 'Θεοφάνεια', ru: 'Богоявление (Крещение)', greet: 'Καλά Φώτα!', greetRu: 'Светлого Крещения! (букв. «Хороших Огней!»)',
      note: 'Священник бросает крест в море, реку или озеро, а смельчаки ныряют за ним в зимнюю воду: кто достанет — будет счастлив весь год.', fx: 'snow', deco: ['✝️', '🌊', '🕊️'], bg: FLAG_GR },
    { id: 'kathara-deftera', date: fromEaster(orthodoxEaster, -48), name: 'Καθαρά Δευτέρα', ru: 'Чистый понедельник', greet: 'Καλή Σαρακοστή!', greetRu: 'Доброго поста!',
      note: 'Первый день Великого поста: вся Греция выходит на холмы запускать воздушных змеев и ест постное — лагану, халву и тарамосалату.', fx: 'confetti', deco: ['🪁', '🫓', '🌤️'], bg: ['#5bb8ef', '#1b6fb0'] },
    { id: '25-martiou', date: fixed(3, 25), name: '25η Μαρτίου', ru: 'День независимости и Благовещение', greet: 'Χρόνια πολλά, Ελλάδα!', greetRu: 'С праздником, Греция! (букв. «Многая лета, Греция!»)',
      note: 'В 1821 году началась борьба за независимость от Османской империи. Школьники в национальных костюмах идут парадом, а на обед едят жареную треску со скордалией.', fx: 'confetti', deco: ['🇬🇷', '🎉', '🕊️'], bg: FLAG_GR },
    { id: 'pascha', date: fromEaster(orthodoxEaster, 0), days: 2, name: 'Πάσχα', ru: 'Пасха', greet: 'Χριστός Ανέστη! Καλό Πάσχα!', greetRu: 'Христос воскресе! Счастливой Пасхи!',
      note: 'В полночь со свечами выходят из церкви, отвечают «Αληθώς Ανέστη!» — «Воистину воскресе!», бьются красными яйцами, а утром жарят ягнёнка на вертеле.', fx: 'petals', deco: ['🕯️', '🥚', '🌸'], bg: ['#f7d7d0', '#c33b2e'], light: true },
    { id: 'protomagia', date: fixed(5, 1), name: 'Πρωτομαγιά', ru: 'Первое мая', greet: 'Καλό μήνα και καλή άνοιξη!', greetRu: 'Хорошего месяца и доброй весны!',
      note: 'Едут за город и плетут из полевых цветов майский венок — μαγιάτικο στεφάνι, — который вешают на дверь до самого лета.', fx: 'petals', deco: ['💐', '🌼', '🌿'], bg: SPRING_BG, light: true },
    { id: 'agiou-pnevmatos', date: fromEaster(orthodoxEaster, 50), name: 'Αγίου Πνεύματος', ru: 'День Святого Духа', greet: 'Χρόνια πολλά!', greetRu: 'Многая лета! (С праздником!)',
      note: 'Понедельник после Троицы — выходной: для многих греков это первая поездка на море в сезоне.', fx: 'petals', deco: ['🕊️', '🏖️', '🌿'], bg: ['#8fd3f4', '#2a7ab8'] },
    { id: 'dekapentavgoustos', date: fixed(8, 15), name: 'Δεκαπενταύγουστος', ru: 'Успение Богородицы', greet: 'Χρόνια πολλά! Καλή Παναγιά!', greetRu: 'Многая лета! С праздником Богородицы!',
      note: 'Главный летний праздник: острова Тинос и Парос полны паломников, а в деревнях до утра гуляют на панигирях — праздниках с музыкой и танцами.', fx: 'stars', deco: ['🕯️', '💃', '🌊'], bg: ['#1aa0c8', '#0b4a7a'] },
    { id: 'ochi', date: fixed(10, 28), name: 'Επέτειος του Όχι', ru: 'День «Охи» («Нет»)', greet: 'Χρόνια πολλά! Ζήτω η Ελλάδα!', greetRu: 'С праздником! Да здравствует Греция!',
      note: '28 октября 1940 года Греция ответила «Όχι!» — «Нет!» — на ультиматум Муссолини. Улицы в бело-голубых флагах, по ним идут школьные парады.', fx: 'confetti', deco: ['🇬🇷', '🎺', '🕊️'], bg: FLAG_GR },
    { id: 'agios-nikolaos', date: fixed(12, 6), name: 'Αγίου Νικολάου', ru: 'День святого Николая', greet: 'Χρόνια πολλά στους εορτάζοντες!', greetRu: 'Многая лета всем именинникам!',
      note: 'Николай — покровитель моряков, и корабли в портах украшают флагами. Именины празднует пол-Греции: Νίκος, Νικόλαος, Νικολέτα, Νίκη…', fx: 'snow', deco: ['⛵', '⚓', '🎂'], bg: ['#2a6fb0', '#0d2f5c'] },
    { id: 'christougenna', date: fixed(12, 25), days: 2, name: 'Χριστούγεννα', ru: 'Рождество', greet: 'Καλά Χριστούγεννα!', greetRu: 'Счастливого Рождества!',
      note: 'Кроме ёлки, на островах украшают огоньками кораблик — καραβάκι, — а дети ходят по домам с треугольником и поют колядки — κάλαντα.', fx: 'snow', deco: ['🎄', '⛵', '⭐'], bg: XMAS_BG }
  ],
  tr: [
    { id: 'yilbasi', date: fixed(1, 1), name: 'Yılbaşı', ru: 'Новый год', greet: 'Yeni yılınız kutlu olsun! Mutlu yıllar!', greetRu: 'С Новым годом! Счастливых лет!',
      note: 'В полночь смотрят салют над Босфором, а в подарок на удачу часто дарят что-нибудь красное.', fx: 'stars', deco: ['🎆', '🎁', '✨'], bg: NEW_YEAR_BG },
    { id: 'ramazan', date: hijri(9, 1), name: 'Ramazan', ru: 'Начало месяца Рамазан', greet: 'Hayırlı Ramazanlar!', greetRu: 'Благословенного Рамазана!',
      note: 'Месяц поста: перед рассветом ночной барабанщик — davulcu — будит к сахуру, а вечером ифтар начинается с фиников и свежей пиде.', fx: 'lanterns', deco: ['🌙', '🏮', '🕌'], bg: EID_BG },
    { id: 'ramazan-bayrami', date: hijri(10, 1), days: 3, name: 'Ramazan Bayramı', ru: 'Рамазан-байрам (Праздник сладостей)', greet: 'Ramazan Bayramınız mübarek olsun!', greetRu: 'Благословенного Рамазан-байрама!',
      note: 'Его ещё называют Şeker Bayramı — Праздник сладостей: младшие целуют руку старшим, а детям дарят конфеты и денежку.', fx: 'confetti', deco: ['🍬', '🌙', '🍭'], bg: EID_BG },
    { id: '23-nisan', date: fixed(4, 23), name: '23 Nisan', ru: 'День национального суверенитета и детей', greet: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı kutlu olsun!', greetRu: 'С Днём национального суверенитета и детей 23 апреля!',
      note: 'В 1920 году открылся Великое национальное собрание Турции, а Ататюрк подарил этот день детям: школьники выступают на концертах и «управляют» страной.', fx: 'confetti', deco: ['🎈', '🇹🇷', '🧒'], bg: FLAG_TR },
    { id: 'hidrellez', date: fixed(5, 6), name: 'Hıdrellez', ru: 'Хыдырэллез — праздник весны', greet: 'Hıdrellez’iniz kutlu olsun!', greetRu: 'С праздником Хыдырэллез!',
      note: 'Ночью загадывают желание, записывают его и вешают на ветку розового куста, а утром прыгают через костёр — на здоровье и счастье.', fx: 'petals', deco: ['🌹', '🔥', '🌿'], bg: ['#f3b6c4', '#a0305a'], light: true },
    { id: '19-mayis', date: fixed(5, 19), name: '19 Mayıs', ru: 'День памяти Ататюрка, молодёжи и спорта', greet: '19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı kutlu olsun!', greetRu: 'С Днём памяти Ататюрка, молодёжи и спорта 19 мая!',
      note: 'В 1919 году Ататюрк высадился в Самсуне, и началась Война за независимость. Молодёжь устраивает спортивные праздники на стадионах.', fx: 'confetti', deco: ['🏃', '🇹🇷', '⚽'], bg: FLAG_TR },
    { id: 'kurban-bayrami', date: hijri(12, 10), days: 4, name: 'Kurban Bayramı', ru: 'Курбан-байрам', greet: 'Kurban Bayramınız mübarek olsun!', greetRu: 'Благословенного Курбан-байрама!',
      note: 'Праздник жертвоприношения: мясо делят на три части — для семьи, для родных и соседей и для тех, кто нуждается. Четыре дня ходят в гости к старшим.', fx: 'stars', deco: ['🐑', '🌙', '🕌'], bg: EID_BG },
    { id: '30-agustos', date: fixed(8, 30), name: 'Zafer Bayramı', ru: 'День Победы', greet: '30 Ağustos Zafer Bayramı kutlu olsun!', greetRu: 'С Днём Победы 30 августа!',
      note: 'В 1922 году победой при Думлупынаре закончилась Война за независимость. Страну украшают флаги, проходят парады.', fx: 'confetti', deco: ['🇹🇷', '🎖️', '🎉'], bg: FLAG_TR },
    { id: 'cumhuriyet', date: fixed(10, 29), name: 'Cumhuriyet Bayramı', ru: 'День Республики', greet: 'Cumhuriyet Bayramımız kutlu olsun!', greetRu: 'С Днём Республики!',
      note: '29 октября 1923 года Турция стала республикой. Вечером — факельные шествия и фейерверки, на домах — огромные флаги.', fx: 'stars', deco: ['🇹🇷', '🎆', '🎉'], bg: FLAG_TR }
  ],
  ar: [
    { id: 'eid-alumm', date: fixed(3, 21), name: 'عيد الأم', tr: 'ʿīd al-umm', ru: 'День матери', greet: 'عيد أم سعيد!', greetTr: 'ʿīd umm saʿīd!', greetRu: 'С Днём матери!',
      note: 'В Египте, Сирии, Ливане, Иордании и многих других арабских странах День матери отмечают 21 марта — в первый день весны.', fx: 'petals', deco: ['💐', '💝', '🌷'], bg: ['#f3a6c0', '#b24a78'] },
    { id: 'ramadan', date: hijri(9, 1), name: 'رمضان', tr: 'ramaḍān', ru: 'Начало месяца Рамадан', greet: 'رمضان كريم!', greetTr: 'ramaḍān karīm!', greetRu: 'Щедрого Рамадана!',
      note: 'Улицы украшают фонарями фанус. Пост длится от рассвета до заката, и вечерний ифтар по обычаю начинают с фиников и воды. На поздравление отвечают: «الله أكرم» — «Аллах щедрее».', fx: 'lanterns', deco: ['🌙', '🏮', '🕌'], bg: EID_BG },
    { id: 'eid-alfitr', date: hijri(10, 1), days: 3, name: 'عيد الفطر', tr: 'ʿīd al-fiṭr', ru: 'Ураза-байрам (Праздник разговения)', greet: 'عيد مبارك! كل عام وأنتم بخير', greetTr: 'ʿīd mubārak! kull ʿām wa-antum bi-khayr', greetRu: 'Благословенного праздника! Пусть каждый год вы будете в благополучии!',
      note: 'Конец Рамадана: утренняя праздничная молитва, новая одежда, печенье маамуль с финиками, а детям дарят деньги — ʿīdiyya.', fx: 'confetti', deco: ['🌙', '🍪', '✨'], bg: EID_BG },
    { id: 'eid-aladha', date: hijri(12, 10), days: 4, name: 'عيد الأضحى', tr: 'ʿīd al-aḍḥā', ru: 'Курбан-байрам (Праздник жертвоприношения)', greet: 'عيد أضحى مبارك!', greetTr: 'ʿīd aḍḥā mubārak!', greetRu: 'Благословенного Праздника жертвоприношения!',
      note: 'Праздник в память о жертве пророка Ибрахима, в дни хаджа в Мекку. Мясо жертвенного животного делят с родными, соседями и бедными.', fx: 'stars', deco: ['🐑', '🕋', '🌙'], bg: EID_BG },
    { id: 'hijri-new-year', date: hijri(1, 1), name: 'رأس السنة الهجرية', tr: 'raʾs as-sana al-hijriyya', ru: 'Новый год по хиджре', greet: 'سنة هجرية سعيدة!', greetTr: 'sana hijriyya saʿīda!', greetRu: 'Счастливого нового года по хиджре!',
      note: 'Исламский календарь ведёт отсчёт от переселения пророка Мухаммада из Мекки в Медину в 622 году. Год лунный — на 11 дней короче нашего.', fx: 'stars', deco: ['🌙', '⭐', '📜'], bg: ['#20305c', '#0b1430'] },
    { id: 'mawlid', date: hijri(3, 12), name: 'المولد النبوي', tr: 'al-mawlid an-nabawī', ru: 'Мавлид — день рождения пророка', greet: 'كل عام وأنتم بخير!', greetTr: 'kull ʿām wa-antum bi-khayr!', greetRu: 'Пусть каждый год вы будете в благополучии!',
      note: 'В Египте в этот день покупают сладости «халават аль-мулид» и сахарных кукол-невест, в Марокко и Сирии читают стихи о пророке.', fx: 'lanterns', deco: ['🌙', '🍬', '🕌'], bg: ['#2b6b4e', '#0f3324'] }
  ],
  krc: [
    { id: 'dzhangy-dzhyl', date: fixed(1, 1), name: 'Джангы джыл', ru: 'Новый год', greet: 'Джангы джыл бла!', greetRu: 'С Новым годом!',
      note: 'В новогоднюю ночь семьи в Карачае и Балкарии наряжают нарат терек — ёлку, на столе хычины и айран, а в полночь все поздравляют друг друга и желают: «Джангы джыл насыблы болсун!» — «Пусть новый год будет счастливым!»', fx: 'snow', deco: ['🎄', '🏔️', '✨'], bg: NEW_YEAR_BG },
    { id: 'malkar-revival', date: fixed(3, 28), name: 'Малкъар халкъны тирилген кюню', ru: 'День возрождения балкарского народа', greet: 'Байрамыгъыз бла!', greetRu: 'С праздником!',
      note: '28 марта 1957 года балкарцы смогли вернуться домой после 13 лет депортации. В Кабардино-Балкарии это выходной: на площадях играют къобуз и гармонь, танцуют тепсеу.', fx: 'petals', deco: ['🏔️', '🌷', '🪗'], bg: ['#3d8a5f', '#174a32'] },
    { id: 'karachay-revival', date: fixed(5, 3), name: 'Къарачай халкъны тирилген кюню', ru: 'День возрождения карачаевского народа', greet: 'Байрамыгъыз бла!', greetRu: 'С праздником!',
      note: '3 мая 1957 года карачаевцам разрешили вернуться на родину после депортации. В Карачаево-Черкесии это выходной: праздничные концерты, скачки и хычины на каждом столе.', fx: 'petals', deco: ['🏔️', '🐎', '🌼'], bg: ['#3d8a5f', '#174a32'] },
    { id: 'oraza-bayram', date: hijri(10, 1), days: 3, name: 'Ораза байрам', ru: 'Ураза-байрам', greet: 'Ораза байрамыгъыз бла!', greetRu: 'С праздником Ураза-байрам!',
      note: 'Конец месяца поста — ораза. Утром идут в мечеть, потом ходят в гости к старшим, а на столе — хычины, айран и сладости.', fx: 'lanterns', deco: ['🌙', '🫓', '🕌'], bg: EID_BG },
    { id: 'kurman-bayram', date: hijri(12, 10), days: 3, name: 'Къурман байрам', ru: 'Курбан-байрам', greet: 'Къурман байрамыгъыз бла!', greetRu: 'С праздником Курбан-байрам!',
      note: 'Праздник жертвоприношения: мясо барашка делят с соседями, родными и теми, кому трудно, — так никто не остаётся без угощения.', fx: 'stars', deco: ['🐑', '🌙', '🏔️'], bg: EID_BG }
  ]
};

// ---------- Ближайший праздник ----------
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const DAY = 864e5;
const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);

// Все праздники языка, которые идут сейчас или впереди: [{ h, start, end, daysLeft, today }] по порядку
export function upcoming(lang, now = new Date()) {
  const list = HOLIDAYS[lang] || [];
  const out = [];
  for (const y of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) {
    for (const h of list) {
      for (const start of [].concat(h.date(y) || [])) {
        const end = addDays(start, (h.days || 1) - 1);
        const left = daysBetween(now, start);
        if (daysBetween(now, end) < 0) continue;
        out.push({ h, start, end, year: y, daysLeft: Math.max(0, left), today: left <= 0, day: left <= 0 ? 1 - left : 0 });
      }
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// Ближайший праздник (идущий сегодня — в первую очередь)
export const nextHoliday = (lang, now = new Date()) => upcoming(lang, now)[0] || null;

// «Сегодня», «Завтра», «Через 5 дней»
export function whenText(n) {
  if (n.today) return n.h.days > 1 ? `Праздник идёт — ${n.day}-й день из ${n.h.days}` : 'Сегодня праздник!';
  if (n.daysLeft === 1) return 'Завтра';
  const d = n.daysLeft, w = d % 10 === 1 && d % 100 !== 11 ? 'день' : [2, 3, 4].includes(d % 10) && ![12, 13, 14].includes(d % 100) ? 'дня' : 'дней';
  return `Через ${d} ${w}`;
}

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const dateText = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
