// Турецкие народные песни и стихи: 10 самых известных (A0–B1). Формат как у греческих и немецких песен:
// в начале — цитата для разбора (у народных песен и старинных стихов, которые давно стали общественным
// достоянием, — строфа; у песни Ашыка Вейселя, защищённой авторским правом, — две строки), дальше —
// рассказ о песне на простом турецком, написанный для Лингвы, перевод под спойлером, пересказ (summary),
// ссылки (links), иллюстрация (art) и свой набор слов (set → SONG_SETS, подключается в dictionary.js).
// У народных песен много вариантов текста: приведён самый распространённый.
export const TEXTS = [
  {
    id: 'tr-song-dandini', yt: '5FwpMmFsaQc', art: 'tr-dandini', set: 'song_tr_dandini', level: 'A0', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Dandini Dandini Dastana',
    note: 'Самая известная турецкая колыбельная (ninni), народная, автор неизвестен. Разбор: dandini, dastana — слова-«качалки» без особого смысла, под них качают колыбель; dana — телёнок, danalar — телята; girmiş — зашли (форма на -miş: «говорят, зашли»); bostan — огород, бахча; kov — гони (повелительное от kovmak); bostancı — огородник; yemesin — пусть не ест; lahana — капуста, lahanayı — капусту (винительный падеж).',
    summary: 'Телята забрались в огород. Огородник, прогони телёнка, пусть не ест капусту! Ничего страшного в колыбельной не происходит: под мерное «дандини-дандини» мама качает колыбель (beşik), а ребёнок засыпает. Эту колыбельную знают во всей Турции, её поют уже много поколений, и у неё есть десятки продолжений: в одних про телят, в других про то, что малыш вырастет и станет большим (пересказ для Лингвы).',
    links: [
      { href: 'https://tr.wikipedia.org/wiki/Ninni', label: 'о турецких колыбельных, Википедия (тур.)' }
    ],
    translation: `Дандини, дандини, дастана,
телята забрались в огород.
Прогони, огородник, телёнка,
пусть не ест капусту.

Это колыбельная. Мамы поют колыбельные малышам. Малыш лежит в колыбели, мама качает колыбель и поёт песню.

В колыбельной есть телята. Телята заходят в огород. В огороде растёт капуста. Огородник прогоняет телят.

Эта колыбельная очень старая. Никто не знает её автора. В Турции все знают эту колыбельную.`,
    body: `Dandini dandini dastana,
Danalar girmiş bostana.
Kov bostancı danayı,
Yemesin lahanayı.

Bu bir ninni. Anneler bebeklere ninni söyler. Bebek beşikte yatar, anne beşiği sallar ve şarkı söyler.

Ninnide danalar var. Danalar bostana giriyor. Bostanda lahana var. Bostancı danaları kovuyor.

Bu ninni çok eski. Kimse yazarını bilmiyor. Türkiye'de herkes bu ninniyi biliyor.`
  },
  {
    id: 'tr-song-yag', yt: 'IZehSmunvcA', art: 'tr-yag', set: 'song_tr_yag', level: 'A1', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Yağ Satarım, Bal Satarım',
    note: 'Народная детская песенка-игра. Текст в разных городах поётся по-разному, поэтому приведены только две первые строки, которые одинаковы везде. Разбор: yağ — масло; bal — мёд; satarım — продаю (широкое время от satmak: «я продаю, обычно продаю»); usta — мастер, хозяин; ustam — мой мастер; ölmüş — умер (говорят, -miş); ben satarım — я (теперь) продаю.',
    summary: 'Маленький продавец ходит по кругу и поёт: «Продаю масло, продаю мёд, мой хозяин умер — теперь продаю я». Это игра вроде нашего «Кольцо-кольцо» и «Платочка»: дети садятся в круг, водящий идёт снаружи с платком, незаметно кладёт его кому-нибудь за спину и бежит. Кто нашёл платок, гонится за водящим; если водящий успел сесть на свободное место, водить теперь тому, кто остался с платком. В Турции эту игру знают все, от детского сада до бабушек (пересказ для Лингвы).',
    links: [
      { href: 'https://www.bethsnotesplus.com/2020/07/yag-satarim-bal-satarim.html', label: 'ноты и правила игры (англ.)' }
    ],
    translation: `Продаю масло, продаю мёд,
мой мастер умер, теперь продаю я.

Это детская игра и песня. Дети садятся на землю и делают круг. У одного ребёнка в руке платок. Он ходит вокруг круга и поёт песню.

Потом он оставляет платок за спиной у друга. Друг берёт платок и бежит. Первый ребёнок тоже бежит. Если он быстро садится на свободное место, он выиграл.

Дети в Турции играют в эту игру в школе, в парке и на улице.`,
    body: `Yağ satarım, bal satarım,
Ustam ölmüş, ben satarım.

Bu bir çocuk oyunu ve şarkısı. Çocuklar yere oturur ve bir daire yapar. Bir çocuğun elinde bir mendil var. O, dairenin dışında yürür ve şarkı söyler.

Sonra mendili bir arkadaşının arkasına bırakır. Arkadaşı mendili alır ve koşar. İlk çocuk da koşar. Boş yere hızlı oturursa, o kazanır.

Türkiye'de çocuklar bu oyunu okulda, parkta ve sokakta oynar.`
  },
  {
    id: 'tr-song-uskudar', yt: 'CWOrDXnnmOc', audio: true, art: 'tr-uskudar', set: 'song_tr_uskudar', level: 'A2', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Üsküdar\'a Gider İken (Kâtibim)',
    note: 'Стамбульская народная песня XIX века, автор неизвестен — общественное достояние, первый куплет приведён полностью. Разбор: Üsküdar — район Стамбула на азиатском берегу Босфора; gider iken — когда шла, по дороге; aldı da bir yağmur — вдруг пошёл дождь (букв. «дождь взял»); kâtip — писарь, секретарь, kâtibim — мой писарь; setre — длинный сюртук; etek — пола, подол; çamur — грязь; uykudan uyanmış — проснулся от сна; mahmur — сонный, томный; el — чужие люди; ne karışır — какое им дело; kolalı gömlek — накрахмаленная рубашка; yaraşır — идёт, к лицу.',
    summary: 'Девушка идёт в Ускюдар, и вдруг начинается дождь. С ней её «катип» — молодой писарь в длинном сюртуке, полы которого все в грязи. Он только проснулся, глаза ещё сонные. «Писарь мой, а я его — какое дело чужим людям? Как же ему идёт накрахмаленная рубашка!» Мелодию этой песни знают от Боснии до Индии: её поют греки, болгары, сербы, албанцы, арабы. В 1953 году американская певица Эрта Китт спела её на турецком и английском как «Uska Dara». А в 2003 году болгарский режиссёр Адела Пеева сняла фильм «Чья это песня?» — о том, как каждый народ Балкан считает эту песню своей (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/K%C3%A2tibim', label: 'песня и её варианты на Балканах, Википедия (англ.)' },
      { href: 'https://en.wikipedia.org/wiki/Whose_Is_This_Song%3F', label: 'фильм «Чья это песня?», Википедия (англ.)' }
    ],
    translation: `Когда я шла в Ускюдар, пошёл дождь,
у моего писаря длинный сюртук, подол в грязи.
Писарь проснулся, глаза у него сонные,
писарь мой, я — его, какое дело чужим?
Как идёт моему писарю накрахмаленная рубашка!

Эта песня из Стамбула. Ускюдар — район Стамбула на азиатской стороне. Девушка идёт в Ускюдар. В дороге идёт дождь. С ней её писарь. У писаря длинный сюртук, и его подол в грязи.

Девушка любит писаря. Она говорит: «Он мой, а я его. Это не дело чужих людей».

Песню знают не только в Турции. Её поют в Греции, Болгарии, Сербии и в арабских странах. У каждого народа свои слова, но мелодия одна.`,
    body: `Üsküdar'a gider iken aldı da bir yağmur,
Kâtibimin setresi uzun, eteği çamur.
Kâtip uykudan uyanmış, gözleri mahmur,
Kâtip benim, ben kâtibin, el ne karışır,
Kâtibime kolalı da gömlek ne güzel yaraşır.

Bu şarkı İstanbul'dan. Üsküdar, İstanbul'un Asya tarafında bir semt. Bir kız Üsküdar'a gidiyor. Yolda yağmur yağıyor. Kâtibi de onunla. Kâtibin setresi uzun ve eteği çamur oluyor.

Kız kâtibi seviyor. Diyor ki: "O benim, ben onun. Bu, başka insanların işi değil."

Şarkıyı sadece Türkiye'de bilmiyorlar. Yunanistan'da, Bulgaristan'da, Sırbistan'da ve Arap ülkelerinde de söylüyorlar. Her halkın kendi sözleri var, ama melodi bir.`
  },
  {
    id: 'tr-song-canakkale', yt: 'xrooopUlAG0', art: 'tr-canakkale', set: 'song_tr_canakkale', level: 'A2', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Çanakkale Türküsü',
    note: 'Народная песня-плач о битве при Чанаккале (Галлиполи, 1915), автор неизвестен — общественное достояние, первый куплет приведён полностью. Разбор: Çanakkale — город у пролива Дарданеллы; içinde — внутри, в; aynalı — зеркальный, с зеркалами; çarşı — рынок, торговые ряды (Aynalı Çarşı — «Зеркальный рынок», крытый базар в Чанаккале); ana — мама (нар.); gidiyom — иду (разговорное вместо gidiyorum); düşman — враг, düşmana karşı — против врага; of — ох; gençlik — молодость, gençliğim — моя молодость; eyvah — увы, горе.',
    summary: 'В Чанаккале есть Зеркальный рынок. «Мама, я иду против врага… Ох, молодость моя, увы!» В следующих куплетах юношу ранят, хоронят, а мать его оплакивает. В 1915 году флот Великобритании и Франции попытался прорваться через пролив Дарданеллы к Стамбулу, потом войска высадились на полуострове Галлиполи. Восемь месяцев боёв стоили обеим сторонам сотен тысяч жизней; многие турецкие солдаты были совсем юными. Сегодня эта песня звучит каждый год 18 марта, в День победы при Чанаккале и памяти павших (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/Gallipoli_campaign', label: 'Галлиполийская операция, Википедия (англ.)' },
      { href: 'https://tr.wikipedia.org/wiki/Aynal%C4%B1_%C3%87ar%C5%9F%C4%B1_(%C3%87anakkale)', label: 'Зеркальный рынок в Чанаккале, Википедия (тур.)' }
    ],
    translation: `В Чанаккале — Зеркальный рынок,
мама, я иду против врага.
Ох, молодость моя, увы!

Чанаккале — город у моря. Там есть старый рынок, его название — Зеркальный рынок.

В 1915 году в Чанаккале была большая война. Много молодых солдат пошло на войну. Многие не вернулись домой.

Эта песня грустная. Молодой солдат говорит маме: «Я иду на войну». Сегодня турки поют эту песню 18 марта и вспоминают солдат.`,
    body: `Çanakkale içinde aynalı çarşı,
Ana, ben gidiyom düşmana karşı.
Of, gençliğim eyvah!

Çanakkale deniz kenarında bir şehir. Orada eski bir çarşı var, adı Aynalı Çarşı.

1915 yılında Çanakkale'de büyük bir savaş oldu. Çok genç asker savaşa gitti. Birçoğu evine dönmedi.

Bu türkü hüzünlü. Genç bir asker annesine "Ben savaşa gidiyorum" diyor. Bugün Türkler bu türküyü 18 Mart'ta söylüyor ve askerleri anıyor.`
  },
  {
    id: 'tr-song-onbesli', yt: 'iLRip1WPQzQ', art: 'tr-onbesli', set: 'song_tr_onbesli', level: 'A1', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Hey Onbeşli',
    note: 'Народная песня из Токата времён Первой мировой войны, автор неизвестен — общественное достояние, первый куплет приведён полностью. Разбор: onbeşli — «пятнадцатилетние», по самому распространённому объяснению — юноши 1315 года рождения по османскому календарю (это 1899 год), которых совсем молодыми забрали на войну; Tokat — город на севере Анатолии; yol — дорога, yolları — его дороги; taşlı — каменистый (taş — камень, -lı — «с»); gidiyor — уходят; kız — девушка, kızların — у девушек; göz — глаз; yaşlı — заплаканный (yaş — слеза).',
    summary: 'Эй, пятнадцатилетние! Дороги Токата каменистые, юноши уходят, а у девушек глаза в слезах. В других куплетах поётся, что парни ушли и не вернулись, а их винтовки и ремни остались дома. Песня о поколении, которое Первая мировая война унесла почти целиком: в некоторых анатолийских деревнях после неё почти не осталось молодых мужчин. Песню записали в Токате, сегодня её исполняют и хоры, и рок-группы (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/List_of_anonymous_Turkish_folk_songs', label: 'турецкие народные песни, Википедия (англ.)' }
    ],
    translation: `Эй, пятнадцатилетние, пятнадцатилетние,
дороги Токата каменистые.
Пятнадцатилетние уходят,
у девушек глаза в слезах.

Токат — город в Турции. Там много гор, и дороги каменистые.

Сто лет назад была большая война. Молодые парни ушли на войну. Им было только пятнадцать, шестнадцать лет. Девушки плакали.

Эта песня грустная. Парни не вернулись. Но люди их не забыли, и они до сих пор поют эту песню.`,
    body: `Hey onbeşli, onbeşli,
Tokat yolları taşlı.
Onbeşliler gidiyor,
Kızların gözü yaşlı.

Tokat, Türkiye'de bir şehir. Orada çok dağ var ve yollar taşlı.

Yüz yıl önce büyük bir savaş vardı. Genç erkekler savaşa gitti. Onlar sadece on beş, on altı yaşındaydı. Kızlar ağladı.

Bu türkü hüzünlü. Gençler geri gelmedi. Ama insanlar onları unutmadı ve bu türküyü hâlâ söylüyorlar.`
  },
  {
    id: 'tr-song-sarigelin', yt: 'r8GG0HSPqWA', art: 'tr-sarigelin', set: 'song_tr_sarigelin', level: 'A2', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Sarı Gelin',
    note: 'Народная песня из Эрзурума; её мелодию знают в Турции, Азербайджане, Иране и Армении, у каждого народа свои слова. Общественное достояние, первый куплет приведён по турецкому варианту. Разбор: Erzurum — город на востоке Турции; çarşı pazar — рынок и базар; leylim — моя Лейли (имя девушки; ещё и припев «лейлим»); aman — ах, увы (возглас в песнях); içinde — в нём, там; bir kız gezer — гуляет одна девушка; sarı — жёлтый, светловолосый; gelin — невеста, молодая жена.',
    summary: 'На рынке Эрзурума гуляет девушка — «сары гелин», светловолосая невеста. Парень влюблён, но она недоступна: семьи против, и песня превращается в жалобу на несчастную любовь. Мелодия очень древняя, и её считают своей сразу несколько народов: в Азербайджане это «Сары гялин», в Иране — «Сари галин», в Армении — «Сари гялин» на армянском. Спорят о ней до сих пор, а поют все: в 1997 году стамбульская группа «Кардеш тюркюлер» записала её сразу на нескольких языках (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/Sari_Gelin', label: 'о песне и её вариантах, Википедия (англ.)' }
    ],
    translation: `Эрзурум, рынок и базар,
Лейли моя, ах, ах,
там гуляет девушка,
светловолосая невеста, ах!

Эрзурум — большой город на востоке Турции. Зимой там очень холодно и много снега. Рядом высокая гора Паландёкен.

На рынке гуляет красивая девушка. У неё светлые волосы. Один парень её любит. Но они не могут пожениться, и парень грустит.

Эту песню поют не только в Турции. Её знают в Азербайджане, Иране и Армении. Мелодия одна, а слова разные.`,
    body: `Erzurum çarşı pazar,
Leylim aman aman,
İçinde bir kız gezer,
Sarı gelin aman.

Erzurum, Türkiye'nin doğusunda büyük bir şehir. Kışın orada çok soğuk ve çok kar var. Yakında yüksek bir dağ var, adı Palandöken.

Çarşıda güzel bir kız geziyor. Onun saçları sarı. Bir genç onu seviyor. Ama onlar evlenemiyor ve genç üzülüyor.

Bu türküyü sadece Türkiye'de söylemiyorlar. Azerbaycan'da, İran'da ve Ermenistan'da da biliyorlar. Melodi bir, ama sözler farklı.`
  },
  {
    id: 'tr-song-yemen', yt: '3DuUoEQPa2I', art: 'tr-yemen', set: 'song_tr_yemen', level: 'B1', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Yemen Türküsü',
    note: 'Народная песня-плач о солдатах, погибших в Йемене (конец XIX — начало XX века); её считают своей Муш и Элязыг. Общественное достояние, первый куплет приведён по самому известному варианту. Разбор: hava — воздух, небо; bulut — облако; duman — дым, туман; mahle — квартал (нар. вместо mahalle); ölüm — смерть; figan — вопль, плач; el — край, земля, Yemen elleri — йеменские края; yaman — суровый, страшный; ano — вот он (диал.); gül — роза; çemen — луговая трава, gülü çemendir — «его роза — трава», то есть там не растут розы; acep (aceba) — интересно, неужели; neden — почему.',
    summary: 'В небе ни облака — откуда же этот дым? В квартале никто не умер — откуда же этот плач? Как суровы йеменские края… Ушедшие не возвращаются — почему? В конце XIX и начале XX века Османская империя посылала в Йемен тысячи солдат из Анатолии подавлять восстания. Жара, болезни и бои унесли многих, и о «Йемене» в анатолийских деревнях говорили как о месте, откуда не возвращаются. Песня — это плач матерей, сестёр и невест. Её много раз пели известные исполнители, а в последних куплетах матери сами обращаются к ушедшим сыновьям (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/Yemen_T%C3%BCrk%C3%BCs%C3%BC', label: 'о песне, Википедия (англ.)' }
    ],
    translation: `В небе нет облаков — что это за дым?
В квартале никто не умер — что это за плач?
Как суровы эти йеменские края!
Вот он, Йемен: роза его — трава.
Ушедшие не возвращаются — почему же?

Йемен — страна на юге Аравии. Больше ста лет назад он был частью Османской империи. Туда отправили много молодых солдат из Анатолии.

В Йемене было очень жарко, люди болели, и шла война. Многие солдаты не вернулись домой. Их матери, сёстры и невесты долго ждали.

Эта песня — плач. Люди спрашивают: «Почему ушедшие не возвращаются?» Сегодня это одна из самых грустных турецких песен.`,
    body: `Havada bulut yok, bu ne dumandır,
Mahlede ölüm yok, bu ne figandır,
Şu Yemen elleri ne de yamandır.
Ano Yemen'dir, gülü çemendir,
Giden gelmiyor, acep nedendir?

Yemen, Arabistan'ın güneyinde bir ülke. Yüz yıldan daha önce Osmanlı Devleti'nin bir parçasıydı. Oraya Anadolu'dan çok genç asker gönderildi.

Yemen'de hava çok sıcaktı, insanlar hastalandı ve savaş vardı. Birçok asker evine dönmedi. Anneleri, kız kardeşleri ve nişanlıları uzun yıllar bekledi.

Bu türkü bir ağıt. İnsanlar soruyor: "Gidenler neden gelmiyor?" Bugün bu, en hüzünlü Türk türkülerinden biri.`
  },
  {
    id: 'tr-song-veysel', yt: '_ykio03RSRc', art: 'tr-veysel', set: 'song_tr_veysel', level: 'A2', shelf: 'songs', topic: 'Песни', kind: 'song',
    title: 'Uzun İnce Bir Yoldayım',
    note: 'Песня народного поэта-ашыка Вейселя Шатыроглу (1894–1973). Его стихи ещё защищены авторским правом, поэтому здесь только первые две строки, полный текст — по ссылке. Разбор: uzun — длинный; ince — тонкий, узкий; yol — дорога, yoldayım — я в дороге (-da + -yım «я есть»); gidiyorum — иду, еду; gündüz — днём; gece — ночью; âşık — народный певец-поэт, играющий на сазе (и «влюблённый»).',
    summary: 'Я на длинной узкой дороге и иду по ней днём и ночью. Вся песня — это жизнь, рассказанная как путь: человек приходит в мир, как в постоялый двор с двумя дверями, входит в одну и выходит в другую, и сам не знает, где он сейчас. Ашык Вейсель в семь лет ослеп после оспы, всю жизнь ходил по деревням Анатолии с сазом и пел свои стихи. Его песни учат в школе, а «Длинную узкую дорогу» знает почти каждый житель Турции (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/A%C5%9F%C4%B1k_Veysel', label: 'Ашык Вейсель, Википедия (англ.)' },
      { href: 'https://tr.wikipedia.org/wiki/A%C5%9F%C4%B1k_Veysel', label: 'Ашык Вейсель, Википедия (тур.)' }
    ],
    translation: `Я на длинной узкой дороге,
иду днём и ночью.

Ашык Вейсель — известный народный поэт. Он родился в 1894 году в деревне около Сиваса. В семь лет он заболел и потерял зрение.

Вейсель играл на сазе и пел свои стихи. Он ходил из деревни в деревню. Люди очень любили его песни.

В этой песне жизнь — это длинная дорога. Человек идёт по ней днём и ночью. Он не знает, где начало и где конец.`,
    body: `Uzun ince bir yoldayım,
Gidiyorum gündüz gece.

Âşık Veysel ünlü bir halk şairi. 1894 yılında Sivas'ın bir köyünde doğdu. Yedi yaşında hastalandı ve gözlerini kaybetti.

Veysel saz çaldı ve kendi şiirlerini söyledi. Köyden köye gitti. İnsanlar onun türkülerini çok sevdi.

Bu türküde hayat uzun bir yol. İnsan bu yolda gündüz gece yürüyor. Başı nerede, sonu nerede, bilmiyor.`
  },
  {
    id: 'tr-poem-yunus', art: 'tr-yunus', set: 'song_tr_yunus', level: 'B1', shelf: 'songs', topic: 'Стихи', kind: 'poem',
    title: 'Gelin Tanış Olalım',
    note: 'Стихи Юнуса Эмре (около 1240–1320), суфийского поэта, одного из первых, кто писал на простом турецком языке. Общественное достояние, строфа приведена в привычной сегодня современной орфографии. Разбор: gelin — приходите (здесь не «невеста», а повелительное от gelmek); tanış — знакомый, tanış olalım — давайте познакомимся; iş — дело, işi kolay kılalım — давайте сделаем дело лёгким; sevelim — будем любить; sevilelim — будем любимы (страдательный залог); dünya — мир; kimse — никто, kimseye — никому; kalmaz — не останется.',
    summary: 'Приходите, давайте познакомимся, сделаем дело лёгким, будем любить и будем любимы — этот мир никому не останется навсегда. Юнус Эмре жил в Анатолии в XIII–XIV веках, когда учёные писали по-арабски и по-персидски, а он писал на языке простых людей, и его понимали все. Его стихи о любви к Богу и к людям поют до сих пор, а строку «Sevelim sevilelim» можно увидеть на стенах школ и на открытках. В 1991 году ЮНЕСКО объявило Международный год Юнуса Эмре (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/Yunus_Emre', label: 'Юнус Эмре, Википедия (англ.)' },
      { href: 'https://tr.wikipedia.org/wiki/Yunus_Emre', label: 'Юнус Эмре, Википедия (тур.)' }
    ],
    translation: `Приходите, давайте познакомимся,
сделаем дело лёгким,
будем любить и будем любимы:
этот мир никому не останется.

Юнус Эмре — один из первых турецких поэтов. Он жил больше семисот лет назад в Анатолии.

В то время многие поэты писали на арабском и персидском языках. Но Юнус писал на простом турецком языке. Поэтому все люди его понимали.

В этом стихотворении Юнус говорит: «Жизнь короткая. Давайте любить друг друга». Сегодня эти слова знает каждый турок.`,
    body: `Gelin tanış olalım,
İşi kolay kılalım,
Sevelim sevilelim,
Bu dünya kimseye kalmaz.

Yunus Emre ilk Türk şairlerinden biri. Yedi yüz yıldan daha önce Anadolu'da yaşadı.

O zaman birçok şair Arapça ve Farsça yazıyordu. Ama Yunus basit bir Türkçe ile yazdı. Bu yüzden bütün insanlar onu anladı.

Bu şiirde Yunus diyor ki: "Hayat kısa. Birbirimizi sevelim." Bugün bu sözleri her Türk biliyor.`
  },
  {
    id: 'tr-poem-karacaoglan', art: 'tr-karacaoglan', set: 'song_tr_karacaoglan', level: 'B1', shelf: 'songs', topic: 'Стихи', kind: 'poem',
    title: 'İncecikten Bir Kar Yağar',
    note: 'Стихи Караджаоглана, народного поэта-ашыка XVII века из Чукуровы (юг Анатолии). Общественное достояние, первая строфа приведена полностью; стихи поют как песню. Разбор: incecikten — тихонько, мелко-мелко (от ince «тонкий»); kar yağar — идёт снег; tozar — метёт, вьётся пылью; Elif — женское имя и название первой буквы арабского алфавита (ا), прямой и тонкой; diye — словно говоря, со словами; deli gönül — безумное сердце; abdal — странствующий дервиш, бродяга; gezer — бродит.',
    summary: 'Мелко-мелко падает снег и вьётся, повторяя «Элиф, Элиф». Безумное сердце стало бродягой-дервишем и бродит, повторяя «Элиф, Элиф». Элиф — имя любимой девушки, а ещё первая буква арабского алфавита, тонкая и прямая, как стройная красавица. Караджаоглан кочевал с туркменскими племенами по горам Тавра и пел о любви, о горных пастбищах и о разлуке. Его стихи — одни из самых любимых в Турции, их поют под саз до сих пор (пересказ для Лингвы).',
    links: [
      { href: 'https://en.wikipedia.org/wiki/Karacao%C4%9Flan', label: 'Караджаоглан, Википедия (англ.)' },
      { href: 'https://tr.wikipedia.org/wiki/Karacao%C4%9Flan', label: 'Караджаоглан, Википедия (тур.)' }
    ],
    translation: `Мелко-мелко падает снег,
вьётся, повторяя: «Элиф, Элиф».
Безумное сердце стало бродягой,
бродит, повторяя: «Элиф, Элиф».

Караджаоглан — народный поэт. Он жил четыреста лет назад на юге Турции. Он не жил в одном городе: он ездил с кочевниками по горам.

Караджаоглан писал стихи о любви, о горах и о природе. Он играл на сазе.

Элиф — это имя девушки. Это ещё и первая буква арабского алфавита. Буква тонкая и прямая, как красивая девушка. Поэт любит Элиф, и снег тоже говорит её имя.`,
    body: `İncecikten bir kar yağar,
Tozar Elif Elif diye.
Deli gönül abdal olmuş,
Gezer Elif Elif diye.

Karacaoğlan bir halk şairi. Dört yüz yıl önce Türkiye'nin güneyinde yaşadı. Bir şehirde oturmadı, göçebelerle dağlarda gezdi.

Karacaoğlan aşk, dağlar ve doğa hakkında şiirler yazdı. Saz çaldı.

Elif bir kız adı. Arap alfabesinin ilk harfi de Elif. Bu harf ince ve düz, güzel bir kız gibi. Şair Elif'i seviyor, kar da onun adını söylüyor.`
  }
];

// Наборы слов из песен (формат как в dictionary.js: «слово|перевод»)
export const SONG_SETS = {
  song_tr_dandini: { title: 'Колыбельная «Dandini»', desc: 'Колыбель, огород, телята и капуста', words: `ninni|колыбельная
beşik|колыбель
bebek|малыш, младенец; кукла
anne|мама
sallamak|качать
uyumak|спать, засыпать
dana|телёнок
inek|корова
bostan|огород, бахча
bostancı|огородник
lahana|капуста
kovmak|гнать, прогонять
girmek|входить
yemek|есть; еда
şarkı|песня
söylemek|говорить; петь (şarkı söylemek)
eski|старый
yazar|автор, писатель
herkes|все, каждый
kimse|никто
bilmek|знать
yatmak|лежать; ложиться спать` },
  song_tr_yag: { title: 'Песня-игра «Yağ satarım»', desc: 'Масло, мёд, рынок и детская игра', words: `yağ|масло; жир
bal|мёд
satmak|продавать
almak|брать; покупать
usta|мастер, хозяин
ölmek|умирать
oyun|игра
oynamak|играть
çocuk|ребёнок
daire|круг; квартира
mendil|платок
oturmak|сидеть, садиться
koşmak|бежать
yürümek|идти, ходить пешком
bırakmak|оставлять
arka|спина; задняя сторона
dış|внешняя сторона (dışında — снаружи)
boş|пустой, свободный
hızlı|быстрый; быстро
kazanmak|выигрывать; зарабатывать
okul|школа
sokak|улица
arkadaş|друг` },
  song_tr_uskudar: { title: 'Песня «Üsküdar\'a gider iken»', desc: 'Стамбул, дождь, одежда и любовь', words: `gitmek|идти, ехать
yağmur|дождь
yağmak|идти (о дожде, снеге)
kâtip|писарь, секретарь
setre|сюртук (устар.)
etek|подол, пола; юбка
çamur|грязь
uyku|сон
uyanmak|просыпаться
göz|глаз
mahmur|сонный, томный
el|рука; чужие люди, народ
karışmak|вмешиваться
gömlek|рубашка
kolalı|накрахмаленный
yaraşmak|идти, быть к лицу
güzel|красивый; хорошо
semt|район (города)
taraf|сторона
yol|дорога
uzun|длинный
sevmek|любить
iş|дело, работа
halk|народ
melodi|мелодия` },
  song_tr_canakkale: { title: 'Песня «Çanakkale içinde»', desc: 'Война, память, мама и молодость', words: `ayna|зеркало
aynalı|зеркальный, с зеркалами
çarşı|рынок, торговые ряды
ana|мать (нар.)
düşman|враг
karşı|против; напротив
gençlik|молодость
genç|молодой; юноша
eyvah|увы, горе
deniz|море
kenar|край, берег
şehir|город
savaş|война
asker|солдат
ev|дом
dönmek|возвращаться
türkü|народная песня
hüzünlü|грустный, печальный
anmak|вспоминать, поминать
yıl|год
büyük|большой
birçok|многие` },
  song_tr_onbesli: { title: 'Песня «Hey Onbeşli»', desc: 'Дорога, камни, слёзы и проводы', words: `on beş|пятнадцать
onbeşli|«пятнадцатилетний» (призывник 1315 года рождения)
taş|камень
taşlı|каменистый
yaş|слеза; возраст
yaşlı|заплаканный; пожилой
kız|девушка; дочь
ağlamak|плакать
dağ|гора
erkek|мужчина; парень
geri|назад
gelmek|приходить
unutmak|забывать
hâlâ|до сих пор, всё ещё
önce|раньше; назад (yüz yıl önce — сто лет назад)
yüz|сто; лицо
sadece|только
insan|человек
hey|эй
on altı|шестнадцать
gitmek|идти, уходить
vardı|был, было (прош. от var)` },
  song_tr_sarigelin: { title: 'Песня «Sarı Gelin»', desc: 'Невеста, базар, зима и несчастная любовь', words: `sarı|жёлтый; светловолосый
gelin|невеста, молодая жена
pazar|базар; воскресенье
gezmek|гулять, бродить
aman|ах, увы (в песнях); пощада
saç|волосы
doğu|восток
kış|зима
soğuk|холодный
kar|снег
yüksek|высокий
evlenmek|жениться, выходить замуж
üzülmek|огорчаться, грустить
sevgili|любимый, любимая
güzel|красивый
söz|слово
farklı|разный, другой
yakın|близкий; рядом (yakında)
kız|девушка
genç|молодой; юноша
aşk|любовь
çarşı|рынок, торговые ряды` },
  song_tr_yemen: { title: 'Песня «Yemen Türküsü»', desc: 'Небо, дым, плач и далёкая земля', words: `hava|воздух; погода; небо
bulut|облако
duman|дым; туман
mahalle|квартал, район
ölüm|смерть
figan|вопль, плач (устар.)
yaman|суровый, страшный
gül|роза
çemen|луговая трава
neden|почему
sıcak|жаркий, горячий
hastalanmak|заболевать
göndermek|посылать, отправлять
beklemek|ждать
ağıt|плач, причитание по умершему
nişanlı|жених, невеста (помолвленные)
kız kardeş|сестра
ülke|страна
güney|юг
parça|часть, кусок
devlet|государство
sormak|спрашивать` },
  song_tr_veysel: { title: 'Песня «Uzun ince bir yoldayım»', desc: 'Дорога, жизнь, день и ночь, саз', words: `uzun|длинный
ince|тонкий, узкий
yol|дорога, путь
gündüz|день; днём
gece|ночь; ночью
âşık|народный певец-поэт; влюблённый
saz|саз (струнный инструмент)
çalmak|играть (на инструменте); воровать
şair|поэт
şiir|стихотворение, стихи
ünlü|известный, знаменитый
köy|деревня
doğmak|рождаться
kaybetmek|терять
hayat|жизнь
baş|голова; начало
son|конец; последний
yürümek|идти, ходить пешком
halk|народ
hastalanmak|заболевать
yedi|семь
kendi|свой, сам` },
  song_tr_yunus: { title: 'Стихи Юнуса Эмре', desc: 'Знакомство, любовь, мир и простой язык', words: `gelmek|приходить
tanış|знакомый
tanışmak|знакомиться
kolay|лёгкий, простой
kılmak|делать (книжн.)
sevmek|любить
sevilmek|быть любимым
dünya|мир, земля
kimse|никто
kalmak|оставаться
şair|поэт
basit|простой
anlamak|понимать
yazmak|писать
yaşamak|жить
kısa|короткий
birbiri|друг друга (birbirimizi)
söz|слово
bütün|весь, все
arapça|арабский язык
farsça|персидский язык
ilk|первый` },
  song_tr_karacaoglan: { title: 'Стихи Караджаоглана', desc: 'Снег, сердце, имя любимой и кочевья', words: `ince|тонкий
incecik|тоненький, мелкий
kar|снег
yağmak|идти (о дожде, снеге)
tozmak|пылить, виться (о снеге)
deli|безумный, сумасшедший
gönül|сердце, душа
abdal|странствующий дервиш, бродяга
gezmek|гулять, бродить
diye|говоря, словно говоря; чтобы
aşk|любовь
doğa|природа
dağ|гора
göçebe|кочевник
harf|буква
alfabe|алфавит
düz|прямой; ровный
ad|имя
hakkında|о, про
güney|юг
gibi|как, подобно
şair|поэт` }
};

// Остальные слова из песен и рассказов — в словарь, но не в наборы.
// Нужны и некоторые готовые формы, которые разбор аффиксов не найдёт сам.
export const WORDS = `
dandini|дандини (слово-качалка из колыбельной)
dastana|дастана (слово-качалка из колыбельной)
danalar|телята
girmiş|зашли (говорят; от girmek)
kov|гони, прогони (от kovmak)
yemesin|пусть не ест (от yemek)
lahanayı|капусту (от lahana)
satarım|продаю (от satmak)
ustam|мой мастер (от usta)
ölmüş|умер (говорят; от ölmek)
gider iken|когда шёл (шла)
iken|когда, в то время как
üsküdar|Ускюдар (район Стамбула на азиатском берегу)
kâtibim|мой писарь (от kâtip)
kâtibimin|моего писаря (от kâtip)
kâtibime|моему писарю (от kâtip)
kâtibin|писаря; твой писарь (от kâtip)
setresi|его сюртук (от setre)
eteği|его подол (от etek)
uykudan|от сна (от uyku)
uyanmış|проснулся (от uyanmak)
gözleri|его глаза (от göz)
yaraşır|идёт, к лицу (от yaraşmak)
karışır|вмешивается; какое дело (от karışmak)
da|и, тоже; да (в песнях — для ритма)
çanakkale|Чанаккале (город у Дарданелл)
gidiyom|иду (разг. вместо gidiyorum)
düşmana|врагу; против врага (от düşman)
gençliğim|моя молодость (от gençlik)
of|ох!
türkü|народная песня
tokat|Токат (город на севере Анатолии)
onbeşliler|пятнадцатилетние (призывники)
kızların|девушек, у девушек (от kız)
gözü|его глаз(а) (от göz)
erzurum|Эрзурум (город на востоке Турции)
leylim|моя Лейли (имя; припев в песнях)
içinde|внутри, в нём
gezer|гуляет, бродит (от gezmek)
palandöken|Паландёкен (гора у Эрзурума)
dumandır|это дым (от duman)
mahle|квартал (нар. вместо mahalle)
mahlede|в квартале (от mahalle)
figandır|это плач (от figan)
elleri|края, земли (el — край, страна)
ne de|как же (восклицание)
yamandır|суров (от yaman)
ano|вот он (диал.)
yemen|Йемен (страна на юге Аравии)
gülü|его роза (от gül)
çemendir|это трава (от çemen)
acep|неужели, интересно (нар. вместо aceba)
nedendir|почему же (от neden)
arabistan|Аравия
osmanlı|османский; Османская империя
anadolu|Анатолия
gönderildi|был отправлен (от göndermek)
yoldayım|я в дороге (от yol)
gidiyorum|я иду (от gitmek)
sivas|Сивас (город в центре Турции)
veysel|Вейсель (имя)
gelin|невеста; приходите (от gelmek)
olalım|давайте будем (от olmak)
kılalım|давайте сделаем (от kılmak)
sevelim|давайте любить (от sevmek)
sevilelim|давайте будем любимы (от sevilmek)
kalmaz|не останется (от kalmak)
birbirimizi|друг друга (от birbiri)
yunus|Юнус (имя)
emre|Эмре (имя; Юнус Эмре — поэт XIII–XIV века)
istanbul|Стамбул
ki|что (союз); который
incecikten|мелко-мелко, тихонько (от incecik)
yağar|идёт (о снеге, дожде; от yağmak)
tozar|метёт, вьётся (от tozmak)
elif|Элиф (женское имя; первая буква арабского алфавита)
karacaoğlan|Караджаоглан (народный поэт XVII века)
olmuş|стал (от olmak)
hastalandı|заболел (от hastalanmak)
gözlerini|свои глаза (от göz)
nişanlıları|их женихи и невесты (от nişanlı)
evlenemiyor|не могут пожениться (от evlenmek)
söylemiyorlar|не поют, не говорят (от söylemek)
yüz yıl|сто лет
dört yüz|четыреста
yedi yüz|семьсот
ermenistan|Армения
azerbaycan|Азербайджан
iran|Иран
yunanistan|Греция
bulgaristan|Болгария
sırbistan|Сербия
arap|араб; арабский
basit|простой
göçebelerle|с кочевниками (от göçebe)`;
