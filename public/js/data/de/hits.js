// Популярные песни на немецком за последние ~50 лет: 10 карточек (песни, которые уже есть на полке
// «Песни и стихи» — «99 Luftballons», «Atemlos», — здесь не повторяются).
// Песни защищены авторским правом: в карточке — одна-две строки для разбора с переводом, полностью — по ссылке.
// yt — id официального видео на YouTube (найдено и проверено в ноябре 2026); если его нет, ссылка ведёт на поиск.
export const HITS_INTRO = 'Немецкие хиты с 1984 по 2014 год: Австрия и Германия, рок, поп и хип-хоп. Припевы этих песен знает вся Германия — их поют на стадионах и в караоке.';

export const HITS = [
  { id: 'de-hit-maenner', yt: 'QvUxi7X6lBg', audio: true, title: 'Männer', ru: 'Мужчины', artist: 'Herbert Grönemeyer', year: 1984, level: 'B1',
    desc: 'Прорыв Грёнемайера с альбома «4630 Bochum». Ироничный список того, какие бывают мужчины — и сильные, и ранимые. Почти каждая строка начинается со слова Männer.',
    phrases: [
      { text: 'Wann ist ein Mann ein Mann?', tr: 'Когда мужчина — настоящий мужчина?', note: 'wann — «когда» (в вопросе). Порядок слов в вопросе: вопросительное слово + глагол + подлежащее.' },
      { text: 'Männer nehmen in den Arm', tr: 'Мужчины обнимают', note: 'in den Arm nehmen — «обнять» (букв. «взять в руку»). Männer — мн. ч. от der Mann.' }
    ] },
  { id: 'de-hit-amadeus', title: 'Rock Me Amadeus', ru: 'Зажги меня, Амадей', artist: 'Falco', year: 1985, level: 'B1', yt: 'cVikZ8Oe_XA',
    desc: 'Австриец Фалько рассказывает о Моцарте как о рок-звезде своего времени. Единственная песня на немецком, ставшая № 1 в американском Billboard Hot 100.',
    phrases: [
      { text: 'Er war ein Punker und er lebte in der großen Stadt', tr: 'Он был панком и жил в большом городе', note: 'war, lebte — прошедшее время Präteritum (от sein и leben). in der großen Stadt — дательный падеж после in (где?).' },
      { text: 'Rock me, Amadeus', tr: 'Зажги меня, Амадей', note: 'Припев по-английски — Фалько смешивает языки, как многие австрийские поп-музыканты.' }
    ] },
  { id: 'de-hit-freiheit', yt: 'agKE1TuUOuM', title: 'Freiheit', ru: 'Свобода', artist: 'Marius Müller-Westernhagen', year: 1989, level: 'A2',
    desc: 'Песня вышла незадолго до падения Берлинской стены, и концертная версия 1990 года стала гимном объединения Германии. Медленная, с ясным произношением.',
    phrases: [
      { text: 'Freiheit, Freiheit ist die einzige, die fehlt', tr: 'Свобода — свобода единственное, чего не хватает', note: 'fehlen — «не хватать, отсутствовать». die Freiheit — женский род, отсюда die einzige.' }
    ] },
  { id: 'de-hit-du-hast', title: 'Du hast', ru: 'Ты (меня) / Ты ненавидишь', artist: 'Rammstein', year: 1997, level: 'A2', yt: 'W3q8Od5qJio',
    desc: 'Самая известная песня Rammstein в мире. Построена на игре слов: du hast («у тебя есть / ты (сделал)») звучит так же, как du hasst («ты ненавидишь»). Текст пародирует свадебную клятву.',
    phrases: [
      { text: 'Du hast mich gefragt und ich hab nichts gesagt', tr: 'Ты меня спросил(а), а я ничего не сказал', note: 'Perfekt: hast … gefragt, hab(e) … gesagt — разговорное прошедшее время. В песнях часто hab вместо habe.' },
      { text: 'Willst du bis der Tod euch scheidet…', tr: 'Хочешь ли ты, пока смерть не разлучит вас…', note: 'Формула из свадебной клятвы. bis — «пока не, до тех пор пока».' }
    ] },
  { id: 'de-hit-kompliment', yt: 'C4uXGzFZjqw', title: 'Ein Kompliment', ru: 'Комплимент', artist: 'Sportfreunde Stiller', year: 2002, level: 'B1',
    desc: 'Признание в любви от мюнхенской инди-группы с альбома «Die gute Seite». Через несколько лет снова попала в чарты в «Unplugged»-версии и стала классикой свадеб.',
    phrases: [
      { text: 'Wenn man so will, bist du das Ziel einer langen Reise', tr: 'Если угодно, ты — цель долгого путешествия', note: 'wenn man so will — «если можно так сказать». После придаточного с wenn глагол bist стоит перед подлежащим. einer langen Reise — родительный падеж.' }
    ] },
  { id: 'de-hit-welle', title: 'Perfekte Welle', ru: 'Идеальная волна', artist: 'Juli', year: 2004, level: 'A2', yt: 'ad8ukI7Z-b8',
    desc: 'Дебютный хит группы из Гиссена — летняя песня о том, чтобы поймать свой момент. После цунами в Индийском океане в декабре 2004-го её на время перестали ставить на радио.',
    phrases: [
      { text: 'Das ist die perfekte Welle, das ist der perfekte Tag', tr: 'Это идеальная волна, это идеальный день', note: 'Удобная пара для родов: die Welle (ж. р.) → die perfekte, der Tag (м. р.) → der perfekte.' }
    ] },
  { id: 'de-hit-das-beste', title: 'Das Beste', ru: 'Самое лучшее', artist: 'Silbermond', year: 2006, level: 'A2', yt: 'LyYAQHDMqfA',
    desc: 'Баллада группы из Баутцена (Саксония), одна из самых популярных песен о любви на немецком. Её часто ставят на свадьбах.',
    phrases: [
      { text: 'Du bist das Beste, was mir je passiert ist', tr: 'Ты — лучшее, что со мной когда-либо случалось', note: 'das Beste, was… — «лучшее, что…»: после das Beste, das Alles и т. п. ставится was, а не das. je — «когда-либо». passieren в Perfekt с sein: ist passiert.' }
    ] },
  { id: 'de-hit-haus-am-see', title: 'Haus am See', ru: 'Дом у озера', artist: 'Peter Fox', year: 2008, level: 'B1', appleVideo: 'https://music.apple.com/de/music-video/haus-am-see/338315139',
    desc: 'Сольный хит берлинца Петера Фокса (группа Seeed) с альбома «Stadtaffe». Мечта о простой жизни: уехать, вернуться и жить в доме у озера с большой семьёй.',
    phrases: [
      { text: 'Und am Ende der Straße steht ein Haus am See', tr: 'А в конце улицы стоит дом у озера', note: 'am Ende der Straße — «в конце улицы» (der Straße — родительный падеж). am See = an dem See: der See — «озеро», а die See — «море».' }
    ] },
  { id: 'de-hit-tage', title: 'Tage wie diese', ru: 'Такие дни, как эти', artist: 'Die Toten Hosen', year: 2012, level: 'B1', yt: 'j09hpp3AxIE',
    desc: 'Панк-группа из Дюссельдорфа записала песню о лучших днях в жизни — и она стала главным гимном стадионов, футбольных побед и праздников 2010-х.',
    phrases: [
      { text: 'An Tagen wie diesen wünscht man sich Unendlichkeit', tr: 'В такие дни, как эти, хочется бесконечности', note: 'an Tagen — «в дни» (an + дательный для дат и дней). sich etwas wünschen — «желать себе чего-то». man — безличное «хочется, желают».' }
    ] },
  { id: 'de-hit-auf-uns', yt: 'pg9k-lAM7M8', title: 'Auf uns', ru: 'За нас', artist: 'Andreas Bourani', year: 2014, level: 'A2',
    desc: 'Песня-тост, ставшая неофициальным гимном победы сборной Германии на чемпионате мира по футболу 2014 года.',
    phrases: [
      { text: 'Ein Hoch auf uns, auf dieses Leben', tr: 'Выпьем за нас, за эту жизнь', note: 'ein Hoch auf … — «ура / тост за …» (auf + винительный падеж): ein Hoch auf dich! — «за тебя!».' }
    ] }
];

// Песни Австрии: 10 известных австрийских песен с 1976 по 2015 год — Austropop, диалект и современный инди.
// Многие поются на австрийских диалектах: в разборе — как фраза звучит на литературном немецком.
// Песни защищены авторским правом: только название или одна строка с переводом, целиком — по ссылкам.
// yt — запись на YouTube, найдена в ноябре 2026.
export const HIT_GROUPS = [{
  id: 'at', title: 'Песни Австрии',
  intro: 'Austropop и не только: песни, которые в Австрии знает каждый. Многие из них на диалекте — рядом показано, как это сказать на обычном немецком.',
  hits: [
    { id: 'de-at-schifoan', yt: '2yrnAewUAU4', audio: true, title: 'Schifoan', ru: 'Кататься на лыжах', artist: 'Wolfgang Ambros', year: 1976, level: 'B1',
      desc: 'Неофициальный гимн австрийских горнолыжников: о радости съехать с горы по свежему снегу. Каждую зиму звучит на всех курортах Альп.',
      phrases: [
        { text: 'Schifoan', tr: 'Кататься на лыжах', note: 'Диалектное произношение слова Skifahren: sch вместо s, oa вместо ah. В песне ещё есть слово leiwand — по-венски «классный, отличный».' }
      ] },
    { id: 'de-at-kommissar', yt: '8-bgiiTxhzM', title: 'Der Kommissar', ru: 'Комиссар', artist: 'Falco', year: 1981, level: 'B1',
      desc: 'Первый большой хит Фалько: рэп по-немецки задолго до немецкого хип-хопа, с венским сленгом и английскими вставками. Песня стала хитом во многих странах Европы.',
      phrases: [
        { text: 'Drah di net um', tr: 'Не оборачивайся', note: 'Венский диалект: на литературном немецком — Dreh dich nicht um. drah = dreh, di = dich, net = nicht. Sich umdrehen — «оборачиваться».' }
      ] },
    { id: 'de-at-new-york', yt: '6TYP2i47kQ8', audio: true, appleVideo: 'https://music.apple.com/at/music-video/ich-war-noch-niemals-in-new-york/1180208930', title: 'Ich war noch niemals in New York', ru: 'Я никогда не был в Нью-Йорке', artist: 'Udo Jürgens', year: 1982, level: 'A2',
      desc: 'Песня каринтийца Удо Юргенса о мужчине, который вышел за сигаретами и вдруг задумался о несбывшихся мечтах. По его песням поставили мюзикл и сняли фильм с тем же названием.',
      phrases: [
        { text: 'Ich war noch niemals in New York', tr: 'Я никогда ещё не был в Нью-Йорке', note: 'noch niemals — «ещё ни разу». war — прошедшее время Präteritum от sein: с глаголом sein так говорят и в разговоре.' }
      ] },
    { id: 'de-at-fuerstenfeld', yt: 'FpRmP0XUVcA', title: 'Fürstenfeld', ru: 'Фюрстенфельд', artist: 'STS', year: 1984, level: 'B1',
      desc: 'Трио STS из Штирии поёт о парне из маленького города, которому плохо в большой Вене: всё чужое, и он хочет домой. Песня о тоске по дому, которую знает вся Австрия.',
      phrases: [
        { text: 'I wü ham nach Fürstenfeld', tr: 'Я хочу домой, в Фюрстенфельд', note: 'Штирийский диалект: Ich will heim nach Fürstenfeld. I = ich, wü = will, ham = heim («домой»). Fürstenfeld — городок в Штирии.' }
      ] },
    { id: 'de-at-bankueberfall', yt: 'rXUlmP5MvnE', title: 'Ba-Ba-Banküberfall', ru: 'О-о-ограбление банка', artist: 'Erste Allgemeine Verunsicherung', year: 1985, level: 'B1',
      desc: 'Шутливая песня группы EAV о неудачливом грабителе банка. EAV — мастера пародий и игры слов: даже название группы пародирует название страховой компании.',
      phrases: [
        { text: 'Das Böse ist immer und überall', tr: 'Зло всегда и повсюду', note: 'das Böse — «зло» (прилагательное böse стало существительным). Строка из припева стала поговоркой.' }
      ] },
    { id: 'de-at-austria', yt: 'wANQRC4GO8E', title: 'I Am from Austria', ru: 'Я из Австрии', artist: 'Rainhard Fendrich', year: 1989, level: 'B1',
      desc: 'Признание в любви к родине — с открытыми глазами на её недостатки. Песню называют «вторым неофициальным гимном» Австрии: её поют на стадионах и праздниках.',
      phrases: [
        { text: 'I Am from Austria', tr: 'Я из Австрии', note: 'Название по-английски, а сама песня — на венском немецком. Austria — латинское и английское имя Австрии, по-немецки Österreich.' }
      ] },
    { id: 'de-at-weit-weg', yt: 'PF3tGEp9dkc', audio: true, title: 'Weit, weit weg', ru: 'Далеко-далеко', artist: 'Hubert von Goisern', year: 1994, level: 'A2',
      desc: 'Тихая песня о тоске по любимому человеку, который далеко, от музыканта из Бад-Гойзерна, который соединяет альпийскую народную музыку с роком. Одна из самых любимых баллад Австрии.',
      phrases: [
        { text: 'Weit, weit weg', tr: 'Далеко-далеко', note: 'weit — «далеко, широко», weg — «прочь, далеко». Повтор слова усиливает смысл, как в русском «далеко-далеко».' }
      ] },
    { id: 'de-at-ich-lebe', yt: '6zkIkpBP1hM', title: 'Ich lebe', ru: 'Я живу', artist: 'Christina Stürmer', year: 2003, level: 'A2',
      desc: 'Дебютный сингл певицы, которая заняла второе место в телешоу «Starmania». Песня стала № 1 в Австрии, а сама Штурмер стала самой успешной австрийской поп-певицей своего поколения.',
      phrases: [
        { text: 'Ich lebe', tr: 'Я живу', note: 'Простое настоящее время: ich lebe, du lebst, er lebt. Песня написана на литературном немецком — её легко понять уже на A2.' }
      ] },
    { id: 'de-at-bologna', yt: 'sBPgpqjd9y0', audio: true, appleVideo: 'https://music.apple.com/at/music-video/bologna-live/1444339531', title: 'Bologna', ru: 'Болонья', artist: 'Wanda', year: 2014, level: 'B1',
      desc: 'Хит венской группы Wanda, вернувшей моду на Austropop. Весёлая, немного хаотичная песня с итальянскими словечками — её хором подпевают на всех концертах группы.',
      phrases: [
        { text: 'Amore', tr: 'Любовь (итал.)', note: 'Итальянское слово — визитная карточка группы Wanda, оно звучит во многих их песнях. По-немецки — die Liebe.' }
      ] },
    { id: 'de-at-ham-kummst', yt: 'zB62P0nqWHI', audio: true, title: 'Ham kummst', ru: 'Придёшь домой', artist: 'Seiler und Speer', year: 2015, level: 'B2',
      desc: 'Дуэт комиков Кристофера Зайлера и Бернхарда Шпеера спел её на нижнеавстрийском диалекте, и песня стала одним из самых больших австрийских хитов 2015 года.',
      phrases: [
        { text: 'Ham kummst', tr: 'Придёшь домой', note: 'Диалект Нижней Австрии: на литературном немецком — Heim kommst (du). ham = heim («домой»), kummst = kommst.' }
      ] }
  ]
}];
