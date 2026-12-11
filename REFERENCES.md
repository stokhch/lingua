# Референсы: open-source проекты для изучения языков

Поиск по GitHub (ноябрь 2026). Звёзды — на момент поиска.

| Проект | ⭐ | Лицензия | Что это | Что взяли в Лингву |
|---|---|---|---|---|
| [ankitects/anki](https://github.com/ankitects/anki) | 33k | AGPL-3.0 (большая часть) | Эталонные карточки с интервальным повторением | Идея карточек с 4 оценками («Не помню / Трудно / Помню / Легко») и показом интервала на кнопке. Код не копировался. |
| [kantord/LibreLingo](https://github.com/kantord/LibreLingo) | 2.6k | AGPL-3.0 | Открытая платформа курсов в духе Duolingo | Подход «курс → уроки → упражнения с проверкой» для раздела грамматики. Код не копировался. |
| [LuteOrg/lute-v3](https://github.com/LuteOrg/lute-v3) | 1.6k | MIT | Чтение текстов: клик по слову → перевод, статусы слов | Механика ридера: подсветка слов по статусу, добавление слова с предложением-контекстом. |
| [simjanos-dev/LinguaCafe](https://github.com/simjanos-dev/LinguaCafe) | 1.5k | GPL-3.0 | Самостоятельно размещаемый ридер + словарь + повторения | Связка «тексты → личный словарь → повторения». Код не копировался. |
| [open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | 0.9k | MIT | Современный алгоритм повторений FSRS на TypeScript | Рассматривался как планировщик; в проекте пока свой SM-2 (`public/js/srs.js`) — FSRS можно подключить как замену. |
| [sanidhyy/duolingo-clone](https://github.com/sanidhyy/duolingo-clone) | 0.7k | MIT | Клон Duolingo на Next.js | Геймификация: XP, дневная цель, стрик. |
| [bryanjenningz/react-duolingo](https://github.com/bryanjenningz/react-duolingo) | 0.5k | MIT | Клон Duolingo на React | Вид экранов упражнений и обратной связи. |
| [FreeLanguageTools/vocabsieve](https://github.com/FreeLanguageTools/vocabsieve) | 0.6k | GPL-3.0 | «Добыча» предложений для карточек | Сохранение контекста вместе со словом. |
| [fasiha/ebisu](https://github.com/fasiha/ebisu) | 0.3k | Unlicense | Байесовский планировщик повторений | Альтернатива SM-2 на будущее. |

Итог: весь код Лингвы написан с нуля, сторонний код не включён, поэтому ограничений GPL/AGPL нет. Проект распространяется под MIT.
Название, маскот (ёжик Кирпи), тексты, словарь и упражнения — оригинальные; бренд, тексты и графика lingualeo.com не использовались.

## Источники по карачаево-балкарскому

Материалы использовались для сверки слов и правил; объяснения, упражнения и пересказы написаны для Лингвы заново, чужие тексты не копировались.

| Источник | Что сверено |
|---|---|
| А. К. Аппоев, «Русско-карачаево-балкарский разговорник» | Приветствия, вежливые формулы, родство, дни недели, числа, цвета; 20 учебных диалогов (фразы отобраны и переставлены, [karachai.ucoz.ru](https://karachai.ucoz.ru/index/russko_karachaevo_balkarskij_razgovornik_appoev_a_k/0-303)) |
| А. К. Аппоев, [«Названия частей тела человека»](https://karachai.ucoz.ru/publ/28-1-0-2084), [«Болезнь»](https://karachai.ucoz.ru/publ/28-1-0-2085), [«Больница»](https://karachai.ucoz.ru/publ/28-1-0-2086), [«Здоровье»](https://karachai.ucoz.ru/publ/28-1-0-2088) | Названия частей тела и выражения о симптомах и самочувствии в карачаево-балкарской медицинской теме. Балкарское ж передано как дж. |
| Школьный самоучитель балкарского языка | Гармония гласных, -ла/-ле, личные окончания, отрицание -ма/-ме, вопрос -мы/-ми |
| Аскер Хапчаев, «20 уроков карачаево-балкарского языка» ([karachai.ucoz.ru](https://karachai.ucoz.ru/publ/m/asker_khapchaev_20_urokov_po_karachaevo_balkarskomu_jazyku/18)) | Падежи (-нга, -ха, -а/-е и -на/-не после принадлежности), притяжательные окончания, возможность -ал/-ял, сравнение -ракъ, аффиксы -лы/-сыз/-чы/-чыкъ/-лыкъ, слова для наборов «Одежда» и «Животные» |
| Нартские сказания на [karachai.ucoz.ru](https://karachai.ucoz.ru/publ/m/obshhie_1/42_sosurka_bla_ehmegen/28-1-0-1401) | Сюжеты двух сказок о Сосуркъа; в Лингве — упрощённые пересказы со ссылкой на источник |
| Песня «Турнала» (слова — Альберт Узденов, исполнитель — Къасбот Тамбиев) | Набор слов из песни; текст песни защищён авторским правом и в проект не включён |
| «Карачаевская народная мудрость» ([rus4all.ru](https://rus4all.ru/krch/20230911/57382/Karachaevskaya-narodnaya-mudrost.html)) | 14 пословиц (нарт сёзле) с переводом; русские соответствия подобраны для Лингвы |
| Б. А. Берберов, «История и поэтика карачаево-балкарской загадки» ([Oriental Studies, 2021](https://kigiran.elpub.ru/jour/article/download/3137/2542)); Ф. Х. Гулиева (Кавказология, 2022); Б. А. Мусуков, Ф. А. Магрелова (Фундаментальные исследования, 2015) | 9 народных загадок с отгадками для текста «Элберле» и урока-игры |
| Б. А. Берберов (Oriental Studies, 2021); Ж. М. Локьяева, «Особенности жанра загадки в карачаево-балкарском фольклоре» ([Кавказология, 2022, № 3](https://www.caucasology.ru/jour/article/download/391/337)); Ф. Х. Гулиева, «Загадки как средство концептуализации окружающего мира» ([Кавказология, 2022, № 4](https://www.caucasology.ru/jour/article/download/314/261)); Б. А. Мусуков, Ф. А. Магрелова ([Фундаментальные исследования, 2015, № 2](https://s.fundamental-research.ru/pdf/2015/2-18/37912.pdf)) | ещё 50 народных загадок для текстов «Элберле: природа и хозяйство», «Элберле: человек и мудрость» и двух уроков-игр; переводы загадок из статьи Ж. М. Локьяевой сделаны для Лингвы |
| «Сказки и игры» — балкарские и карачаевские сказки (Детская литература, 1971; [elbrusoid.org](https://elbrusoid.org/upload/iblock/7ce/cw2wjqnxrp58ppfnrx087j5ysqw2w0k1.pdf)) | Сюжеты сказок «Медведь и собака», «Ненадёжный друг», «Лиса и перепёлка»; в Лингве — свои упрощённые пересказы на карачаево-балкарском |

## Экзамен на греческое гражданство (ΠΕΓΠ)

Курс «Экзамен на гражданство (ΠΕΓΠ)» (`public/js/data/el/grammar-pegp.js`) ссылается на официальные материалы МВД Греции. Банк вопросов открыт для всех, но условия перепечатки в нём не указаны, поэтому его вопросы в Лингву не копировались: тренировочные вопросы написаны заново по тем же темам.

Курс «ΠΕΓΠ: тренировка в формате экзамена» (`public/js/data/el/grammar-pegp-practice.js`) и 10 текстов темы «Экзамен на гражданство» (`public/js/data/el/library/part11.js`) тоже написаны для Лингвы: из официальных материалов взяты только формат заданий (Μέρος Α и Β, 10 вопросов аудирования, рассказ о себе и фото, пропорции 4/4/6/6) и темы разделов.

| Источник | Что взято |
|---|---|
| [exetaseis-ithageneia.ypes.gr](https://exetaseis-ithageneia.ypes.gr/) — платформа экзамена и банк вопросов (редакция ноября 2026) | Ссылки на PDF разделов: география, история, культура, институты, ответы к письменной языковой части |
| [Решение 21536/22-4-2026, ΦΕΚ Β 2319/2026](https://www.ypes.gr/wp-content/uploads/2026/04/apof21536-20260422.pdf) | Структура экзамена: разделы, число вопросов, длительность, размер банка |
| [Инструкция для кандидатов](https://exetaseis-ithageneia.ypes.gr/20240710_Odigies.pdf) | Порядок подачи заявления, пошлина |
| [Страница процедуры в реестре Mitos](https://mitos.gov.gr/index.php/%CE%94%CE%94:%CE%95%CE%BE%CE%B5%CF%84%CE%AC%CF%83%CE%B5%CE%B9%CF%82_%CE%B1%CF%80%CF%8C%CE%BA%CF%84%CE%B7%CF%83%CE%B7%CF%82_%CE%A0%CE%B9%CF%83%CF%84%CE%BF%CF%80%CE%BF%CE%B9%CE%B7%CF%84%CE%B9%CE%BA%CE%BF%CF%8D_%CE%95%CF%80%CE%AC%CF%81%CE%BA%CE%B5%CE%B9%CE%B1%CF%82_%CE%93%CE%BD%CF%8E%CF%83%CE%B5%CF%89%CE%BD_%CE%B3%CE%B9%CE%B1_%CE%A0%CE%BF%CE%BB%CE%B9%CF%84%CE%BF%CE%B3%CF%81%CE%AC%CF%86%CE%B7%CF%83%CE%B7) | Проходные баллы, обычные месяцы сессий (май и ноябрь) |

## Тест на немецкое гражданство (Einbürgerungstest)

Курс «Тест на гражданство (Einbürgerungstest)» (`public/js/data/de/grammar-einb.js`) ссылается на официальные материалы BAMF. Каталог вопросов открыт для всех, но условий перепечатки на страницах BAMF нет, поэтому его вопросы в Лингву не копировались: тренировочные вопросы написаны заново по тем же темам.

| Источник | Что взято |
|---|---|
| [BAMF: Einbürgerung](https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html) | Формат теста (33 вопроса, 60 минут, 17 верных), темы, стоимость, освобождения, экзаменационные центры (ноябрь 2026) |
| [BAMF: Gesamtfragenkatalog](https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.html) (редакция от 26.05.2025) | Размер каталога: 300 общих и 160 вопросов по землям; ссылка на PDF |
| [BAMF: Online-Testcenter](https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/OnlineTestcenter/online-testcenter-node.html) | Ссылки на тренажёр и пробный тест на oet.bamf.de |
| [§ 10 StAG](https://www.gesetze-im-internet.de/stag/__10.html) | Условия натурализации: 5 лет, B1, знание правового и общественного порядка; ускоренный путь (абз. 3) отменён |

## Тест на австрийское гражданство (Staatsbürgerschaftsprüfung)

Курс «Тест на гражданство Австрии» (`public/js/data/de/grammar-stb-at.js`) ссылается на официальные материалы Австрии и её земель. У учебников указан только копирайт, условий перепечатки нет, поэтому их вопросы в Лингву не копировались: тренировочные вопросы написаны заново по тем же темам.

| Источник | Что взято |
|---|---|
| [Staatsbürgerschaftsgesetz 1985](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10005579), §§ 10a, 11a (редакция июня 2026) | Требования к языку и знаниям, освобождения, пересдачи, путь через 6 лет с B2 |
| [Staatsbürgerschaftsprüfungs-Verordnung](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20004685) | 18 вопросов по 6 из трёх областей, варианты ответа, 2 часа, темы демократии и истории |
| [Брошюра МВД «Mein Österreich»](https://noe.gv.at/noe/Persoenliche-Ausweise-Dokumente/Bundesbroschuere.pdf) | Главы по демократии и истории Австрии, правила подсчёта баллов |
| [«Landesgeschichte Wien»](https://www.wien.gv.at/verwaltung/staatsbuergerschaft/ahs-info/pdf/landesgeschichte-wien-neu.pdf) (Stadt Wien, 03/2025) | Темы урока о Вене |
| [Учебник Бургенланда](https://burgenland.at/fileadmin/user_upload/Downloads/Abt._2/2024/StbG_Skriptum_Burgenland_2025.pdf), [страница Нижней Австрии](https://noe.gv.at/noe/Persoenliche-Ausweise-Dokumente/Lernunterlagen_fuer_die_Staatsbuergerschaften.html), [oesterreich.gv.at](https://www.oesterreich.gv.at/themen/menschen_aus_anderen_staaten/staatsbuergerschaft/1/Seite.260421.html) | Ссылки на учебники земель и условия натурализации |

## Австрия: тексты, песни и фильмы

Шестнадцать текстов об истории, культуре и литературе Австрии (`public/js/data/de/library/part5.js`) написаны для Лингвы по общедоступным сведениям (энциклопедии, сайты музеев и городов). Цитаты в них короткие и только из произведений, ставших общественным достоянием (Цвейг, Музиль). Карточки австрийских песен (`HIT_GROUPS` в `public/js/data/de/hits.js`) содержат только название или одну строку для разбора; записи на YouTube найдены поиском в ноябре 2026. Австрийские фильмы и сериалы в `public/js/data/de/videos.js` ссылаются на статьи немецкой Википедии.

## Австрия: достопримечательности

Девять карточек австрийских достопримечательностей в `public/js/data/de/landmarks.js` (Собор Святого Стефана, Мельк и Вахау, Гальштат, Зальцбург, Инсбрук, Гросглоккнер, Грац, Брегенц, Нойзидлер-Зе) написаны для Лингвы по общедоступным сведениям (энциклопедии, сайты городов и музеев). Рисунки к ним в `public/js/sights-art.js` нарисованы кодом, как и остальные: чужих фотографий нет.

## Английский: необычные места планеты

Десять текстов о необычных местах (`public/js/data/en/library/part8.js`: Уюни, Хиллиер, Памуккале, Дорога гигантов, Чжанцзяцзе, Уаитомо, Дарваза, Сокотра, Данакиль, Шондонг) написаны для Лингвы по общедоступным сведениям. Факты сверены в декабре 2026 по [оценке Сокотры МСОП](https://worldheritageoutlook.iucn.org/node/1154), статьям Википедии о [кратере Дарваза](https://en.wikipedia.org/wiki/Darvaza_gas_crater), [пещере Шондонг](https://en.wikipedia.org/wiki/Hang_S%C6%A1n_%C4%90o%C3%B2ng) и [пещере Уаитомо](https://en.wikipedia.org/wiki/Waitomo_Glowworm_Cave), а также [geology.com о Даллоле](https://geology.com/stories/13/dallol). Рисунки в `public/js/en-places-art.js` нарисованы кодом: чужих фотографий нет.

## Английский: удивительные истории медицины

Десять текстов о медицине (`public/js/data/en/library/part9.js`: сердце, кости, стетоскоп Лаэннека, пенициллин Флеминга, Флоренс Найтингейл, прививка Дженнера, лучи Рентгена, Земмельвейс и мытьё рук, Финеас Гейдж, клетки HeLa Генриетты Лакс) написаны для Лингвы по общедоступным сведениям: статьи Википедии о [Рене Лаэннеке](https://en.wikipedia.org/wiki/Ren%C3%A9_Laennec), [Эдварде Дженнере](https://en.wikipedia.org/wiki/Edward_Jenner), [Игнаце Земмельвейсе](https://en.wikipedia.org/wiki/Ignaz_Semmelweis), [Финеасе Гейдже](https://en.wikipedia.org/wiki/Phineas_Gage) и [Генриетте Лакс](https://en.wikipedia.org/wiki/Henrietta_Lacks), сайт [Нобелевского комитета](https://www.nobelprize.org/prizes/medicine/1945/summary/) и [ВОЗ об оспе](https://www.who.int/health-topics/smallpox). Рисунки в `public/js/en-medicine-art.js` нарисованы кодом: чужих фотографий нет.

## Английский: работа в IT и командная работа

Восемь текстов о работе в IT (`public/js/data/en/library/it-team.js`: первый день, стендап, баг, удалённая работа, спринт, код-ревью, дедлайн, разбор инцидента) написаны для Лингвы; персонажи и истории вымышлены. Рисунки в `public/js/en-it-art.js` нарисованы кодом: чужих картинок нет.

## Карачаево-балкарский: тексты для чтения A1–B2

Девять текстов `krc-r-*` в `public/js/data/krc/texts.js` (лошадь дедушки, дождливый день, поход к горному озеру, Джилы-Су, Голубое озеро Чирик кёл, Ахия Соттаев, ныгыш, Кайсын Кулиев, история письменности) написаны для Лингвы и требуют проверки носителем языка. Факты сверены в декабре 2026 по [статье о Голубых озёрах Кабардино-Балкарии](https://experience.tripster.ru/articles/tajny-golubyh-ozyor-kabardino-balkarii/), [статье «Гора счастья» об истории восхождений на Эльбрус](https://history.ru/read/articles/gora-schastya-istoriya-voshozhdeniy-kabardino-balkarskaya-respublika), статье Википедии о [Кайсыне Кулиеве](https://en.wikipedia.org/wiki/Kaisyn_Kuliev) и [энциклопедии «Кругосвет» о карачаево-балкарском языке](https://www.krugosvet.ru/enc/gumanitarnye_nauki/lingvistika/KARACHAEVO-BALKARSKI_YAZIK.html). Рисунки в `public/js/krc-reading-art.js` нарисованы кодом: чужих изображений нет.
