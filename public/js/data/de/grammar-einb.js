// Подготовка к тесту на немецкое гражданство — Einbürgerungstest («Leben in Deutschland»).
// Сведения о тесте сверены со страницами BAMF (раздел «Einbürgerung», страница каталога вопросов
// от 26.05.2025, Online-Testcenter) и с текстом § 10 StAG на gesetze-im-internet.de (ноябрь 2026).
// Каталог вопросов BAMF открыт для всех, но условий перепечатки на страницах BAMF нет,
// поэтому вопросы каталога в Лингву не копируются: уроки ссылаются на официальные материалы,
// а тренировочные вопросы ниже написаны для Лингвы заново по тем же темам.
// Формат уроков — как в grammar.js: theory (HTML) + exercises (choice / input).

export const EINB_LINKS = {
  info: 'https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html',
  catalog: 'https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.html',
  sample: 'https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/musterbogen_einbuergerungstest.html',
  testcenter: 'https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/OnlineTestcenter/online-testcenter-node.html',
  practice: 'https://oet.bamf.de/ords/oetut/f?p=514',
  practiceSample: 'https://oet.bamf.de/ords/oetut/f?p=512',
  law: 'https://www.gesetze-im-internet.de/stag/__10.html'
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const CATALOG_NOTE = topic => `<p class="muted">Официальные вопросы по теме «${topic}» — в ${a(EINB_LINKS.catalog, 'каталоге BAMF (Gesamtfragenkatalog)')}; тренироваться на них можно в ${a(EINB_LINKS.practice, 'онлайн-тренажёре BAMF')}. Вопросы ниже написаны для Лингвы по тем же темам, это не вопросы каталога.</p>`;

export const EINB_COURSES = [
  {
    id: 'de-einb', title: 'Тест на гражданство (Einbürgerungstest)', level: 'B1',
    lessons: [
      {
        id: 'de-einb-format', title: 'Как устроен Einbürgerungstest и где официальные материалы',
        theory: `<p>Чтобы получить немецкое гражданство (<b>die Einbürgerung</b>), по § 10 закона о гражданстве (StAG) нужно, среди прочего, <b>5 лет</b> законно жить в Германии, знать немецкий на уровне <b>B1</b> и знать «правовой и общественный порядок и условия жизни в Германии». Последнее обычно подтверждают <b>тестом на натурализацию — Einbürgerungstest</b>. Ускоренный путь через 3 года из закона убран. Сам тест проводят экзаменационные центры (<i>Prüfstellen</i>) Федерального ведомства по миграции и беженцам (<b>BAMF</b>).</p>
<p><b>Как проходит тест</b> (по данным BAMF):</p>
<ul>
<li><b>33 вопроса</b>, к каждому 4 варианта ответа, верный — один. Время — <b>60 минут</b>.</li>
<li>30 вопросов — по темам «Жизнь в демократии», «История и ответственность», «Человек и общество»; 3 вопроса — о <b>федеральной земле</b>, где вы живёте.</li>
<li>Тест сдан, если верных ответов <b>не меньше 17</b>. Если меньше — тест можно пересдать (снова платно).</li>
<li>Участие стоит <b>25 €</b>. Сама натурализация — 255 € на человека (51 € за несовершеннолетнего ребёнка, если он получает гражданство вместе с родителями).</li>
<li>Записываются в один из экзаменационных центров BAMF; где ближайшая, подскажет отдел натурализации (<i>Einbürgerungsbehörde</i>) или ведомство по делам иностранцев. Списки по землям — на странице BAMF.</li>
<li>От теста освобождает немецкий школьный аттестат, а также болезнь, инвалидность или возраст, если из-за них сдать невозможно. Решает Einbürgerungsbehörde.</li>
</ul>
<p><b>Все вопросы известны заранее.</b> Каталог BAMF (<i>Gesamtfragenkatalog</i>) — 300 общих вопросов и по 10 вопросов на каждую из 16 земель, всего 460. Для одного кандидата пул — 310 вопросов: 300 общих и 10 своей земли. Поэтому главный способ подготовки — пройти официальный каталог целиком.</p>
<p><b>Официальные источники:</b></p>
<ul>
<li>${a(EINB_LINKS.info, 'Страница BAMF о натурализации')} — условия, тест, стоимость, экзаменационные центры по землям</li>
<li>${a(EINB_LINKS.catalog, 'Каталог всех вопросов (Gesamtfragenkatalog)')} — PDF</li>
<li>${a(EINB_LINKS.sample, 'Образец теста (Musterfragebogen)')} — PDF</li>
<li>${a(EINB_LINKS.testcenter, 'Online-Testcenter BAMF')}: ${a(EINB_LINKS.practice, 'тренажёр по всему каталогу')} и ${a(EINB_LINKS.practiceSample, 'пробный тест')} (можно выбрать свою землю)</li>
<li>${a(EINB_LINKS.law, '§ 10 StAG')} — условия натурализации в законе</li>
</ul>
<p><b>Как готовиться в Лингве:</b> уроки этого курса дают основу по каждой теме и тренировку в формате теста; язык B1 закрывают курс «Уровень B1» и тексты уровня B1. Каталог BAMF иногда обновляют, поэтому перед тестом сверяйтесь с его свежей редакцией.</p>
<table><tr><td>die Einbürgerung</td><td>натурализация, получение гражданства</td></tr><tr><td>die Staatsangehörigkeit</td><td>гражданство</td></tr><tr><td>der Einbürgerungstest</td><td>тест на натурализацию</td></tr><tr><td>der Fragenkatalog</td><td>каталог вопросов</td></tr><tr><td>das Bundesland</td><td>федеральная земля</td></tr><tr><td>die Einbürgerungsbehörde</td><td>отдел натурализации</td></tr><tr><td>bestehen</td><td>сдать (экзамен)</td></tr></table>`,
        exercises: [
          { type: 'choice', q: 'Как по-немецки «гражданство»?', options: ['die Staatsangehörigkeit', 'die Einbürgerung', 'die Behörde'], a: 'die Staatsangehörigkeit' },
          { type: 'choice', q: 'Сколько вопросов в тесте?', options: ['17', '33', '60'], a: '33' },
          { type: 'choice', q: 'Сколько верных ответов нужно, чтобы сдать?', options: ['15', '17', '25'], a: '17' },
          { type: 'choice', q: 'Сколько времени на тест?', options: ['30 минут', '60 минут', '150 минут'], a: '60 минут' },
          { type: 'choice', q: 'Сколько вопросов о вашей федеральной земле?', options: ['1', '3', '10'], a: '3' },
          { type: 'choice', q: 'Кто публикует каталог вопросов?', options: ['BAMF', 'Goethe-Institut', 'Bundestag'], a: 'BAMF' },
          { type: 'choice', q: 'Сколько стоит участие в тесте?', options: ['25 €', '150 €', '255 €'], a: '25 €' },
          { type: 'choice', q: 'Какой уровень немецкого нужен для натурализации?', options: ['A2', 'B1', 'C1'], a: 'B1' },
          { type: 'choice', q: 'Сколько лет нужно прожить в Германии по общему правилу?', options: ['3', '5', '8'], a: '5' },
          { type: 'input', q: 'Тест на натурализацию: der ___test', a: 'Einbürgerungs/einbürgerungs' }
        ]
      },
      {
        id: 'de-einb-democracy', title: 'Leben in der Demokratie: Grundgesetz, Bundestag, выборы',
        theory: `<p>Самая большая тема каталога — государственное устройство и права. Основа всего — <b>Основной закон</b> (<i>das Grundgesetz</i>), вступил в силу <b>23 мая 1949</b>. Его первая статья: <i>«Die Würde des Menschen ist unantastbar»</i> — достоинство человека неприкосновенно.</p>
<table>
<tr><td>die Bundesrepublik Deutschland</td><td>демократическое, правовое, социальное и федеративное государство: <i>Demokratie, Rechtsstaat, Sozialstaat, Bundesstaat</i></td></tr>
<tr><td>der Bundestag</td><td>парламент; депутатов (<i>Abgeordnete</i>) избирают каждые <b>4 года</b>; принимает законы и избирает канцлера</td></tr>
<tr><td>der Bundesrat</td><td>представительство 16 земель; участвует в принятии законов</td></tr>
<tr><td>der Bundeskanzler / die Bundeskanzlerin</td><td>глава правительства (<i>Bundesregierung</i>); его избирает Бундестаг</td></tr>
<tr><td>der Bundespräsident</td><td>глава государства; избирает <i>Bundesversammlung</i> (Федеральное собрание) на 5 лет</td></tr>
<tr><td>das Bundesverfassungsgericht</td><td>Конституционный суд в <b>Карлсруэ</b>: проверяет, соответствуют ли законы Основному закону</td></tr>
</table>
<p><b>Разделение властей</b> (<i>Gewaltenteilung</i>): законодательная — <i>Legislative</i> (парламенты), исполнительная — <i>Exekutive</i> (правительства, ведомства), судебная — <i>Judikative</i> (суды). <b>Федерализм:</b> у каждой земли свой парламент (<i>Landtag</i>) и правительство; школы и полиция — в основном дело земель.</p>
<p><b>Выборы</b> свободные, тайные, всеобщие, равные и прямые. В Бундестаг голосуют граждане с <b>18 лет</b>; на выборах в Европарламент — с 16. У избирателя два голоса: <i>Erststimme</i> — за кандидата округа, <i>Zweitstimme</i> — за партию. Партия проходит в Бундестаг, если наберёт не меньше <b>5%</b> (<i>Fünf-Prozent-Hürde</i>). Голосовать можно и по почте (<i>Briefwahl</i>). Партию может запретить только Конституционный суд.</p>
<p><b>Основные права</b> (<i>Grundrechte</i>): равенство мужчин и женщин и всех перед законом, свобода мнений и печати (<i>Meinungs- und Pressefreiheit</i>), свобода вероисповедания, собраний, выбора профессии, неприкосновенность жилища, тайна переписки. Цензуры нет. Флаг — <b>чёрный, красный, золотой</b>; гимн — третья строфа «Песни немцев»: <i>«Einigkeit und Recht und Freiheit»</i>.</p>
<p><b>Слова из вопросов:</b> <i>Was bedeutet …?</i> — что значит …?, <i>Wer wählt …?</i> — кто избирает …?, <i>In Deutschland darf man …</i> — в Германии можно …, <i>Welches Recht gehört zu den Grundrechten?</i> — какое право относится к основным?</p>
${CATALOG_NOTE('Leben in der Demokratie')}`,
        exercises: [
          { type: 'choice', q: 'Wie heißt die Verfassung Deutschlands? (конституция)', options: ['das Grundgesetz', 'das Bürgerliche Gesetzbuch', 'die Landesverfassung', 'die Bundesordnung'], a: 'das Grundgesetz' },
          { type: 'choice', q: 'Seit wann gilt das Grundgesetz?', options: ['1919', '1949', '1961', '1990'], a: '1949' },
          { type: 'choice', q: 'Wer wählt den Bundeskanzler / die Bundeskanzlerin?', options: ['das Volk direkt', 'der Bundestag', 'der Bundesrat', 'der Bundespräsident allein'], a: 'der Bundestag' },
          { type: 'choice', q: 'Wo hat das Bundesverfassungsgericht seinen Sitz?', options: ['in Berlin', 'in Bonn', 'in Karlsruhe', 'in Frankfurt am Main'], a: 'in Karlsruhe' },
          { type: 'choice', q: 'Wie oft wird der Bundestag normalerweise gewählt?', options: ['alle 2 Jahre', 'alle 4 Jahre', 'alle 5 Jahre', 'alle 7 Jahre'], a: 'alle 4 Jahre' },
          { type: 'choice', q: 'Ab welchem Alter darf man den Bundestag wählen?', options: ['ab 16', 'ab 18', 'ab 21', 'ab 25'], a: 'ab 18' },
          { type: 'choice', q: 'Wen vertritt der Bundesrat? (кого представляет)', options: ['die Bundesländer', 'die Parteien', 'die Gewerkschaften', 'die Gemeinden'], a: 'die Bundesländer' },
          { type: 'choice', q: 'Welche Farben hat die deutsche Flagge?', options: ['Schwarz-Rot-Gold', 'Schwarz-Weiß-Rot', 'Rot-Weiß-Rot', 'Blau-Weiß-Rot'], a: 'Schwarz-Rot-Gold' },
          { type: 'choice', q: 'Was gehört zu den Grundrechten in Deutschland?', options: ['Meinungsfreiheit', 'Wahlpflicht', 'Pflicht zur Mitgliedschaft in einer Partei', 'Zensur der Presse'], a: 'Meinungsfreiheit' },
          { type: 'choice', q: 'Welche Gewalt haben die Gerichte? (какая ветвь власти)', options: ['die Legislative', 'die Exekutive', 'die Judikative', 'die Presse'], a: 'die Judikative' },
          { type: 'choice', q: 'Eine Partei kommt in den Bundestag, wenn sie mindestens … der Zweitstimmen bekommt.', options: ['3 %', '5 %', '10 %', '50 %'], a: '5 %' },
          { type: 'choice', q: 'Wer kann eine Partei in Deutschland verbieten?', options: ['der Bundeskanzler', 'die Polizei', 'das Bundesverfassungsgericht', 'der Bürgermeister'], a: 'das Bundesverfassungsgericht' },
          { type: 'input', q: '„Die Würde des Menschen ist ___.“ (неприкосновенно)', a: 'unantastbar' }
        ]
      },
      {
        id: 'de-einb-history', title: 'Geschichte und Verantwortung: от 1933 до объединения',
        theory: `<p>Вторая тема — история XX века и ответственность Германии за преступления национал-социализма. По § 10 StAG кандидат подтверждает, что признаёт особую историческую ответственность Германии, в первую очередь за защиту еврейской жизни.</p>
<table>
<tr><td>1918–1933</td><td><i>Weimarer Republik</i> — первая немецкая демократия</td></tr>
<tr><td>30.1.1933</td><td>Гитлер становится рейхсканцлером; начинается диктатура <i>Nationalsozialismus</i>: партии запрещены, нет свободы печати</td></tr>
<tr><td>9.11.1938</td><td><i>Novemberpogrome</i> — погромы: горят синагоги, нападают на евреев</td></tr>
<tr><td>1.9.1939</td><td>Нападение на Польшу — начало Второй мировой войны</td></tr>
<tr><td>1939–1945</td><td><i>Holocaust / Shoah</i>: убиты около 6 миллионов евреев Европы, а также синти и рома и другие группы</td></tr>
<tr><td>20.7.1944</td><td>Покушение на Гитлера (Штауффенберг) — символ сопротивления</td></tr>
<tr><td>8.5.1945</td><td>Конец войны в Европе; Германия поделена на 4 зоны оккупации</td></tr>
<tr><td>1949</td><td>Два государства: <i>BRD</i> (ФРГ, первый канцлер — <i>Konrad Adenauer</i>, столица Бонн) и <i>DDR</i> (ГДР, диктатура СЕПГ)</td></tr>
<tr><td>17.6.1953</td><td>Народное восстание в ГДР, подавлено советскими танками</td></tr>
<tr><td>1957</td><td><i>Römische Verträge</i>: ФРГ — среди основателей ЕЭС (сейчас ЕС)</td></tr>
<tr><td>1950–60-е</td><td><i>Wirtschaftswunder</i> — «экономическое чудо»; приезжают <i>Gastarbeiter</i> (рабочие по найму) из Италии, Турции и др.</td></tr>
<tr><td>13.8.1961</td><td>Строительство <i>Berliner Mauer</i> — Берлинской стены</td></tr>
<tr><td>1965</td><td>ФРГ и Израиль устанавливают дипломатические отношения</td></tr>
<tr><td>1989</td><td><i>Friedliche Revolution</i>: «понедельничные демонстрации» в Лейпциге («Wir sind das Volk»); <b>9.11.1989</b> — падение стены</td></tr>
<tr><td>3.10.1990</td><td><i>Wiedervereinigung</i> — объединение Германии; с тех пор это национальный праздник <i>Tag der Deutschen Einheit</i></td></tr>
</table>
<p><b>Память:</b> 27 января — день памяти жертв национал-социализма (освобождение Освенцима, 1945). В Берлине — Мемориал убитым евреям Европы; на тротуарах — <i>Stolpersteine</i>, «камни преткновения» с именами жертв. Антисемитизм и расизм несовместимы с Основным законом.</p>
${CATALOG_NOTE('Geschichte und Verantwortung')}`,
        exercises: [
          { type: 'choice', q: 'Wann kamen die Nationalsozialisten in Deutschland an die Macht?', options: ['1918', '1933', '1939', '1945'], a: '1933' },
          { type: 'choice', q: 'Was passierte am 9. November 1938?', options: ['Die Mauer fiel.', 'Synagogen brannten, Juden wurden angegriffen.', 'Das Grundgesetz trat in Kraft.', 'Der Krieg endete.'], a: 'Synagogen brannten, Juden wurden angegriffen.' },
          { type: 'choice', q: 'Wie viele Juden wurden im Holocaust ermordet? (около)', options: ['60 000', '600 000', '6 Millionen', '60 Millionen'], a: '6 Millionen' },
          { type: 'choice', q: 'Wann endete der Zweite Weltkrieg in Europa?', options: ['am 1. September 1939', 'am 8. Mai 1945', 'am 17. Juni 1953', 'am 3. Oktober 1990'], a: 'am 8. Mai 1945' },
          { type: 'choice', q: 'Wer war der erste Bundeskanzler der Bundesrepublik?', options: ['Willy Brandt', 'Konrad Adenauer', 'Helmut Kohl', 'Ludwig Erhard'], a: 'Konrad Adenauer' },
          { type: 'choice', q: 'Wann wurde die Berliner Mauer gebaut?', options: ['1949', '1953', '1961', '1989'], a: '1961' },
          { type: 'choice', q: 'Was riefen die Menschen 1989 bei den Montagsdemonstrationen?', options: ['„Wir sind das Volk!“', '„Ich bin ein Berliner!“', '„Nie wieder Krieg!“', '„Freiheit für Europa!“'], a: '„Wir sind das Volk!“' },
          { type: 'choice', q: 'Wann ist der Tag der Deutschen Einheit?', options: ['am 1. Mai', 'am 17. Juni', 'am 3. Oktober', 'am 9. November'], a: 'am 3. Oktober' },
          { type: 'choice', q: 'Was war die DDR?', options: ['ein demokratischer Staat im Westen', 'ein sozialistischer Staat mit Diktatur im Osten Deutschlands', 'ein Bundesland', 'eine Partei in Bonn'], a: 'ein sozialistischer Staat mit Diktatur im Osten Deutschlands' },
          { type: 'choice', q: 'Seit wann hat die Bundesrepublik diplomatische Beziehungen zu Israel?', options: ['1949', '1957', '1965', '1990'], a: '1965' },
          { type: 'choice', q: 'Was sind „Stolpersteine“?', options: ['Gedenksteine mit Namen von NS-Opfern', 'Reste der Berliner Mauer', 'Grenzsteine zwischen Bundesländern', 'Steine aus dem Kölner Dom'], a: 'Gedenksteine mit Namen von NS-Opfern' },
          { type: 'choice', q: 'Welche Verträge machten die Bundesrepublik 1957 zum Gründungsmitglied der EWG?', options: ['die Römischen Verträge', 'der Vertrag von Versailles', 'der Zwei-plus-Vier-Vertrag', 'der Vertrag von Lissabon'], a: 'die Römischen Verträge' },
          { type: 'input', q: 'Die Berliner Mauer fiel am 9. November ___ (год).', a: '1989' }
        ]
      },
      {
        id: 'de-einb-society', title: 'Mensch und Gesellschaft: семья, школа, работа, религия',
        theory: `<p>Третья тема — повседневная жизнь и общественные правила.</p>
<p><b>Равноправие и семья.</b> Мужчины и женщины равноправны (<i>gleichberechtigt</i>): жена может работать, иметь свой счёт и решать сама, без разрешения мужа. Брак заключают добровольно в загсе (<i>Standesamt</i>); принудительный брак — преступление. С 2017 года могут вступать в брак и однополые пары. Насилие в семье и любые телесные наказания детей запрещены: у детей есть право на воспитание без насилия.</p>
<p><b>Школа.</b> Есть обязательное школьное обучение (<i>Schulpflicht</i>); за школы в основном отвечают земли. Родители обязаны отправлять детей в школу, включая уроки плавания и экскурсии.</p>
<p><b>Религия.</b> Свобода вероисповедания: можно верить, сменить веру или не верить вовсе. Государственной церкви нет. Крупнейшие религиозные общины — христианские (католики и протестанты), также мусульмане, евреи и другие.</p>
<p><b>Социальное государство.</b> Пять видов социального страхования: <i>Krankenversicherung</i> (медицинское), <i>Pflegeversicherung</i> (по уходу), <i>Rentenversicherung</i> (пенсионное), <i>Arbeitslosenversicherung</i> (по безработице), <i>Unfallversicherung</i> (от несчастных случаев). Взносы платят работник и работодатель. Профсоюзы (<i>Gewerkschaften</i>) защищают интересы работников; есть минимальная зарплата (<i>Mindestlohn</i>).</p>
<p><b>Праздники:</b> <i>Weihnachten</i> (Рождество), <i>Ostern</i> (Пасха), <i>Pfingsten</i> (Троица), 1 мая — День труда, 3 октября — День немецкого единства. Многие работают добровольно и бесплатно (<i>Ehrenamt</i>) — в пожарной команде, спортклубе, помощи соседям.</p>
<p><b>Слова из вопросов:</b> <i>erlaubt / verboten</i> — разрешено / запрещено, <i>Was müssen Eltern …?</i> — что должны родители?, <i>freiwillig</i> — добровольно, <i>die Pflicht</i> — обязанность.</p>
${CATALOG_NOTE('Mensch und Gesellschaft')}`,
        exercises: [
          { type: 'choice', q: 'Eine Frau in Deutschland möchte arbeiten. Was gilt?', options: ['Sie braucht die Erlaubnis ihres Mannes.', 'Sie darf selbst entscheiden.', 'Sie darf nur halbtags arbeiten.', 'Sie braucht die Erlaubnis des Vaters.'], a: 'Sie darf selbst entscheiden.' },
          { type: 'choice', q: 'Wo heiratet man in Deutschland rechtsgültig? (юридически)', options: ['im Rathaus beim Bürgermeister', 'beim Standesamt', 'beim Finanzamt', 'beim Arbeitsamt'], a: 'beim Standesamt' },
          { type: 'choice', q: 'Dürfen Eltern ihr Kind schlagen?', options: ['Ja, wenn es nicht hört.', 'Nein, Kinder haben ein Recht auf gewaltfreie Erziehung.', 'Ja, aber nur zu Hause.', 'Nur der Vater darf das.'], a: 'Nein, Kinder haben ein Recht auf gewaltfreie Erziehung.' },
          { type: 'choice', q: 'Wer ist in Deutschland hauptsächlich für die Schulen zuständig?', options: ['die Bundesländer', 'die Kirchen', 'die Eltern', 'die Europäische Union'], a: 'die Bundesländer' },
          { type: 'choice', q: 'Was bedeutet Religionsfreiheit?', options: ['Jeder muss Christ sein.', 'Man darf seine Religion frei wählen oder keine haben.', 'Religion ist verboten.', 'Der Staat bestimmt die Religion.'], a: 'Man darf seine Religion frei wählen oder keine haben.' },
          { type: 'choice', q: 'Welche Versicherung gehört zur Sozialversicherung?', options: ['die Rentenversicherung', 'die Hausratversicherung', 'die Reiseversicherung', 'die Handyversicherung'], a: 'die Rentenversicherung' },
          { type: 'choice', q: 'Wer zahlt die Beiträge zur gesetzlichen Krankenversicherung von Arbeitnehmern?', options: ['nur der Staat', 'Arbeitnehmer und Arbeitgeber', 'nur der Arbeitgeber', 'die Kirche'], a: 'Arbeitnehmer und Arbeitgeber' },
          { type: 'choice', q: 'Was macht eine Gewerkschaft?', options: ['Sie vertritt die Interessen der Arbeitnehmer.', 'Sie baut Straßen.', 'Sie macht Gesetze.', 'Sie kontrolliert die Polizei.'], a: 'Sie vertritt die Interessen der Arbeitnehmer.' },
          { type: 'choice', q: 'Was ist ein Ehrenamt?', options: ['eine bezahlte Stelle im Rathaus', 'freiwillige Arbeit ohne Bezahlung', 'ein Amt in der Regierung', 'ein Titel für Ehepaare'], a: 'freiwillige Arbeit ohne Bezahlung' },
          { type: 'choice', q: 'Seit wann dürfen gleichgeschlechtliche Paare in Deutschland heiraten?', options: ['seit 1949', 'seit 1990', 'seit 2017', 'Das ist verboten.'], a: 'seit 2017' },
          { type: 'choice', q: 'Welcher Feiertag ist am 1. Mai?', options: ['Tag der Arbeit', 'Tag der Deutschen Einheit', 'Pfingsten', 'Ostern'], a: 'Tag der Arbeit' },
          { type: 'input', q: 'Alle Kinder müssen zur Schule gehen: die Schul___ (обязанность)', a: 'pflicht' }
        ]
      },
      {
        id: 'de-einb-laender', title: 'Bundesländer: 16 земель, столицы и вопросы о своей земле',
        theory: `<p>3 вопроса из 33 — о земле, где вы живёте: её герб (<i>Wappen</i>), столица (<i>Landeshauptstadt</i>), парламент (<i>Landtag</i>, в городах-землях — <i>Bürgerschaft</i> или <i>Abgeordnetenhaus</i>), глава правительства (<i>Ministerpräsident</i>, в городах-землях — бургомистр). Для каждой земли в каталоге BAMF по 10 вопросов: найдите свою землю и выучите их все.</p>
<table>
<tr><td>Baden-Württemberg</td><td>Stuttgart</td></tr>
<tr><td>Bayern</td><td>München</td></tr>
<tr><td>Berlin</td><td>город-земля, столица Германии</td></tr>
<tr><td>Brandenburg</td><td>Potsdam</td></tr>
<tr><td>Bremen</td><td>город-земля (Бремен и Бремерхафен)</td></tr>
<tr><td>Hamburg</td><td>город-земля</td></tr>
<tr><td>Hessen</td><td>Wiesbaden (не Франкфурт!)</td></tr>
<tr><td>Mecklenburg-Vorpommern</td><td>Schwerin</td></tr>
<tr><td>Niedersachsen</td><td>Hannover</td></tr>
<tr><td>Nordrhein-Westfalen</td><td>Düsseldorf (не Кёльн!)</td></tr>
<tr><td>Rheinland-Pfalz</td><td>Mainz</td></tr>
<tr><td>Saarland</td><td>Saarbrücken</td></tr>
<tr><td>Sachsen</td><td>Dresden (не Лейпциг!)</td></tr>
<tr><td>Sachsen-Anhalt</td><td>Magdeburg</td></tr>
<tr><td>Schleswig-Holstein</td><td>Kiel</td></tr>
<tr><td>Thüringen</td><td>Erfurt</td></tr>
</table>
<p><b>Ещё полезно знать:</b> города-земли (<i>Stadtstaaten</i>) — Берлин, Гамбург и Бремен. Пять «новых» земель на территории бывшей ГДР — Бранденбург, Мекленбург — Передняя Померания, Саксония, Саксония-Анхальт и Тюрингия (плюс восточная часть Берлина). Столица Германии — Берлин; до 1990 столицей ФРГ был Бонн. Германия граничит с 9 странами: Дания, Польша, Чехия, Австрия, Швейцария, Франция, Люксембург, Бельгия, Нидерланды.</p>
<p>В тренажёре BAMF можно выбрать свою землю: ${a(EINB_LINKS.practice, 'oet.bamf.de')}. Вопросы о гербах там — с картинками.</p>`,
        exercises: [
          { type: 'choice', q: 'Wie viele Bundesländer hat Deutschland?', options: ['12', '14', '16', '18'], a: '16' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Hessen?', options: ['Frankfurt am Main', 'Wiesbaden', 'Kassel', 'Darmstadt'], a: 'Wiesbaden' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Nordrhein-Westfalen?', options: ['Köln', 'Dortmund', 'Düsseldorf', 'Bonn'], a: 'Düsseldorf' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Sachsen?', options: ['Leipzig', 'Dresden', 'Chemnitz', 'Magdeburg'], a: 'Dresden' },
          { type: 'choice', q: 'Welche Stadt ist die Landeshauptstadt von Bayern?', options: ['Nürnberg', 'Augsburg', 'München', 'Stuttgart'], a: 'München' },
          { type: 'choice', q: 'Welches Bundesland ist ein Stadtstaat?', options: ['Hamburg', 'Saarland', 'Thüringen', 'Hessen'], a: 'Hamburg' },
          { type: 'choice', q: 'Welches Bundesland gehörte früher zur DDR?', options: ['Bayern', 'Thüringen', 'Saarland', 'Niedersachsen'], a: 'Thüringen' },
          { type: 'choice', q: 'Wie heißt das Parlament eines Flächenlandes (например, Баварии)?', options: ['Bundestag', 'Landtag', 'Bundesrat', 'Stadtrat'], a: 'Landtag' },
          { type: 'choice', q: 'Wer leitet die Regierung eines Bundeslandes (кроме городов-земель)?', options: ['der Bundeskanzler', 'der Ministerpräsident', 'der Bundespräsident', 'der Landrat'], a: 'der Ministerpräsident' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Schleswig-Holstein?', options: ['Lübeck', 'Kiel', 'Flensburg', 'Rostock'], a: 'Kiel' },
          { type: 'choice', q: 'An welches Land grenzt Deutschland NICHT?', options: ['Polen', 'Österreich', 'Italien', 'Dänemark'], a: 'Italien' },
          { type: 'input', q: 'Die Landeshauptstadt von Niedersachsen ist ___.', a: 'Hannover' }
        ]
      },
      {
        id: 'de-einb-language', title: 'Язык вопросов теста и немецкий B1 для натурализации',
        theory: `<p>Вопросы Einbürgerungstest написаны на немецком, перевода нет. Лексика — уровня B1, но много слов из политики и права. Отдельно нужен <b>сертификат B1</b>: подходит, например, «Deutsch-Test für Zuwanderer» (DTZ) с результатом B1 после интеграционного курса или другой экзамен уровня B1; принимают и немецкий школьный аттестат. Какие документы подходят, уточните в своей Einbürgerungsbehörde.</p>
<p><b>Как читать вопросы:</b> вопрос часто начинается с вопросительного слова, а ключ — в одном-двух словах.</p>
<table>
<tr><td>Was ist …? / Was bedeutet …?</td><td>Что такое …? / Что значит …?</td></tr>
<tr><td>Wer wählt / Wer darf …?</td><td>Кто избирает / Кто имеет право …?</td></tr>
<tr><td>Welches Recht / Welche Aussage …?</td><td>Какое право / Какое утверждение …?</td></tr>
<tr><td>Was ist in Deutschland (nicht) erlaubt?</td><td>Что в Германии (не) разрешено?</td></tr>
<tr><td>Wofür steht die Abkürzung …?</td><td>Что означает сокращение …?</td></tr>
<tr><td>zuständig sein für</td><td>отвечать за, быть ответственным</td></tr>
<tr><td>die Wahl, wählen, gewählt werden</td><td>выборы, выбирать, быть избранным</td></tr>
<tr><td>das Gesetz, das Gericht, die Behörde</td><td>закон, суд, ведомство</td></tr>
</table>
<p><b>Грамматика, которая встречается в вопросах:</b> пассив (<i>Der Bundestag <b>wird</b> alle vier Jahre <b>gewählt</b></i>), модальные глаголы (<i>darf, muss, kann</i>), придаточные с <i>wenn, dass, weil</i>, отрицание <i>nicht / kein</i> — следите за <b>NICHT</b> в вопросе! Повторить это можно в курсе «Уровень B1».</p>
<p><b>Совет:</b> «nicht» и «kein» в вопросе переворачивают ответ: «Was ist in Deutschland <i>nicht</i> erlaubt?» — ищите запрещённое.</p>`,
        exercises: [
          { type: 'choice', q: 'Der Bundestag ___ alle vier Jahre gewählt. (пассив)', options: ['wird', 'hat', 'ist', 'werden'], a: 'wird' },
          { type: 'choice', q: 'In Deutschland ___ man seine Meinung frei sagen. (можно)', options: ['darf', 'muss', 'soll', 'will'], a: 'darf' },
          { type: 'choice', q: 'Kinder ___ in Deutschland zur Schule gehen. (обязаны)', options: ['dürfen', 'müssen', 'möchten', 'können'], a: 'müssen' },
          { type: 'choice', q: '«zuständig für» значит…', options: ['ответственный за', 'против', 'вместо', 'вместе с'], a: 'ответственный за' },
          { type: 'choice', q: '«Was ist in Deutschland NICHT erlaubt?» — ищем…', options: ['то, что запрещено', 'то, что разрешено', 'то, что обязательно', 'то, что бесплатно'], a: 'то, что запрещено' },
          { type: 'choice', q: '«die Behörde» — это…', options: ['ведомство, учреждение', 'партия', 'суд', 'праздник'], a: 'ведомство, учреждение' },
          { type: 'choice', q: 'Ich möchte Deutscher werden, ___ ich hier seit sechs Jahren lebe. (потому что)', options: ['weil', 'dass', 'wenn', 'ob'], a: 'weil' },
          { type: 'choice', q: 'Wofür steht die Abkürzung „BRD“?', options: ['Bundesrepublik Deutschland', 'Bund der Regionen Deutschlands', 'Bundesrat Deutschland', 'Bürgerrecht Deutschland'], a: 'Bundesrepublik Deutschland' },
          { type: 'input', q: 'Ich habe den Test ___ (сдал: bestehen, Perfekt).', a: 'bestanden' }
        ]
      },
      {
        id: 'de-einb-probe', title: 'Пробный тест: 33 вопроса как на Einbürgerungstest',
        theory: `<p>Пробный тест в формате настоящего: <b>33 вопроса</b> на немецком, у каждого <b>4 варианта</b> и один верный. 30 вопросов — по трём темам (демократия, история, общество), последние 3 — о федеральных землях. Засекайте <b>60 минут</b>; тест сдан, если верно <b>не меньше 17</b>.</p>
<p>Вопросы написаны для Лингвы заново и не повторяют вопросы предыдущих уроков — это проверка, а не повторение. Официальные вопросы — в ${a(EINB_LINKS.catalog, 'каталоге BAMF')}, полный пробный тест — в ${a(EINB_LINKS.practiceSample, 'онлайн-тренажёре BAMF')}. Языковой экзамен B1 (DTZ) — в курсе «Экзамен B1 для гражданства: DTZ и ÖIF».</p>`,
        exercises: [
          { type: 'choice', q: "Wer ist das Staatsoberhaupt der Bundesrepublik Deutschland?", options: ["der Präsident des Bundesrates", "der Bundeskanzler", "der Bundespräsident", "der Präsident des Bundestages"], a: "der Bundespräsident" },
          { type: 'choice', q: "Wer wählt den Bundespräsidenten / die Bundespräsidentin?", options: ["das Volk direkt", "der Bundesrat", "die Landesregierungen", "die Bundesversammlung"], a: "die Bundesversammlung" },
          { type: 'choice', q: "Für wie viele Jahre wird der Bundespräsident / die Bundespräsidentin gewählt?", options: ["4", "5", "6", "7"], a: "5" },
          { type: 'choice', q: "Was bedeutet „Gewaltenteilung“?", options: ["Jede Partei bekommt gleich viele Sitze.", "Bund und Länder teilen sich die Steuern.", "Gesetzgebung, Regierung und Rechtsprechung sind getrennt.", "Die Polizei teilt sich die Arbeit mit der Armee."], a: "Gesetzgebung, Regierung und Rechtsprechung sind getrennt." },
          { type: 'choice', q: "Die Wahlen in Deutschland sind geheim. Was bedeutet das?", options: ["Nur Politiker kennen die Ergebnisse.", "Niemand darf kontrollieren, wen ich wähle.", "Der Wahltermin ist geheim.", "Man darf nicht über Wahlen sprechen."], a: "Niemand darf kontrollieren, wen ich wähle." },
          { type: 'choice', q: "Was ist eine wichtige Aufgabe der Opposition im Bundestag?", options: ["Sie leitet die Gerichte.", "Sie bestimmt die Bundeskanzlerin.", "Sie kontrolliert die Regierung.", "Sie wählt den Bundespräsidenten allein."], a: "Sie kontrolliert die Regierung." },
          { type: 'choice', q: "Was macht das Bundesverfassungsgericht?", options: ["Es macht neue Gesetze.", "Es kontrolliert die Steuern der Bürger.", "Es wählt die Regierung.", "Es prüft, ob Gesetze mit dem Grundgesetz übereinstimmen."], a: "Es prüft, ob Gesetze mit dem Grundgesetz übereinstimmen." },
          { type: 'choice', q: "Wo dürfen Bürgerinnen und Bürger aus anderen EU-Ländern in Deutschland wählen?", options: ["nirgends", "bei Kommunalwahlen", "bei der Wahl des Bundespräsidenten", "bei der Bundestagswahl"], a: "bei Kommunalwahlen" },
          { type: 'choice', q: "Deutschland ist ein Rechtsstaat. Was heißt das?", options: ["Nur Bürger müssen sich an Gesetze halten, der Staat nicht.", "Die Polizei macht die Gesetze.", "Alle, auch der Staat, müssen sich an die Gesetze halten.", "Gerichte arbeiten für die Regierung."], a: "Alle, auch der Staat, müssen sich an die Gesetze halten." },
          { type: 'choice', q: "Deutschland ist ein Sozialstaat. Was bedeutet das?", options: ["Alle Menschen bekommen gleich viel Geld.", "Nur Deutsche bekommen Hilfe.", "Der Staat bestimmt, wo man arbeitet.", "Der Staat unterstützt Menschen, zum Beispiel bei Krankheit oder Arbeitslosigkeit."], a: "Der Staat unterstützt Menschen, zum Beispiel bei Krankheit oder Arbeitslosigkeit." },
          { type: 'choice', q: "Wie viele Stimmen hat man bei der Bundestagswahl?", options: ["eine", "zwei", "drei", "vier"], a: "zwei" },
          { type: 'choice', q: "Was ist in Deutschland NICHT erlaubt?", options: ["In der Zeitung die Regierung kritisieren", "Eine Demonstration anmelden", "Eine Partei gründen", "Einen Menschen wegen seiner Religion benachteiligen"], a: "Einen Menschen wegen seiner Religion benachteiligen" },
          { type: 'choice', q: "Wer beschließt in Deutschland die Bundesgesetze?", options: ["die Polizei", "das Bundesverfassungsgericht", "der Bundestag, oft mit dem Bundesrat", "der Bundespräsident allein"], a: "der Bundestag, oft mit dem Bundesrat" },
          { type: 'choice', q: "Was bedeutet Pressefreiheit?", options: ["Zeitungen sind kostenlos.", "Man darf keine Zeitung kaufen.", "Zeitungen und Sender dürfen frei berichten, auch kritisch über die Regierung.", "Die Regierung schreibt die Zeitungen."], a: "Zeitungen und Sender dürfen frei berichten, auch kritisch über die Regierung." },
          { type: 'choice', q: "Was ist eine Bürgerinitiative?", options: ["Eine Behörde für Ausländer", "Eine Steuer für Bürger", "Ein Gericht für Bürger", "Menschen setzen sich gemeinsam für ein Ziel in ihrem Ort ein."], a: "Menschen setzen sich gemeinsam für ein Ziel in ihrem Ort ein." },
          { type: 'choice', q: "Wann wurde die Bundesrepublik Deutschland gegründet?", options: ["1945", "1949", "1961", "1990"], a: "1949" },
          { type: 'choice', q: "Welche Stadt war bis 1990 die Hauptstadt der Bundesrepublik?", options: ["Bonn", "Hamburg", "Frankfurt am Main", "München"], a: "Bonn" },
          { type: 'choice', q: "Wann begann der Zweite Weltkrieg?", options: ["1914", "1933", "1939", "1945"], a: "1939" },
          { type: 'choice', q: "Wie hieß die erste Demokratie in Deutschland (1919–1933)?", options: ["Rheinbund", "Weimarer Republik", "Bonner Republik", "Deutsches Kaiserreich"], a: "Weimarer Republik" },
          { type: 'choice', q: "Was war die „Stasi“?", options: ["ein Sportverein", "eine Partei in der Bundesrepublik", "eine Zeitung in Berlin", "der Geheimdienst der DDR"], a: "der Geheimdienst der DDR" },
          { type: 'choice', q: "In welchem Jahr wurde Deutschland wiedervereinigt?", options: ["1989", "1990", "1991", "1995"], a: "1990" },
          { type: 'choice', q: "Was bedeutet „Wirtschaftswunder“?", options: ["eine Wirtschaftskrise nach 1990", "der schnelle wirtschaftliche Aufschwung in der Bundesrepublik in den 1950er-Jahren", "ein Gesetz über Steuern", "ein Feiertag im Oktober"], a: "der schnelle wirtschaftliche Aufschwung in der Bundesrepublik in den 1950er-Jahren" },
          { type: 'choice', q: "Was geschah am 17. Juni 1953 in der DDR?", options: ["Die ersten freien Wahlen", "Die Mauer fiel", "Die DDR wurde gegründet", "Ein Volksaufstand gegen die Regierung"], a: "Ein Volksaufstand gegen die Regierung" },
          { type: 'choice', q: "Welche Länder besetzten Deutschland nach dem Zweiten Weltkrieg?", options: ["Frankreich, Österreich, Schweiz und die Niederlande", "USA, Großbritannien, Frankreich und die Sowjetunion", "Nur die USA", "USA, Italien, Spanien und Polen"], a: "USA, Großbritannien, Frankreich und die Sowjetunion" },
          { type: 'choice', q: "Warum hat Deutschland eine besondere Verantwortung gegenüber Israel?", options: ["wegen eines Handelsvertrags", "wegen der Ermordung der Juden im Nationalsozialismus", "weil Israel ein Bundesland ist", "weil beide Länder Monarchien sind"], a: "wegen der Ermordung der Juden im Nationalsozialismus" },
          { type: 'choice', q: "Wer muss in Deutschland Einkommensteuer zahlen?", options: ["nur Rentner", "nur deutsche Staatsbürger", "nur Beamte", "Menschen, die Geld verdienen, egal welche Staatsangehörigkeit sie haben"], a: "Menschen, die Geld verdienen, egal welche Staatsangehörigkeit sie haben" },
          { type: 'choice', q: "Eine Frau und ein Mann machen die gleiche Arbeit. Was gilt?", options: ["Sie sollen gleich viel verdienen.", "Der Mann muss mehr verdienen.", "Der Chef entscheidet nach dem Geschlecht.", "Die Frau darf nicht arbeiten."], a: "Sie sollen gleich viel verdienen." },
          { type: 'choice', q: "Sie ziehen in eine neue Wohnung. Was müssen Sie tun?", options: ["Sich innerhalb von zwei Wochen beim Bürgeramt anmelden", "Nichts, das macht der Vermieter", "Einen neuen Pass beantragen", "Die Polizei informieren"], a: "Sich innerhalb von zwei Wochen beim Bürgeramt anmelden" },
          { type: 'choice', q: "Was ist ein Elternabend?", options: ["ein Kurs für werdende Eltern", "eine Party für Eltern", "ein Feiertag für Familien", "ein Treffen von Eltern und Lehrkräften in der Schule"], a: "ein Treffen von Eltern und Lehrkräften in der Schule" },
          { type: 'choice', q: "Wer bezahlt die Rente in Deutschland vor allem?", options: ["nur die Kirchen", "die Beiträge der Menschen, die jetzt arbeiten, und ihrer Arbeitgeber", "nur die Rentner selbst", "die Europäische Union"], a: "die Beiträge der Menschen, die jetzt arbeiten, und ihrer Arbeitgeber" },
          { type: 'choice', q: "Was ist die Landeshauptstadt von Baden-Württemberg?", options: ["Freiburg", "Karlsruhe", "Mannheim", "Stuttgart"], a: "Stuttgart" },
          { type: 'choice', q: "Welches Bundesland hat die Landeshauptstadt Schwerin?", options: ["Mecklenburg-Vorpommern", "Sachsen-Anhalt", "Brandenburg", "Schleswig-Holstein"], a: "Mecklenburg-Vorpommern" },
          { type: 'choice', q: "Wie heißt die Landesregierung in Berlin?", options: ["Bundesrat", "Staatsregierung", "Senat", "Landtag"], a: "Senat" }
        ]
      }
    ]
  }
];
