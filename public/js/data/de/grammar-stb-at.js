// Подготовка к австрийскому тесту на гражданство — Staatsbürgerschaftsprüfung (Staatsbürgerschaftstest).
// Правила сверены с § 10a Staatsbürgerschaftsgesetz 1985 (редакция июня 2026), Staatsbürgerschaftsprüfungs-Verordnung
// (BGBl. II 138/2006), учебной брошюрой МВД «Mein Österreich» и материалами земель (Вена, Бургенланд), ноябрь 2026.
// У официальных учебных материалов указан только копирайт, условий перепечатки нет, поэтому их вопросы в Лингву
// не копируются: уроки ссылаются на официальные файлы, а тренировочные вопросы написаны для Лингвы заново по тем же темам.
// Формат уроков — как в grammar.js: theory (HTML) + exercises (choice / input).

export const STB_AT_LINKS = {
  overview: 'https://www.oesterreich.gv.at/themen/menschen_aus_anderen_staaten/staatsbuergerschaft/1/Seite.260421.html',
  law: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10005579',
  regulation: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20004685',
  brochure: 'https://noe.gv.at/noe/Persoenliche-Ausweise-Dokumente/Bundesbroschuere.pdf',
  noe: 'https://noe.gv.at/noe/Persoenliche-Ausweise-Dokumente/Lernunterlagen_fuer_die_Staatsbuergerschaften.html',
  wien: 'https://www.wien.gv.at/verwaltung/staatsbuergerschaft/',
  wienHistory: 'https://www.wien.gv.at/verwaltung/staatsbuergerschaft/ahs-info/pdf/landesgeschichte-wien-neu.pdf',
  burgenland: 'https://burgenland.at/fileadmin/user_upload/Downloads/Abt._2/2024/StbG_Skriptum_Burgenland_2025.pdf'
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const L = STB_AT_LINKS;
const BROCHURE_NOTE = part => `<p class="muted">Официальный учебник по этой части — брошюра МВД «Mein Österreich», глава «${part}»: ${a(L.brochure, 'открыть PDF')}. В конце брошюры есть примеры вопросов с ответами. Вопросы ниже написаны для Лингвы по тем же темам, это не официальные вопросы.</p>`;

export const STB_AT_COURSES = [
  {
    id: 'de-stb-at', title: 'Тест на гражданство Австрии (Staatsbürgerschaftstest)', level: 'B1',
    lessons: [
      {
        id: 'de-stb-at-format', title: 'Как устроен австрийский тест и где официальные материалы',
        theory: `<p>Чтобы получить австрийское гражданство (<b>die Staatsbürgerschaft</b>) через натурализацию (<b>die Einbürgerung</b>), нужно доказать две вещи (§ 10a Staatsbürgerschaftsgesetz): <b>немецкий язык</b> и <b>основы знаний о демократическом устройстве, истории Австрии и истории своей федеральной земли</b>. Знания проверяет письменный тест — <b>Staatsbürgerschaftsprüfung</b>. Его проводит правительство земли, где у вас главное место жительства (<i>Hauptwohnsitz</i>): в Вене — магистрат, в других землях — <i>Amt der Landesregierung</i>.</p>
<p><b>Формат</b> (Staatsbürgerschaftsprüfungs-Verordnung и официальные учебники):</p>
<ul>
<li><b>18 вопросов</b>, по 6 из трёх областей: <b>демократический строй</b> (<i>demokratische Ordnung</i>), <b>история Австрии</b> (<i>Geschichte Österreichs</i>) и <b>история вашей земли</b> (<i>Geschichte des Bundeslandes</i>).</li>
<li>Вопросы с вариантами ответа: обычно <b>4 варианта, из них верны от одного до трёх</b>. Нужно отметить все верные (<i>ankreuzen</i>). За вопрос — до 1 балла; если верных несколько, каждый даёт часть балла, а одна неверная галочка обнуляет вопрос.</li>
<li>На ответы даётся <b>2 часа</b>.</li>
<li><b>Тест сдан</b>, если в каждой области набрано не меньше 3 баллов из 6 — или если всего набрано не меньше 12 из 18.</li>
<li>Пересдавать можно, число попыток законом не ограничено; новую дату назначает ведомство.</li>
</ul>
<p><b>Кто не сдаёт тест</b> (§ 10a Abs. 2–4a): например, дети до 14 лет, люди с тяжёлым хроническим заболеванием (по заключению врача ведомства), а также те, кто окончил в Австрии школу с оценкой по истории (<i>Geschichte und Sozialkunde</i>) не ниже уровня 4-го класса Hauptschule. Точный список — в законе.</p>
<p><b>Немецкий язык</b> — отдельное требование: обычно уровень <b>B1</b>, например экзамен <i>Integrationsprüfung</i> Австрийского интеграционного фонда (ÖIF). Для досрочного гражданства через 6 лет (§ 11a Abs. 6) с июня 2026 года нужен <b>B2</b> или B1 плюс доказательство устойчивой интеграции (например, три года волонтёрской работы). Правительство обещало реформу: B2 для всех и обязательный курс гражданства в ÖIF. На ноябрь 2026 года это только планы, а не закон.</p>
<p><b>Официальные источники:</b></p>
<ul>
<li>${a(L.overview, 'oesterreich.gv.at')} — условия натурализации, страница МВД</li>
<li>${a(L.law, 'Staatsbürgerschaftsgesetz')} (§ 10a — язык и тест) и ${a(L.regulation, 'Staatsbürgerschaftsprüfungs-Verordnung')} — правила теста, в правовой базе RIS</li>
<li>${a(L.brochure, 'Брошюра МВД «Mein Österreich»')} — учебник по демократии и истории Австрии с примерами вопросов (PDF)</li>
<li>История земли — у каждой земли свой учебник: ${a(L.wien, 'Вена')} (${a(L.wienHistory, 'учебник PDF')}), ${a(L.noe, 'Нижняя Австрия')}, ${a(L.burgenland, 'Бургенланд (PDF)')}; для остальных земель ищите «Lernunterlagen Staatsbürgerschaft» на сайте правительства своей земли.</li>
</ul>
<p><b>Как готовиться в Лингве:</b> уроки курса дают основу по каждой области и тренировку на немецком в формате теста. Учебник своей земли ведомство обычно выдаёт при записи на тест — прочитайте его целиком: вопросы по истории земли берут оттуда.</p>
<table><tr><td>die Staatsbürgerschaft</td><td>гражданство</td></tr><tr><td>die Einbürgerung</td><td>натурализация</td></tr><tr><td>das Bundesland</td><td>федеральная земля</td></tr><tr><td>ankreuzen</td><td>отметить крестиком</td></tr><tr><td>bestanden / nicht bestanden</td><td>сдан / не сдан</td></tr><tr><td>der Prüfungstermin</td><td>дата экзамена</td></tr><tr><td>die Lernunterlage</td><td>учебный материал</td></tr></table>`,
        exercises: [
          { type: 'choice', q: 'Сколько вопросов в австрийском тесте на гражданство?', options: ['18', '33', '60'], a: '18' },
          { type: 'choice', q: 'Сколько вопросов приходится на каждую из трёх областей?', options: ['3', '6', '10'], a: '6' },
          { type: 'choice', q: 'Какая из трёх областей теста зависит от места жительства?', options: ['История своей федеральной земли', 'Демократический строй', 'История Австрии'], a: 'История своей федеральной земли' },
          { type: 'choice', q: 'Сколько верных ответов может быть в одном вопросе?', options: ['Всегда один', 'От одного до трёх', 'Всегда два'], a: 'От одного до трёх' },
          { type: 'choice', q: 'Что будет, если отметить один неверный вариант?', options: ['За вопрос 0 баллов', 'Минус балл от общей суммы', 'Ничего, засчитают верные'], a: 'За вопрос 0 баллов' },
          { type: 'choice', q: 'Тест сдан, если в каждой области не меньше 3 баллов или всего не меньше…', options: ['9', '12', '15'], a: '12' },
          { type: 'choice', q: 'Сколько времени даётся на тест?', options: ['1 час', '2 часа', '3 часа'], a: '2 часа' },
          { type: 'choice', q: 'Кто проводит тест?', options: ['Правительство федеральной земли', 'Посольство Австрии', 'Языковая школа'], a: 'Правительство федеральной земли' },
          { type: 'choice', q: 'Какой уровень немецкого обычно нужен для гражданства (ноябрь 2026)?', options: ['A2', 'B1', 'C1'], a: 'B1' },
          { type: 'input', q: '«Отметить крестиком» по-немецки: ___', a: 'ankreuzen' }
        ]
      },
      {
        id: 'de-stb-at-democracy', title: 'Demokratische Ordnung: принципы и органы власти',
        theory: `<p>Конституция Австрии — <b>Bundes-Verfassungsgesetz (B-VG)</b> 1920 года; её главным автором был юрист <b>Hans Kelsen</b>. Первая статья: <i>«Österreich ist eine demokratische Republik. Ihr Recht geht vom Volk aus.»</i></p>
<p><b>Основные принципы</b> (<i>Grundprinzipien</i>):</p>
<table>
<tr><td>demokratisch</td><td>власть исходит от народа: выборы, референдумы (<i>Volksabstimmung</i>), народные инициативы (<i>Volksbegehren</i>)</td></tr>
<tr><td>republikanisch</td><td>глава государства избирается на срок, монархии нет</td></tr>
<tr><td>bundesstaatlich</td><td>федерация из 9 земель со своими парламентами (<i>Landtag</i>) и правительствами</td></tr>
<tr><td>rechtsstaatlich</td><td>государство действует только на основе законов; суды независимы</td></tr>
<tr><td>gewaltenteilend</td><td>разделение властей: законодательная (<i>Gesetzgebung</i>), исполнительная (<i>Verwaltung</i>), судебная (<i>Gerichtsbarkeit</i>)</td></tr>
<tr><td>liberal</td><td>права человека и свободы: свобода мнений, вероисповедания, собраний; Европейская конвенция о правах человека имеет в Австрии ранг конституции</td></tr>
</table>
<p><b>Органы власти:</b></p>
<ul>
<li><b>Nationalrat</b> — 183 депутата, избирается на 5 лет. Вместе с <b>Bundesrat</b> (представители земель) образует парламент и принимает законы.</li>
<li><b>Bundespräsident</b> — глава государства, избирается народом на <b>6 лет</b>, не больше двух сроков подряд; назначает канцлера и правительство, командует армией.</li>
<li><b>Bundesregierung</b> во главе с <b>Bundeskanzler</b> — исполнительная власть.</li>
<li><b>Verfassungsgerichtshof</b> — конституционный суд; <b>Rechnungshof</b> проверяет расходы государства; <b>Volksanwaltschaft</b> принимает жалобы граждан на ведомства.</li>
<li>В земле: <b>Landtag</b> и правительство во главе с <b>Landeshauptmann / Landeshauptfrau</b>.</li>
</ul>
<p><b>Выборы:</b> голосовать можно с <b>16 лет</b> (с 2007 года); выборы всеобщие, равные, прямые, тайные и личные. Женщины получили право голоса в 1918 году. Австрия — член <b>ЕС с 1995 года</b>; граждане ЕС голосуют и на выборах в Европарламент.</p>
${BROCHURE_NOTE('Demokratische Grundordnung')}`,
        exercises: [
          { type: 'choice', q: 'Österreich ist eine demokratische ___. Ihr Recht geht vom Volk aus.', options: ['Republik', 'Monarchie', 'Union'], a: 'Republik' },
          { type: 'choice', q: 'Wie viele Abgeordnete hat der Nationalrat?', options: ['100', '183', '630'], a: '183' },
          { type: 'choice', q: 'Für wie viele Jahre wird der Bundespräsident gewählt?', options: ['4', '5', '6'], a: '6' },
          { type: 'choice', q: 'Ab welchem Alter darf man in Österreich wählen?', options: ['16', '18', '21'], a: '16' },
          { type: 'choice', q: 'Wer leitet die Bundesregierung?', options: ['der Bundeskanzler oder die Bundeskanzlerin', 'der Bundespräsident', 'der Landeshauptmann'], a: 'der Bundeskanzler oder die Bundeskanzlerin' },
          { type: 'choice', q: 'Welches Gericht prüft, ob Gesetze der Verfassung entsprechen?', options: ['der Verfassungsgerichtshof', 'der Rechnungshof', 'die Volksanwaltschaft'], a: 'der Verfassungsgerichtshof' },
          { type: 'choice', q: 'Was bedeutet „Gewaltenteilung“?', options: ['Gesetzgebung, Verwaltung und Gerichte sind getrennt', 'Der Bundeskanzler entscheidet allein', 'Die Länder haben keine Rechte'], a: 'Gesetzgebung, Verwaltung und Gerichte sind getrennt' },
          { type: 'choice', q: 'Österreich ist ein Bundesstaat. Das heißt:', options: ['Er besteht aus 9 Bundesländern', 'Er hat einen Kaiser', 'Er ist kein Mitglied der EU'], a: 'Er besteht aus 9 Bundesländern' },
          { type: 'choice', q: 'Seit wann ist Österreich Mitglied der Europäischen Union?', options: ['1955', '1995', '2004'], a: '1995' },
          { type: 'choice', q: 'Wo können Bürgerinnen und Bürger Beschwerden über Behörden einbringen?', options: ['bei der Volksanwaltschaft', 'beim Bundesrat', 'beim Rechnungshof'], a: 'bei der Volksanwaltschaft' },
          { type: 'input', q: 'Das Parlament der Bundesländer heißt der ___.', a: 'Landtag' }
        ]
      },
      {
        id: 'de-stb-at-history-1', title: 'Geschichte I: от первых поселенцев до 1918 года',
        theory: `<p><b>Ранние поселенцы.</b> В соляных копях <b>Hallstatt</b> люди жили ещё до нашей эры — по нему названа целая археологическая эпоха. Кельты основали королевство <b>Noricum</b>, затем пришли <b>римляне</b>: лагерь <b>Carnuntum</b> на Дунае и <b>Vindobona</b> — будущая Вена.</p>
<p><b>Бабенберги и первое имя.</b> С <b>976</b> года краем правили <b>Бабенберги</b>. В грамоте <b>996</b> года впервые встречается слово <b>«Ostarrîchi»</b> — от него происходит <i>Österreich</i>.</p>
<p><b>Габсбурги (1278–1918).</b> После победы <b>Рудольфа I</b> в битве на Мархфельде (1278) Австрией 640 лет правили <b>Габсбурги</b>. Их империя росла в основном через браки. Османы дважды осаждали Вену — в <b>1529</b> и <b>1683</b> годах — и оба раза отступили.</p>
<p><b>Мария Терезия</b> (правила 1740–1780) провела реформы и в <b>1774</b> году ввела <b>всеобщее обязательное школьное обучение</b> (<i>allgemeine Schulpflicht</i>). Её сын <b>Иосиф II</b> издал <b>Toleranzpatent</b> (1781) — веротерпимость для протестантов и православных, позже и для иудеев.</p>
<p><b>XIX век.</b> Революция <b>1848</b> года потребовала конституции и свобод; в том же году на трон взошёл <b>Франц Иосиф I</b>, правивший до 1916 года. В <b>1867</b> году империя стала двуединой — <b>Австро-Венгрией</b>. В Вене построили <b>Ringstraße</b>.</p>
<p><b>Конец монархии.</b> <b>28 июня 1914</b> года в Сараеве убили наследника престола <b>Франца Фердинанда</b> — началась <b>Первая мировая война</b>. После поражения в <b>1918</b> году монархия распалась на национальные государства, последний император Карл I отказался от участия в делах государства.</p>
${BROCHURE_NOTE('Geschichte Österreichs, главы 1–4')}`,
        exercises: [
          { type: 'choice', q: 'Von welchem Wort kommt der Name „Österreich“?', options: ['Ostarrîchi', 'Noricum', 'Vindobona'], a: 'Ostarrîchi' },
          { type: 'choice', q: 'In welchem Jahr wird „Ostarrîchi“ zum ersten Mal erwähnt?', options: ['976', '996', '1278'], a: '996' },
          { type: 'choice', q: 'Wie hieß das römische Lager, aus dem Wien entstanden ist?', options: ['Vindobona', 'Carnuntum', 'Hallstatt'], a: 'Vindobona' },
          { type: 'choice', q: 'Welche Familie regierte Österreich von 1278 bis 1918?', options: ['die Habsburger', 'die Babenberger', 'die Bourbonen'], a: 'die Habsburger' },
          { type: 'choice', q: 'Wann belagerten die Osmanen Wien?', options: ['1529 und 1683', '1648 und 1815', '1848 und 1867'], a: '1529 und 1683' },
          { type: 'choice', q: 'Welche Reform führte Maria Theresia 1774 ein?', options: ['die allgemeine Schulpflicht', 'das Frauenwahlrecht', 'den Euro'], a: 'die allgemeine Schulpflicht' },
          { type: 'choice', q: 'Was regelte das Toleranzpatent Josephs II.?', options: ['mehr Religionsfreiheit', 'neue Steuern', 'die Wehrpflicht'], a: 'mehr Religionsfreiheit' },
          { type: 'choice', q: 'Was entstand 1867?', options: ['Österreich-Ungarn', 'die Erste Republik', 'die Europäische Union'], a: 'Österreich-Ungarn' },
          { type: 'choice', q: 'Welches Ereignis löste 1914 den Ersten Weltkrieg aus?', options: ['das Attentat von Sarajevo', 'die Revolution von 1848', 'der Anschluss'], a: 'das Attentat von Sarajevo' },
          { type: 'input', q: 'Kaiser Franz ___ regierte von 1848 bis 1916.', a: 'Joseph/Josef' }
        ]
      },
      {
        id: 'de-stb-at-history-2', title: 'Geschichte II: от республики 1918 года до Европы',
        theory: `<p><b>Первая республика.</b> <b>12 ноября 1918</b> года провозгласили республику. В том же году женщины получили право голоса; в <b>1920</b> году приняли конституцию (B-VG). Время было тяжёлым: безработица, инфляция, вражда партий. В <b>феврале 1934</b> года дошло до гражданской войны; канцлер <b>Энгельберт Дольфус</b> распустил парламент и установил авторитарный «сословный строй» (<i>Ständestaat</i>). В июле 1934 года его убили национал-социалисты.</p>
<p><b>Национал-социализм.</b> В <b>марте 1938</b> года немецкие войска вошли в Австрию — <b>«Anschluss»</b> к нацистской Германии. Евреев, рома и синти, людей с инвалидностью, политических противников преследовали и убивали. Крупнейший концлагерь на территории Австрии — <b>Mauthausen</b> (Верхняя Австрия). Многие австрийцы участвовали в преступлениях режима, другие боролись в сопротивлении.</p>
<p><b>Вторая республика.</b> В <b>1945</b> году союзники освободили Австрию; <b>Карл Реннер</b> возглавил временное правительство. Страну и Вену поделили на 4 оккупационные зоны (США, СССР, Великобритания, Франция). <b>15 мая 1955</b> года в Бельведере подписали <b>Государственный договор</b> (<i>Staatsvertrag</i>) — оккупация закончилась. <b>26 октября 1955</b> года парламент принял закон о <b>постоянном нейтралитете</b>; с 1965 года этот день — национальный праздник (<i>Nationalfeiertag</i>). В декабре 1955 года Австрия вступила в ООН.</p>
<p><b>Современная Австрия.</b> В 1970-е годы при канцлере <b>Бруно Крайском</b> провели реформы: бесплатное обучение в вузах, равные права мужчин и женщин в семейном праве. Социальное партнёрство (<i>Sozialpartnerschaft</i>) работодателей и профсоюзов помогло построить благополучие.</p>
<p><b>Путь в Европу.</b> В <b>1989</b> году пал «железный занавес» на границе с Венгрией и Чехословакией. На референдуме <b>1994</b> года около двух третей проголосовали за ЕС; членство — с <b>1 января 1995</b> года. В 1997 году Австрия вошла в Шенгенскую зону, с <b>2002</b> года платят <b>евро</b>.</p>
${BROCHURE_NOTE('Geschichte Österreichs, главы 5–9')}`,
        exercises: [
          { type: 'choice', q: 'Wann wurde die Republik Österreich ausgerufen?', options: ['am 12. November 1918', 'am 15. Mai 1955', 'am 1. Jänner 1995'], a: 'am 12. November 1918' },
          { type: 'choice', q: 'Was geschah im Februar 1934?', options: ['ein Bürgerkrieg', 'der EU-Beitritt', 'der Staatsvertrag'], a: 'ein Bürgerkrieg' },
          { type: 'choice', q: 'Was bezeichnet man als „Anschluss“?', options: ['die Eingliederung Österreichs in das nationalsozialistische Deutschland 1938', 'den Beitritt zur EU', 'die Gründung von Österreich-Ungarn'], a: 'die Eingliederung Österreichs in das nationalsozialistische Deutschland 1938' },
          { type: 'choice', q: 'Wie hieß das größte Konzentrationslager auf österreichischem Boden?', options: ['Mauthausen', 'Hallstatt', 'Carnuntum'], a: 'Mauthausen' },
          { type: 'choice', q: 'Wie viele Besatzungszonen gab es nach 1945?', options: ['2', '4', '9'], a: '4' },
          { type: 'choice', q: 'Was wurde am 15. Mai 1955 unterzeichnet?', options: ['der Staatsvertrag', 'der EU-Beitrittsvertrag', 'die Bundesverfassung'], a: 'der Staatsvertrag' },
          { type: 'choice', q: 'Warum ist der 26. Oktober Nationalfeiertag?', options: ['1955 wurde die immerwährende Neutralität beschlossen', '1918 wurde die Republik gegründet', '1995 trat Österreich der EU bei'], a: '1955 wurde die immerwährende Neutralität beschlossen' },
          { type: 'choice', q: 'Welcher Bundeskanzler prägte die Reformen der 1970er-Jahre?', options: ['Bruno Kreisky', 'Engelbert Dollfuß', 'Karl Renner'], a: 'Bruno Kreisky' },
          { type: 'choice', q: 'Was fiel 1989 an der Grenze zu Ungarn und der Tschechoslowakei?', options: ['der Eiserne Vorhang', 'die Berliner Mauer', 'die Ringstraße'], a: 'der Eiserne Vorhang' },
          { type: 'choice', q: 'Seit wann gibt es in Österreich den Euro als Bargeld?', options: ['1995', '1999', '2002'], a: '2002' },
          { type: 'input', q: 'Seit 1955 ist Österreich ein ___ Staat. (нейтральное)', a: 'neutraler' }
        ]
      },
      {
        id: 'de-stb-at-laender', title: 'Bundesländer: столицы и ключевые даты земель',
        theory: `<p>Третья часть теста — история <b>вашей</b> земли. У каждой земли свой учебник, и вопросы берут из него, поэтому главное — прочитать учебник своей земли. Здесь — основа, которую полезно знать про все 9 земель: в учебниках часто спрашивают о соседях, столице и о том, как земля стала частью Австрии.</p>
<table>
<tr><td><b>Wien</b> — Wien</td><td>столица страны; отдельная земля с 1922 года, когда отделилась от Нижней Австрии</td></tr>
<tr><td><b>Niederösterreich</b> — St. Pölten</td><td>крупнейшая земля по площади; St. Pölten — столица только с 1986 года (до этого правительство земли сидело в Вене)</td></tr>
<tr><td><b>Oberösterreich</b> — Linz</td><td>промышленность (сталь в Линце); мемориал Маутхаузен</td></tr>
<tr><td><b>Salzburg</b> — Salzburg</td><td>долго было самостоятельным архиепископством; окончательно в Австрии с 1816 года; родина Моцарта</td></tr>
<tr><td><b>Tirol</b> — Innsbruck</td><td>после 1918 года Южный Тироль отошёл к Италии; зимние Олимпиады 1964 и 1976 в Инсбруке</td></tr>
<tr><td><b>Vorarlberg</b> — Bregenz</td><td>самая западная земля; в 1919 году большинство на референдуме хотело присоединиться к Швейцарии, но этого не произошло</td></tr>
<tr><td><b>Kärnten</b> — Klagenfurt</td><td>на референдуме <b>10 октября 1920</b> года юг Каринтии решил остаться в Австрии; этот день — праздник земли; словенское национальное меньшинство</td></tr>
<tr><td><b>Steiermark</b> — Graz</td><td>«зелёная земля» лесов; Грац — второй по величине город страны</td></tr>
<tr><td><b>Burgenland</b> — Eisenstadt</td><td>самая молодая земля: до 1921 года принадлежала Венгрии; Шопрон (Ödenburg) после голосования остался венгерским; хорватское и венгерское меньшинства, рома</td></tr>
</table>
<p><b>Слова из вопросов:</b> <i>die Landeshauptstadt</i> — столица земли, <i>der Landeshauptmann</i> — глава земли, <i>die Volksabstimmung</i> — референдум, <i>die Volksgruppe</i> — национальное меньшинство, <i>grenzt an</i> — граничит с.</p>
<p class="muted">Учебники земель: ${a(L.wienHistory, 'Вена (PDF)')}, ${a(L.noe, 'Нижняя Австрия')}, ${a(L.burgenland, 'Бургенланд (PDF)')}. Для других земель — сайт правительства земли, раздел Staatsbürgerschaft. Вопросы ниже написаны для Лингвы.</p>`,
        exercises: [
          { type: 'choice', q: 'Wie viele Bundesländer hat Österreich?', options: ['7', '9', '16'], a: '9' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Niederösterreich?', options: ['St. Pölten', 'Wien', 'Linz'], a: 'St. Pölten' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt der Steiermark?', options: ['Graz', 'Klagenfurt', 'Eisenstadt'], a: 'Graz' },
          { type: 'choice', q: 'Was ist die Landeshauptstadt von Vorarlberg?', options: ['Bregenz', 'Innsbruck', 'Feldkirch'], a: 'Bregenz' },
          { type: 'choice', q: 'Welches Bundesland gehörte bis 1921 zu Ungarn?', options: ['das Burgenland', 'Kärnten', 'Tirol'], a: 'das Burgenland' },
          { type: 'choice', q: 'Was geschah am 10. Oktober 1920 in Kärnten?', options: ['eine Volksabstimmung: Südkärnten blieb bei Österreich', 'die Gründung der Stadt Klagenfurt', 'der Beitritt zur EU'], a: 'eine Volksabstimmung: Südkärnten blieb bei Österreich' },
          { type: 'choice', q: 'Seit wann ist Wien ein eigenes Bundesland?', options: ['1918', '1922', '1955'], a: '1922' },
          { type: 'choice', q: 'Wohin wollte die Mehrheit in Vorarlberg 1919 wechseln?', options: ['zur Schweiz', 'zu Deutschland', 'zu Italien'], a: 'zur Schweiz' },
          { type: 'choice', q: 'Welche Stadt war zweimal Austragungsort Olympischer Winterspiele?', options: ['Innsbruck', 'Salzburg', 'Graz'], a: 'Innsbruck' },
          { type: 'input', q: 'Die Landeshauptstadt von Oberösterreich ist ___.', a: 'Linz' }
        ]
      },
      {
        id: 'de-stb-at-wien', title: 'Landesgeschichte Wien: история и устройство Вены',
        theory: `<p>Для живущих в Вене: темы венского учебника (Stadt Wien, редакция 03/2025) — история города, Вена как столица, земля и община, и знаменитые места.</p>
<p><b>История.</b> Римский лагерь <b>Vindobona</b>; с XIII века Вена — резиденция Габсбургов. В 1857 году снесли городские стены и построили <b>Ringstraße</b> (открыта в 1865 году) с парламентом, оперой, ратушей. После 1918 года социал-демократы строили <b>муниципальное жильё</b> (<i>Gemeindebauten</i>, например Karl-Marx-Hof) — время «Красной Вены» (<i>Rotes Wien</i>). В 1938–1945 годах венских евреев изгнали и убили; 1945–1955 Вену делили 4 державы, центр управлялся сообща.</p>
<p><b>Вена — столица, земля и община сразу.</b> Поэтому <b>бургомистр</b> одновременно <b>Landeshauptmann</b>, а <b>Gemeinderat</b> — одновременно <b>Landtag</b>. Город делится на <b>23 района</b> (<i>Bezirke</i>).</p>
<table>
<tr><td>der Stephansdom</td><td>главный собор, символ города; самый большой колокол — <i>Pummerin</i></td></tr>
<tr><td>Schloss Schönbrunn</td><td>летняя резиденция Габсбургов, связана с Марией Терезией; в списке ЮНЕСКО с 1996 года; рядом — старейший действующий зоопарк мира</td></tr>
<tr><td>der Prater</td><td>бывшие императорские охотничьи угодья; в <b>1766</b> году Иосиф II открыл их для всех; колесо обозрения <i>Riesenrad</i> — 1897 год</td></tr>
<tr><td>die Donauinsel</td><td>искусственный остров около 21 км для защиты от наводнений, построен в 1972–1988 годах; теперь место отдыха</td></tr>
<tr><td>das Wiener Wasser</td><td>питьевая вода приходит с гор по <i>Hochquellenleitungen</i>; первый водопровод открыт в 1873 году</td></tr>
<tr><td>der öffentliche Verkehr</td><td>метро (U-Bahn), трамваи, автобусы — Wiener Linien</td></tr>
<tr><td>die UNO-City</td><td>Венский международный центр (1979): одно из четырёх главных мест ООН; в Вене также ОПЕК, ОБСЕ, МАГАТЭ</td></tr>
</table>
<p class="muted">Официальный учебник: ${a(L.wienHistory, '«Landesgeschichte Wien» (PDF)')}, страница ${a(L.wien, 'Staatsbürgerschaft на wien.gv.at')}. В учебнике после каждой главы есть вопросы — пройдите их все. Вопросы ниже написаны для Лингвы.</p>`,
        exercises: [
          { type: 'choice', q: 'Wer ist in Wien gleichzeitig Landeshauptmann?', options: ['der Bürgermeister oder die Bürgermeisterin', 'der Bundespräsident', 'der Bezirksvorsteher'], a: 'der Bürgermeister oder die Bürgermeisterin' },
          { type: 'choice', q: 'In wie viele Bezirke ist Wien geteilt?', options: ['9', '23', '50'], a: '23' },
          { type: 'choice', q: 'Wie heißt die größte Glocke des Stephansdoms?', options: ['die Pummerin', 'die Josefine', 'die Maria'], a: 'die Pummerin' },
          { type: 'choice', q: 'Wer öffnete 1766 den Prater für alle Menschen?', options: ['Joseph II.', 'Maria Theresia', 'Franz Joseph I.'], a: 'Joseph II.' },
          { type: 'choice', q: 'Wozu wurde die Donauinsel gebaut?', options: ['zum Schutz vor Hochwasser', 'als Flughafen', 'als Kaiserresidenz'], a: 'zum Schutz vor Hochwasser' },
          { type: 'choice', q: 'Woher kommt das Wiener Trinkwasser hauptsächlich?', options: ['aus den Bergen über die Hochquellenleitungen', 'aus der Donau', 'aus dem Meer'], a: 'aus den Bergen über die Hochquellenleitungen' },
          { type: 'choice', q: 'Was waren die Gemeindebauten des „Roten Wien“?', options: ['Wohnungen der Stadt für Arbeiterfamilien', 'Schlösser der Habsburger', 'Kirchen'], a: 'Wohnungen der Stadt für Arbeiterfamilien' },
          { type: 'choice', q: 'Welche Organisation hat ihren Sitz in der Wiener UNO-City?', options: ['die Internationale Atomenergie-Organisation (IAEO)', 'die NATO', 'die Europäische Zentralbank'], a: 'die Internationale Atomenergie-Organisation (IAEO)' },
          { type: 'choice', q: 'Seit wann gehört Schloss Schönbrunn zum UNESCO-Welterbe?', options: ['1996', '1955', '2010'], a: '1996' },
          { type: 'input', q: 'Die Prachtstraße rund um die Wiener Innenstadt heißt ___.', a: 'Ringstraße/Ringstrasse/Ring' }
        ]
      },
      {
        id: 'de-stb-at-words', title: 'Австрийский немецкий для ведомств и теста',
        theory: `<p>Тест и документы пишут на <b>австрийском варианте немецкого</b>. Грамматика та же, но многие слова другие — их полезно узнавать и на экзамене B1, и в ведомстве.</p>
<table>
<tr><td><b>der Jänner</b></td><td>январь (в Германии <i>Januar</i>); в датах пишут именно так: <i>1. Jänner 1995</i></td></tr>
<tr><td><b>der Meldezettel</b></td><td>справка о регистрации по месту жительства</td></tr>
<tr><td><b>der Hauptwohnsitz</b></td><td>главное место жительства: от него зависит, какая земля ведёт дело</td></tr>
<tr><td><b>der Magistrat / die Bezirkshauptmannschaft</b></td><td>городская управа / районная администрация</td></tr>
<tr><td><b>das Amt der Landesregierung</b></td><td>аппарат правительства земли: здесь подают на гражданство</td></tr>
<tr><td><b>der Bescheid</b></td><td>официальное решение ведомства</td></tr>
<tr><td><b>die Matura</b></td><td>выпускной экзамен в школе (в Германии <i>Abitur</i>)</td></tr>
<tr><td><b>die Staatsbürgerschaft</b></td><td>гражданство (в Германии чаще <i>Staatsangehörigkeit</i>)</td></tr>
<tr><td><b>der Erdapfel, der Paradeiser, die Marille, der Topfen, das Sackerl</b></td><td>картофель, помидор, абрикос, творог, пакетик</td></tr>
<tr><td><b>Grüß Gott! / Servus!</b></td><td>здравствуйте (вежливо) / привет и пока (неформально)</td></tr>
</table>
<p><b>Как читать вопросы теста.</b> В формулировке часто спрятана подсказка, сколько ответов верны: <i>«Welche Aussagen sind richtig?»</i> — скорее несколько, <i>«Wer war…?»</i> — обычно один. Слова-ловушки: <i>immer</i> (всегда), <i>nie</i> (никогда), <i>nur</i> (только) — такие утверждения чаще неверны.</p>`,
        exercises: [
          { type: 'choice', q: 'Wie heißt der erste Monat des Jahres in Österreich?', options: ['Jänner', 'Januar', 'Hornung'], a: 'Jänner' },
          { type: 'choice', q: 'Welches Dokument bestätigt Ihre Wohnadresse?', options: ['der Meldezettel', 'der Bescheid', 'die Matura'], a: 'der Meldezettel' },
          { type: 'choice', q: 'Eine schriftliche Entscheidung einer Behörde heißt…', options: ['Bescheid', 'Sackerl', 'Termin'], a: 'Bescheid' },
          { type: 'choice', q: 'Was ist ein „Paradeiser“?', options: ['помидор', 'картофель', 'абрикос'], a: 'помидор' },
          { type: 'choice', q: 'Was ist eine „Marille“?', options: ['абрикос', 'слива', 'творог'], a: 'абрикос' },
          { type: 'choice', q: 'Der Schulabschluss heißt in Österreich…', options: ['Matura', 'Abitur', 'Diplom'], a: 'Matura' },
          { type: 'choice', q: 'Wo stellt man in den meisten Bundesländern den Antrag auf Einbürgerung?', options: ['beim Amt der Landesregierung', 'beim Bundespräsidenten', 'bei der Polizei'], a: 'beim Amt der Landesregierung' },
          { type: 'choice', q: '«Welche Aussagen sind richtig?» — что это подсказывает?', options: ['Верных может быть несколько', 'Верен ровно один', 'Все неверны'], a: 'Верных может быть несколько' },
          { type: 'input', q: '«Картофель» по-австрийски: der ___', a: 'Erdapfel' }
        ]
      },
      {
        id: 'de-stb-at-probe', title: 'Пробный тест: 18 вопросов (6 + 6 + 6, земля — Вена)',
        theory: `<p>Пробный тест в формате австрийского: <b>18 вопросов</b>, по 6 о демократическом строе, истории Австрии и истории земли (здесь — <b>Вена</b>). Засекайте 2 часа; сдано, если в каждой области не меньше 3 верных или всего не меньше 12.</p>
<p>В настоящем тесте в вопросе бывает <b>от одного до трёх</b> верных ответов; здесь в каждом вопросе верен один — так удобнее тренироваться. Вопросы написаны для Лингвы заново. Официальные учебные материалы — в ${a(L.brochure, 'брошюре «Mein Österreich»')} и ${a(L.wienHistory, 'учебнике по истории Вены')}. Языковой экзамен ÖIF B1 — в курсе «Экзамен B1 для гражданства: DTZ и ÖIF».</p>`,
        exercises: [
          { type: 'choice', q: "Wer wählt den österreichischen Bundespräsidenten?", options: ["der Nationalrat", "die Landeshauptleute", "das Volk in einer direkten Wahl", "der Bundesrat"], a: "das Volk in einer direkten Wahl" },
          { type: 'choice', q: "Wie heißen die beiden Kammern des österreichischen Parlaments?", options: ["Bundestag und Bundesrat", "Landtag und Gemeinderat", "Nationalrat und Bundesrat", "Senat und Kongress"], a: "Nationalrat und Bundesrat" },
          { type: 'choice', q: "Welche Farben hat die österreichische Flagge?", options: ["Schwarz-Rot-Gold", "Weiß-Grün-Weiß", "Rot-Weiß-Rot", "Rot-Weiß-Blau"], a: "Rot-Weiß-Rot" },
          { type: 'choice', q: "Wer ernennt den Bundeskanzler / die Bundeskanzlerin?", options: ["der Bundespräsident", "der Verfassungsgerichtshof", "der Nationalrat", "die Landeshauptleute"], a: "der Bundespräsident" },
          { type: 'choice', q: "Wie oft wird der Nationalrat normalerweise gewählt?", options: ["alle 4 Jahre", "alle 5 Jahre", "alle 6 Jahre", "alle 7 Jahre"], a: "alle 5 Jahre" },
          { type: 'choice', q: "Was ist eine Volksabstimmung?", options: ["Die Wahlberechtigten entscheiden direkt über ein Gesetz.", "Das Parlament wählt den Präsidenten.", "Eine Umfrage in der Zeitung", "Eine Wahl im Verein"], a: "Die Wahlberechtigten entscheiden direkt über ein Gesetz." },
          { type: 'choice', q: "In welchem Jahr wurde Österreich an das nationalsozialistische Deutsche Reich angeschlossen?", options: ["1918", "1934", "1938", "1945"], a: "1938" },
          { type: 'choice', q: "Wann endete in Österreich die Monarchie?", options: ["1867", "1918", "1934", "1955"], a: "1918" },
          { type: 'choice', q: "Wer war die einzige Herrscherin aus dem Haus Habsburg?", options: ["Maria Anna", "Marie Antoinette", "Maria Theresia", "Kaiserin Elisabeth (Sisi)"], a: "Maria Theresia" },
          { type: 'choice', q: "Wann wurde die Zweite Republik gegründet?", options: ["1918", "1934", "1945", "1955"], a: "1945" },
          { type: 'choice', q: "In welchem Jahr verließen die letzten Besatzungssoldaten Österreich?", options: ["1945", "1949", "1955", "1995"], a: "1955" },
          { type: 'choice', q: "Seit wann dürfen Frauen in Österreich wählen?", options: ["1848", "1907", "1918", "1945"], a: "1918" },
          { type: 'choice', q: "Welcher Fluss fließt durch Wien?", options: ["die Elbe", "der Rhein", "der Inn", "die Donau"], a: "die Donau" },
          { type: 'choice', q: "Welches Organ ist in Wien zugleich der Landtag?", options: ["der Gemeinderat", "der Bundesrat", "der Stadtsenat", "der Nationalrat"], a: "der Gemeinderat" },
          { type: 'choice', q: "Wann belagerten die Osmanen Wien zum zweiten Mal?", options: ["1529", "1683", "1809", "1848"], a: "1683" },
          { type: 'choice', q: "Wo tagt das österreichische Parlament?", options: ["im Parlamentsgebäude an der Ringstraße", "im Schloss Schönbrunn", "im Belvedere", "im Stephansdom"], a: "im Parlamentsgebäude an der Ringstraße" },
          { type: 'choice', q: "Welches große Ereignis fand 1873 im Wiener Prater statt?", options: ["die Weltausstellung", "der Wiener Kongress", "die Olympischen Spiele", "die erste Nationalratswahl"], a: "die Weltausstellung" },
          { type: 'choice', q: "Welche Kirche ist das bekannteste Wahrzeichen Wiens?", options: ["die Votivkirche", "der Kölner Dom", "die Frauenkirche", "der Stephansdom"], a: "der Stephansdom" }
        ]
      }
    ]
  }
];
