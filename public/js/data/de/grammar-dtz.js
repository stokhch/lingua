// Экзамен B1 для гражданства: языковая часть — Deutsch-Test für Zuwanderer (DTZ, Германия)
// и Integrationsprüfung B1 Австрийского интеграционного фонда (ÖIF), включая блок
// «Werte- und Orientierungswissen». Формат сверен со страницами Goethe-Institut о DTZ
// и со страницей ÖIF «Prüfungsformate» (декабрь 2026). Все тексты и задания написаны
// для Лингвы по образцу формата экзамена — это не задания из официальных модельных тестов.
// Задания Hören: поле audio — текст, который приложение озвучивает (кнопка «Прослушать»).
// Длинные тексты для чтения и прослушивания лежат в библиотеке (library/part7.js, тема «Экзамен B1»).

export const DTZ_LINKS = {
  goethe: 'https://www.goethe.de/de/spr/mig/deu.html',
  goetheHoeren: 'https://www.goethe.de/de/spr/mig/deu/hoe.html',
  goetheSprechen: 'https://www.goethe.de/de/spr/mig/deu/sp1.html',
  bamf: 'https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Integrationskurse/Abschlusspruefung/abschlusspruefung-node.html',
  oeif: 'https://www.integrationsfonds.at/angebote/integrationsmassnahmen/deutschkurse/pruefungen/pruefungsformate/',
  oeifWerte: 'https://www.integrationsfonds.at/fileadmin/user_upload/Beispielfragen_Werte_und_Orientierung_B1.pdf',
  sprachportal: 'https://sprachportal.at/'
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const L = DTZ_LINKS;
const txt = (id, title) => `<a href="#read-${id}">${title}</a>`;
const R = 'richtig', F = 'falsch';

export const DTZ_COURSES = [
  {
    id: 'de-dtz', title: 'Экзамен B1 для гражданства: DTZ и ÖIF', level: 'B1',
    lessons: [
      {
        id: 'de-dtz-format', title: 'Как устроен языковой экзамен B1 (DTZ в Германии, ÖIF в Австрии)',
        theory: `<p>Для гражданства и в Германии, и в Австрии нужен немецкий на уровне <b>B1</b>. Чаще всего его подтверждают экзаменом в конце интеграционного курса: в Германии это <b>Deutsch-Test für Zuwanderer (DTZ)</b>, в Австрии — <b>Integrationsprüfung B1</b> Австрийского интеграционного фонда (ÖIF). Тест на знание страны (Einbürgerungstest / Staatsbürgerschaftsprüfung) — отдельный экзамен, к нему готовят курсы «Тест на гражданство».</p>
<p><b>DTZ (Германия)</b> — экзамен сразу на два уровня, A2 и B1: какой уровень вы получите, зависит от результата.</p>
<ul>
<li><b>Hören</b> (аудирование) — 4 части, около 25 минут: сообщения на автоответчике, объявления и новости по радио, короткие разговоры, мнения людей на одну тему.</li>
<li><b>Lesen</b> (чтение) — 5 частей, 45 минут: указатели и оглавления, объявления, письма и сообщения, короткие статьи, текст с пропусками.</li>
<li><b>Schreiben</b> (письмо) — 30 минут: одно письмо или e-mail, обычно на выбор из двух заданий. В задании 4 пункта — о каждом нужно что-то написать.</li>
<li><b>Sprechen</b> (устная часть) — обычно вдвоём с другим кандидатом, 3 части: рассказать о себе, рассказать о своём опыте по картинке, вместе что-то спланировать.</li>
<li>Для сертификата <b>B1</b> нужен уровень B1 в устной части и ещё в одной из письменных: в «Hören + Lesen» или в «Schreiben».</li>
</ul>
<p><b>Integrationsprüfung B1 (Австрия, ÖIF)</b>: письменная часть — <b>140 минут</b> (чтение, аудирование, письмо и блок вопросов <b>Werte- und Orientierungswissen</b> — ценности и жизнь в Австрии), устная — около <b>16 минут</b>, тоже в паре. Языковая часть и блок ценностей оцениваются отдельно, засчитывают экзамен, когда сданы оба.</p>
<p><b>Как заниматься в этом курсе.</b> Каждый урок — одна часть экзамена: теория и типичные фразы, потом задания в формате экзамена. Тексты к урокам лежат в библиотеке на полке «Тексты для чтения» с темой «${'Экзамен B1'}»: у каждого есть перевод и озвучка. В уроках Hören нажмите «Прослушать» и отвечайте на слух — текст можно открыть, если не расслышали.</p>
<p><b>Официальные материалы и модельные тесты:</b></p>
<ul>
<li>${a(L.goethe, 'Goethe-Institut: Deutsch-Test für Zuwanderer')} — описание и задания-образцы для каждой части (${a(L.goetheHoeren, 'Hören')}, ${a(L.goetheSprechen, 'Sprechen')})</li>
<li>${a(L.bamf, 'BAMF: экзамен интеграционного курса')}</li>
<li>${a(L.oeif, 'ÖIF: форматы экзаменов')} и ${a(L.oeifWerte, 'примеры вопросов «Werte und Orientierung» B1 (PDF)')}</li>
<li>${a(L.sprachportal, 'Sprachportal ÖIF')} — бесплатные модельные тесты и упражнения</li>
</ul>
<table><tr><td>die Prüfung, die Prüfungsvorbereitung</td><td>экзамен, подготовка к экзамену</td></tr><tr><td>schriftlich / mündlich</td><td>письменный / устный</td></tr><tr><td>der Prüfer, die Prüferin</td><td>экзаменатор</td></tr><tr><td>die Aufgabe, der Teil</td><td>задание, часть</td></tr><tr><td>ankreuzen</td><td>отметить крестиком</td></tr><tr><td>der Antwortbogen</td><td>бланк ответов</td></tr><tr><td>bestanden / nicht bestanden</td><td>сдан / не сдан</td></tr></table>`,
        exercises: [
          { type: 'choice', q: 'Как расшифровывается DTZ?', options: ['Deutsch-Test für Zuwanderer', 'Deutsch-Test für Zertifikate', 'Deutsches Testzentrum'], a: 'Deutsch-Test für Zuwanderer' },
          { type: 'choice', q: 'На какие уровни рассчитан DTZ?', options: ['B1 и B2', 'A2 и B1', 'Только B1'], a: 'A2 и B1' },
          { type: 'choice', q: 'Сколько частей в Hören (DTZ)?', options: ['5', '4', '2'], a: '4' },
          { type: 'choice', q: 'Сколько частей в Lesen (DTZ)?', options: ['4', '3', '5'], a: '5' },
          { type: 'choice', q: 'Сколько времени на Schreiben в DTZ?', options: ['60 минут', '30 минут', '15 минут'], a: '30 минут' },
          { type: 'choice', q: 'Как обычно сдают устную часть?', options: ['Письменно', 'Вдвоём с другим кандидатом', 'Одному по телефону'], a: 'Вдвоём с другим кандидатом' },
          { type: 'choice', q: 'Что нужно для сертификата B1 в DTZ?', options: ['B1 только в письме', 'B1 только в чтении', 'B1 в устной части и в одной из письменных'], a: 'B1 в устной части и в одной из письменных' },
          { type: 'choice', q: 'Какой блок есть в австрийском экзамене ÖIF, но не в DTZ?', options: ['Werte- und Orientierungswissen', 'Диктант', 'Перевод на родной язык'], a: 'Werte- und Orientierungswissen' },
          { type: 'choice', q: 'Сколько длится письменная часть Integrationsprüfung B1 (ÖIF)?', options: ['140 минут', '60 минут', '100 минут'], a: '140 минут' },
          { type: 'input', q: '«Устный» по-немецки: ___', a: 'mündlich' }
        ]
      },
      {
        id: 'de-dtz-hoeren-1', title: 'Hören: сообщения на автоответчике и объявления',
        theory: `<p><b>Hören, Teil 1</b> — сообщения на автоответчике (<i>Anrufbeantworter</i>): звонят из врачебной практики, мастерской, с работы, друзья. <b>Teil 2</b> — объявления на вокзале и в магазине, погода и дорожная обстановка по радио. К каждому тексту один вопрос и три варианта ответа.</p>
<p><b>Стратегия:</b></p>
<ul>
<li>Сначала прочитайте вопрос и варианты: что нужно услышать — время, место, номер, цену?</li>
<li>В тексте часто звучат <b>все три варианта</b>, но верен только один. Ловите слова-перевёртыши: <i>leider, nicht, sondern, statt, verschoben, trotzdem</i>.</li>
<li>Время и числа повторяйте про себя: <i>Viertel nach zehn = 10:15, halb drei = 14:30</i>.</li>
</ul>
<p>Тексты для тренировки целиком: ${txt('de-l-b1-anrufbeantworter', 'Nachrichten auf dem Anrufbeantworter')} и ${txt('de-l-b1-durchsagen', 'Durchsagen am Bahnhof, im Kaufhaus und im Radio')}. Сначала слушайте, не глядя в текст.</p>
<table><tr><td>der Termin verschieben / absagen</td><td>перенести / отменить встречу</td></tr><tr><td>zurückrufen</td><td>перезвонить</td></tr><tr><td>das Gleis, die Abfahrt, die Verspätung</td><td>путь, отправление, опоздание</td></tr><tr><td>der Stau, der Unfall, die Umleitung</td><td>пробка, авария, объезд</td></tr><tr><td>das Angebot, günstiger, die Etage</td><td>предложение, дешевле, этаж</td></tr><tr><td>geöffnet / geschlossen</td><td>открыто / закрыто</td></tr></table>`,
        exercises: [
          { type: 'choice', audio: 'Guten Tag, hier ist die Zahnarztpraxis Doktor Weber. Ihr Termin am Mittwoch um neun Uhr muss leider ausfallen. Wir können Ihnen stattdessen Freitag um elf Uhr anbieten. Bitte rufen Sie uns kurz zurück.', q: 'Wann ist der neue Termin?', options: ['Freitag um 11 Uhr', 'Mittwoch um 9 Uhr', 'Freitag um 9 Uhr'], a: 'Freitag um 11 Uhr' },
          { type: 'choice', audio: 'Hallo, hier ist Lena. Wir wollten uns ja morgen um sieben im Restaurant treffen. Das Restaurant hat aber Ruhetag. Lass uns lieber zu mir nach Hause gehen. Ich koche etwas. Bring einfach einen Salat mit!', q: 'Wo treffen sie sich?', options: ['Bei Lena', 'Im Restaurant', 'Im Café'], a: 'Bei Lena' },
          { type: 'choice', audio: 'Hier ist die Fahrradwerkstatt Schulz. Ihr Fahrrad ist fertig. Wir haben die Bremsen und das Licht repariert. Das kostet fünfundvierzig Euro. Sie können es ab morgen um neun Uhr abholen.', q: 'Was soll die Person tun?', options: ['Heute noch anrufen', 'Neue Bremsen kaufen', 'Das Fahrrad ab morgen abholen'], a: 'Das Fahrrad ab morgen abholen' },
          { type: 'choice', audio: 'Guten Morgen, hier ist die Kita Sonnenschein. Ihre Tochter hat seit einer Stunde Fieber. Bitte holen Sie sie so schnell wie möglich ab. Wenn Sie nicht kommen können, rufen Sie bitte den Vater an.', q: 'Warum ruft die Kita an?', options: ['Die Kita schließt früher.', 'Der Vater hat angerufen.', 'Die Tochter ist krank.'], a: 'Die Tochter ist krank.' },
          { type: 'choice', audio: 'Achtung an Gleis drei. Der Intercity nach München, Abfahrt zwölf Uhr zehn, hat heute etwa zwanzig Minuten Verspätung. Wir bitten um Entschuldigung.', q: 'Wann fährt der Zug ungefähr ab?', options: ['Um 12:30 Uhr', 'Um 12:10 Uhr', 'Um 12:20 Uhr'], a: 'Um 12:30 Uhr' },
          { type: 'choice', audio: 'Liebe Kundinnen und Kunden, unser Markt schließt heute wegen einer Betriebsversammlung schon um achtzehn Uhr. Ab morgen sind wir wieder wie gewohnt bis zweiundzwanzig Uhr für Sie da.', q: 'Was ist heute anders?', options: ['Der Markt schließt früher.', 'Es gibt Sonderangebote.', 'Der Markt öffnet später.'], a: 'Der Markt schließt früher.' },
          { type: 'choice', audio: 'Und nun der Verkehr: Die Brücke in der Innenstadt ist wegen Bauarbeiten bis Freitag gesperrt. Die Busse der Linie vier fahren eine Umleitung über den Hauptbahnhof.', q: 'Was passiert mit dem Bus Nummer 4?', options: ['Er fährt nur am Freitag.', 'Er fährt nicht.', 'Er fährt über den Hauptbahnhof.'], a: 'Er fährt über den Hauptbahnhof.' },
          { type: 'choice', audio: 'Das Wetter morgen: Im Norden bleibt es den ganzen Tag bewölkt und kühl, im Süden scheint die Sonne bei bis zu zweiundzwanzig Grad. Am Abend kann es im Süden Gewitter geben.', q: 'Wie wird das Wetter morgen im Süden?', options: ['Sonnig, am Abend vielleicht Gewitter', 'Bewölkt und kühl', 'Den ganzen Tag Regen'], a: 'Sonnig, am Abend vielleicht Gewitter' },
          { type: 'choice', audio: 'Guten Tag, Frau Novak, hier ist Thomas vom Jobcenter. Für unser Gespräch am Montag brauche ich noch Ihre Mietbescheinigung. Bitte bringen Sie sie mit oder schicken Sie sie vorher per Post.', q: 'Was braucht Thomas?', options: ['Die Mietbescheinigung', 'Einen neuen Termin', 'Den Reisepass'], a: 'Die Mietbescheinigung' },
          { type: 'choice', audio: 'Eine Durchsage der Stadtwerke: Am Donnerstag wird zwischen acht und zwölf Uhr im Stadtteil Nord das Wasser abgestellt. Bitte füllen Sie sich vorher etwas Wasser ab.', q: 'Was gibt es am Donnerstagvormittag im Stadtteil Nord nicht?', options: ['Busse', 'Strom', 'Wasser'], a: 'Wasser' }
        ]
      },
      {
        id: 'de-dtz-hoeren-2', title: 'Hören: разговоры в быту и мнения',
        theory: `<p><b>Hören, Teil 3</b> — короткие разговоры: в аптеке, у врача, на работе, в ведомстве. Вопросы — «richtig / falsch» и выбор из трёх вариантов. <b>Teil 4</b> — несколько человек высказываются на одну тему (по радио). Нужно понять, <b>кто что думает</b>: за, против или «и да, и нет».</p>
<p><b>Как слышать мнение:</b></p>
<table>
<tr><td>Ich finde es gut, dass … / Ich bin dafür.</td><td>за</td></tr>
<tr><td>Ich bin dagegen. / Das finde ich nicht richtig.</td><td>против</td></tr>
<tr><td>Einerseits …, andererseits … / Ich bin unsicher.</td><td>и да, и нет</td></tr>
<tr><td>Meiner Meinung nach … / Ich glaube, …</td><td>по-моему …</td></tr>
</table>
<p>Тексты: ${txt('de-l-b1-gespraeche', 'Gespräche im Alltag')} и ${txt('de-l-b1-meinungen-handy', 'Meinungen: Brauchen Kinder ein eigenes Handy?')}.</p>`,
        exercises: [
          { type: 'choice', audio: '— Guten Tag, ich habe ein Rezept vom Arzt. — Das Medikament haben wir leider nicht da. Ich kann es bestellen, dann ist es morgen ab elf Uhr hier.', q: 'Die Frau bekommt das Medikament sofort.', options: [R, F], a: F },
          { type: 'choice', audio: '— Thomas, kannst du am Samstag für mich arbeiten? — Am Samstag kann ich leider nicht, aber am Sonntag schon. — Das hilft mir nicht. Dann frage ich Lena.', q: 'Wen fragt die Frau als Nächstes?', options: ['Lena', 'Thomas', 'Ihre Schwester'], a: 'Lena' },
          { type: 'choice', audio: '— Ich möchte mich anmelden. — Haben Sie einen Termin? — Nein. — Ohne Termin geht es nur am Donnerstag. Bringen Sie dann Ihren Pass und die Bestätigung vom Vermieter mit.', q: 'Ohne Termin kann man sich nur am Donnerstag anmelden.', options: [R, F], a: R },
          { type: 'choice', audio: '— Herr Doktor, muss ich die Tabletten vor dem Essen nehmen? — Nein, immer nach dem Essen, dreimal am Tag. Und bitte kein Alkohol.', q: 'Wann soll man die Tabletten nehmen?', options: ['Vor dem Essen', 'Nur am Abend', 'Nach dem Essen'], a: 'Nach dem Essen' },
          { type: 'choice', audio: '— Entschuldigung, wo finde ich Waschmittel? — Im Erdgeschoss gibt es das nicht mehr. Fahren Sie mit der Rolltreppe in den Keller, dort ganz hinten links.', q: 'Wo ist das Waschmittel?', options: ['Im Erdgeschoss', 'Im Keller', 'Im ersten Stock'], a: 'Im Keller' },
          { type: 'choice', audio: '— Kommst du morgen mit zum Elternabend? — Ich muss leider bis acht arbeiten. Kannst du bitte allein gehen und mir danach alles erzählen?', q: 'Der Mann geht morgen zum Elternabend.', options: [R, F], a: F },
          { type: 'choice', audio: 'Jonas: Meine Tochter hat mit zehn ein Handy bekommen. Der Schulweg ist lang, und ich finde es gut, dass sie mich anrufen kann.', q: 'Was denkt Jonas über Handys für Kinder?', options: ['Er ist unsicher.', 'Er ist dafür.', 'Er ist dagegen.'], a: 'Er ist dafür.' },
          { type: 'choice', audio: 'Sara: Ich sehe jeden Tag, dass sich viele Kinder schlechter konzentrieren können. Ich bin dafür, dass Kinder erst mit vierzehn ein eigenes Smartphone bekommen.', q: 'Was meint Sara?', options: ['Kinder sollen früh ein Smartphone haben.', 'Kinder sollen erst mit 14 ein Smartphone haben.', 'Smartphones sind in der Schule wichtig.'], a: 'Kinder sollen erst mit 14 ein Smartphone haben.' },
          { type: 'choice', audio: 'Paul: Einerseits ist es praktisch, wenn man die Enkel erreichen kann. Andererseits sehe ich, wie viel Zeit sie im Internet verbringen.', q: 'Wie ist Pauls Meinung?', options: ['Er sieht Vor- und Nachteile.', 'Er ist dafür.', 'Er ist dagegen.'], a: 'Er sieht Vor- und Nachteile.' },
          { type: 'choice', audio: 'Anna: Ich arbeite seit zwei Jahren im Homeoffice. Ich spare viel Zeit, weil ich nicht fahren muss. Aber mir fehlen die Kollegen, und manchmal arbeite ich zu lange.', q: 'Was sagt Anna über das Homeoffice?', options: ['Es hat nur Vorteile.', 'Es hat Vorteile und Nachteile.', 'Sie möchte nie mehr zu Hause arbeiten.'], a: 'Es hat Vorteile und Nachteile.' }
        ]
      },
      {
        id: 'de-dtz-lesen-1', title: 'Lesen: указатели, оглавления и объявления',
        theory: `<p><b>Lesen, Teil 1</b> — указатель в здании (<i>Wegweiser</i>) или оглавление: вы ищете, куда идти или где найти информацию. <b>Teil 2</b> — объявления: к каждой ситуации подходит одно объявление, иногда ни одно (<i>keine Anzeige passt</i>).</p>
<p><b>Пример указателя — Rathaus:</b></p>
<table>
<tr><td>Erdgeschoss</td><td>Information · Bürgeramt (An- und Ummeldung, Personalausweis, Reisepass) · Fundbüro</td></tr>
<tr><td>1. Stock</td><td>Standesamt (Geburt, Heirat) · Ausländerbehörde · Einbürgerung</td></tr>
<tr><td>2. Stock</td><td>Sozialamt · Wohngeldstelle · Jugendamt (Kita-Plätze, Elterngeld)</td></tr>
<tr><td>3. Stock</td><td>Bauamt · Kasse · Bürgermeisterin</td></tr>
</table>
<p><b>Объявления</b> к урокам — в тексте ${txt('de-l-b1-anzeigen', 'Kleinanzeigen: Was passt zu wem?')}; коротко:</p>
<ol>
<li>Deutschkurs am Abend, B1, Prüfungsvorbereitung DTZ (Volkshochschule)</li>
<li>Familie sucht Person, die dienstags und donnerstags die Kinder von der Schule abholt</li>
<li>Zwei-Zimmer-Wohnung mit Balkon, 650 € warm, keine Haustiere</li>
<li>Reparatur-Café: Fahrräder, Lampen, kleine Elektrogeräte, kostenlos</li>
<li>Gebrauchte Waschmaschine, 120 €, nur Abholung</li>
<li>Kostenlose Beratung für Zugewanderte: Briefe von Ämtern, Anträge, Kurssuche</li>
</ol>
<p><b>Стратегия:</b> подчёркивайте в ситуации ключевые условия (кто, когда, сколько стоит, что нельзя) и проверяйте каждое в объявлении. Одно несовпадение — объявление не подходит.</p>`,
        exercises: [
          { type: 'choice', q: 'Rathaus: Sie haben Ihre Geldbörse im Bus verloren. Wohin gehen Sie?', options: ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock'], a: 'Erdgeschoss' },
          { type: 'choice', q: 'Rathaus: Ihr Kind ist geboren. Sie möchten die Geburt anmelden.', options: ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock'], a: '1. Stock' },
          { type: 'choice', q: 'Rathaus: Sie suchen einen Kita-Platz für Ihren Sohn.', options: ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock'], a: '2. Stock' },
          { type: 'choice', q: 'Rathaus: Sie sind in eine neue Wohnung gezogen und müssen sich ummelden.', options: ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock'], a: 'Erdgeschoss' },
          { type: 'choice', q: 'Rathaus: Sie möchten einen Antrag auf Einbürgerung stellen.', options: ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock'], a: '1. Stock' },
          { type: 'choice', q: 'Объявления: Ihre Lampe ist kaputt. Sie möchten sie nicht wegwerfen, aber Sie haben wenig Geld.', options: ['Anzeige 1', 'Anzeige 4', 'Anzeige 5', 'keine Anzeige'], a: 'Anzeige 4' },
          { type: 'choice', q: 'Объявления: Sie arbeiten tagsüber und möchten sich auf die Deutschprüfung vorbereiten.', options: ['Anzeige 1', 'Anzeige 2', 'Anzeige 6', 'keine Anzeige'], a: 'Anzeige 1' },
          { type: 'choice', q: 'Объявления: Sie haben einen Brief vom Jobcenter bekommen und verstehen ihn nicht.', options: ['Anzeige 1', 'Anzeige 3', 'Anzeige 6', 'keine Anzeige'], a: 'Anzeige 6' },
          { type: 'choice', q: 'Объявления: Sie suchen eine Wohnung für sich und Ihren Hund.', options: ['Anzeige 2', 'Anzeige 3', 'Anzeige 5', 'keine Anzeige'], a: 'keine Anzeige' },
          { type: 'choice', q: 'Объявления: Sie haben dienstags und donnerstags nachmittags frei und möchten etwas Geld verdienen.', options: ['Anzeige 2', 'Anzeige 4', 'Anzeige 6', 'keine Anzeige'], a: 'Anzeige 2' }
        ]
      },
      {
        id: 'de-dtz-lesen-2', title: 'Lesen: письма, сообщения из ведомств и школы',
        theory: `<p><b>Lesen, Teil 3–4</b> — письма и короткие тексты из жизни: от управляющей компании, из ведомства, из школы, статьи из газеты. Задания: «richtig / falsch» и выбор из трёх вариантов.</p>
<p>Прочитайте сначала тексты: ${txt('de-l-b1-hausverwaltung', 'Brief der Hausverwaltung')}, ${txt('de-l-b1-einladung-amt', 'Einladung zur Einbürgerungsbehörde')}, ${txt('de-l-b1-elternbrief', 'Elternbrief: Ausflug in den Zoo')}. Задания ниже — по этим текстам.</p>
<p><b>Ловушки в официальных письмах:</b></p>
<table>
<tr><td>spätestens bis …</td><td>не позднее …</td></tr>
<tr><td>im Original / eine Kopie</td><td>оригинал / копия</td></tr>
<tr><td>kostenlos / im Preis enthalten</td><td>бесплатно / включено в цену</td></tr>
<tr><td>einen Termin wahrnehmen / absagen / vereinbaren</td><td>прийти на встречу / отменить / договориться</td></tr>
<tr><td>Bitte sorgen Sie dafür, dass …</td><td>Пожалуйста, позаботьтесь, чтобы …</td></tr>
<tr><td>im Auftrag (i. A.)</td><td>по поручению (подпись сотрудника)</td></tr>
</table>
<p>«Richtig» — только если в тексте сказано именно это. Если в тексте об этом ничего нет или сказано иначе — «falsch».</p>`,
        exercises: [
          { type: 'choice', q: 'Hausverwaltung: Der Techniker kontrolliert die Heizung in allen Wohnungen.', options: [R, F], a: R },
          { type: 'choice', q: 'Hausverwaltung: Den genauen Termin bekommen die Mieter per Post.', options: [R, F], a: F },
          { type: 'choice', q: 'Hausverwaltung: Was kostet die Kontrolle für die Mieter?', options: ['35 Euro', '20 Euro pro Heizkörper', 'Nichts, sie ist in den Nebenkosten enthalten.'], a: 'Nichts, sie ist in den Nebenkosten enthalten.' },
          { type: 'choice', q: 'Hausverwaltung: Wann muss man 35 Euro bezahlen?', options: ['Wenn man den Termin bis zum 9. Oktober ändert.', 'Wenn der Techniker ein zweites Mal kommen muss.', 'Wenn man einem Nachbarn den Schlüssel gibt.'], a: 'Wenn der Techniker ein zweites Mal kommen muss.' },
          { type: 'choice', q: 'Einbürgerungsbehörde: Frau Novak soll die Unterlagen als Kopie schicken.', options: [R, F], a: F },
          { type: 'choice', q: 'Einbürgerungsbehörde: Welche Unterlage soll Frau Novak NICHT mitbringen?', options: ['Die Gehaltsabrechnungen', 'Ihre Geburtsurkunde', 'Das B1-Zertifikat'], a: 'Ihre Geburtsurkunde' },
          { type: 'choice', q: 'Einbürgerungsbehörde: Bis wann muss man absagen, wenn man nicht kommen kann?', options: ['Spätestens drei Tage vorher', 'Spätestens eine Woche vorher', 'Am Tag des Termins'], a: 'Spätestens drei Tage vorher' },
          { type: 'choice', q: 'Einbürgerungsbehörde: Wer mehr als 15 Minuten zu spät kommt, bekommt einen neuen Termin.', options: [R, F], a: R },
          { type: 'choice', q: 'Elternbrief: Die Kinder fahren mit dem Bus in den Zoo.', options: [R, F], a: R },
          { type: 'choice', q: 'Elternbrief: Was sollen Eltern tun, wenn sie die 9 Euro nicht bezahlen können?', options: ['Das Kind zu Hause lassen', 'Das Geld später überweisen', 'Mit der Lehrerin sprechen'], a: 'Mit der Lehrerin sprechen' }
        ]
      },
      {
        id: 'de-dtz-lesen-3', title: 'Lesen: текст с пропусками (письмо)',
        theory: `<p>В последней части Lesen — <b>письмо с пропусками</b>: в каждый пропуск нужно выбрать подходящее слово. Проверяется грамматика B1: предлоги, союзы, местоимения, формы глаголов.</p>
<p><b>Что чаще всего пропускают:</b></p>
<ul>
<li>союзы: <i>weil, dass, wenn, ob, obwohl, damit</i> (глагол в конце!) и <i>denn, aber, deshalb, trotzdem</i>;</li>
<li>предлоги и падежи: <i>seit, für, bei, mit, nach, auf</i>;</li>
<li>возвратные и относительные местоимения: <i>mich, sich, der, die, das, den</i>;</li>
<li>Konjunktiv II в вежливой просьбе: <i>Könnten Sie …? Ich würde gern …</i></li>
</ul>
<p><b>Письмо для заданий:</b><br><i>Sehr geehrte Damen und Herren,<br>ich interessiere mich (1) ___ Ihren Deutschkurs B1. Ich wohne (2) ___ drei Jahren in Deutschland und möchte im Sommer die Prüfung machen, (3) ___ ich für die Einbürgerung ein B1-Zertifikat brauche. Leider arbeite ich bis 17 Uhr. (4) ___ suche ich einen Kurs am Abend. (5) ___ Sie mir bitte sagen, wie viel der Kurs kostet? Ich möchte auch wissen, (6) ___ es eine Ermäßigung gibt. Ich habe einen Sohn, (7) ___ acht Jahre alt ist. Gibt es während des Kurses eine Kinderbetreuung? Ich freue (8) ___ auf Ihre Antwort.<br>Mit freundlichen Grüßen</i></p>`,
        exercises: [
          { type: 'choice', q: '(1) Ich interessiere mich ___ Ihren Deutschkurs B1.', options: ['auf', 'für', 'an'], a: 'für' },
          { type: 'choice', q: '(2) Ich wohne ___ drei Jahren in Deutschland.', options: ['seit', 'nach', 'vor'], a: 'seit' },
          { type: 'choice', q: '(3) …die Prüfung machen, ___ ich für die Einbürgerung ein B1-Zertifikat brauche.', options: ['denn', 'deshalb', 'weil'], a: 'weil' },
          { type: 'choice', q: '(4) Leider arbeite ich bis 17 Uhr. ___ suche ich einen Kurs am Abend.', options: ['Weil', 'Obwohl', 'Deshalb'], a: 'Deshalb' },
          { type: 'choice', q: '(5) ___ Sie mir bitte sagen, wie viel der Kurs kostet?', options: ['Sollten', 'Könnten', 'Müssten'], a: 'Könnten' },
          { type: 'choice', q: '(6) Ich möchte auch wissen, ___ es eine Ermäßigung gibt.', options: ['ob', 'dass', 'wenn'], a: 'ob' },
          { type: 'choice', q: '(7) Ich habe einen Sohn, ___ acht Jahre alt ist.', options: ['den', 'der', 'dem'], a: 'der' },
          { type: 'choice', q: '(8) Ich freue ___ auf Ihre Antwort.', options: ['sich', 'mich', 'mir'], a: 'mich' },
          { type: 'choice', q: 'Ich gehe heute zum Kurs, ___ ich müde bin.', options: ['obwohl', 'trotzdem', 'weil'], a: 'obwohl' },
          { type: 'choice', q: 'Ich lerne jeden Tag, ___ ich die Prüfung bestehe.', options: ['ob', 'denn', 'damit'], a: 'damit' }
        ]
      },
      {
        id: 'de-dtz-schreiben', title: 'Schreiben: письмо, e-mail, жалоба',
        theory: `<p><b>Schreiben</b> — одно письмо за 30 минут, обычно на выбор из двух заданий. В задании есть ситуация и <b>4 пункта</b> (<i>Leitpunkte</i>): о каждом нужно написать хотя бы одно-два предложения. Если пункт пропущен, баллы теряются. Объём — примерно 80–100 слов.</p>
<p><b>Строение письма:</b> место и дата → обращение → вступление (почему пишете) → 4 пункта по порядку → просьба или вопрос → прощание и подпись.</p>
<table>
<tr><td><b>Официально</b> (ведомство, арендодатель, фирма)</td><td><b>Полуофициально / лично</b> (учительница, сосед, друг)</td></tr>
<tr><td>Sehr geehrte Damen und Herren, / Sehr geehrter Herr Schulz, / Sehr geehrte Frau Weber,</td><td>Liebe Frau Weber, / Lieber Paul, / Hallo Anna,</td></tr>
<tr><td>Mit freundlichen Grüßen</td><td>Viele Grüße / Liebe Grüße</td></tr>
<tr><td>Sie, Ihnen, Ihr (с большой буквы)</td><td>du, dich, dir / Sie</td></tr>
</table>
<p><b>Полезные фразы:</b></p>
<table>
<tr><td>Ich schreibe Ihnen, weil … / Leider muss ich mich beschweren.</td><td>Пишу вам, потому что … / К сожалению, вынужден(а) пожаловаться.</td></tr>
<tr><td>Seit … funktioniert … nicht.</td><td>С … не работает …</td></tr>
<tr><td>Ich habe schon … angerufen, aber …</td><td>Я уже звонил(а) …, но …</td></tr>
<tr><td>Könnten Sie bitte …? / Ich bitte Sie, … zu …</td><td>Не могли бы вы …? / Прошу вас …</td></tr>
<tr><td>Es tut mir leid, dass … / Entschuldigen Sie bitte, dass …</td><td>Мне жаль, что … / Извините, что …</td></tr>
<tr><td>Vielen Dank im Voraus.</td><td>Заранее спасибо.</td></tr>
</table>
<p>Образцы: ${txt('de-l-b1-beschwerde', 'Beschwerde an den Vermieter')} (официально) и ${txt('de-l-b1-email-kurs', 'E-Mail an die Kursleiterin')} (полуофициально). Тренируйтесь: возьмите задание из образца, закройте текст и напишите своё письмо за 30 минут.</p>`,
        exercises: [
          { type: 'choice', q: 'Sie schreiben an die Ausländerbehörde. Welche Anrede passt?', options: ['Hallo Leute,', 'Lieber Herr Behörde,', 'Sehr geehrte Damen und Herren,'], a: 'Sehr geehrte Damen und Herren,' },
          { type: 'choice', q: 'Welcher Gruß passt am Ende eines Briefes an den Vermieter?', options: ['Tschüss!', 'Bis bald, dein Paul', 'Mit freundlichen Grüßen'], a: 'Mit freundlichen Grüßen' },
          { type: 'choice', q: 'Sie schreiben Ihrer Kursleiterin Frau Weber. Welche Anrede passt?', options: ['Hallo Weber,', 'Sehr geehrte Damen und Herren,', 'Liebe Frau Weber,'], a: 'Liebe Frau Weber,' },
          { type: 'choice', q: 'Wie viele Punkte aus der Aufgabe müssen Sie im Brief behandeln?', options: ['Alle vier', 'Nur den ersten', 'Zwei davon'], a: 'Alle vier' },
          { type: 'choice', q: 'Welcher Satz ist eine höfliche Bitte?', options: ['Schicken Sie sofort einen Techniker!', 'Sie müssen einen Techniker schicken.', 'Könnten Sie bitte einen Techniker schicken?'], a: 'Könnten Sie bitte einen Techniker schicken?' },
          { type: 'choice', q: 'Wie beginnt man eine Beschwerde?', options: ['Herzlichen Glückwunsch zu …', 'Leider muss ich mich über … beschweren.', 'Ich freue mich sehr über …'], a: 'Leider muss ich mich über … beschweren.' },
          { type: 'choice', q: '___ zwei Wochen funktioniert die Waschmaschine nicht.', options: ['Vor', 'Seit', 'Für'], a: 'Seit' },
          { type: 'choice', q: 'Sie entschuldigen sich. Welcher Satz passt?', options: ['Es tut mir leid, dass ich nicht kommen konnte.', 'Ich habe keine Lust zu kommen.', 'Ich bin froh, dass ich nicht kommen konnte.'], a: 'Es tut mir leid, dass ich nicht kommen konnte.' },
          { type: 'choice', q: 'In einem formellen Brief schreibt man…', options: ['ihr, euch, euer', 'du, dir, dein', 'Sie, Ihnen, Ihr'], a: 'Sie, Ihnen, Ihr' },
          { type: 'input', q: '«Заранее спасибо»: Vielen Dank im ___.', a: 'Voraus' }
        ]
      },
      {
        id: 'de-dtz-sprechen', title: 'Sprechen: о себе, по картинке, вместе планируем',
        theory: `<p>Устная часть идёт обычно <b>вдвоём</b> с другим кандидатом, в комнате два экзаменатора.</p>
<p><b>Teil 1 — sich vorstellen.</b> Расскажите о себе по ключевым словам: <i>Name, Geburtsort, Wohnort, Arbeit / Beruf, Familie, Sprachen</i>. Потом экзаменатор задаёт один-два вопроса — отвечайте полными предложениями.</p>
<p><b>Teil 2 — über Erfahrungen sprechen.</b> У каждого своя фотография на бытовую тему (покупки, транспорт, кухня, работа). Опишите, что на ней, и расскажите, как это у вас: здесь и на родине.</p>
<p><b>Teil 3 — gemeinsam etwas planen.</b> Вдвоём планируете дело: праздник, поездку, помощь соседу. Есть пункты (когда, где, что купить, кто что делает). Предлагайте, соглашайтесь, возражайте и в конце договоритесь.</p>
<table>
<tr><td>Auf dem Bild sieht man … / Im Vordergrund / Im Hintergrund …</td><td>На картинке видно … / На переднем плане / На заднем плане …</td></tr>
<tr><td>Ich glaube, … / Vielleicht …</td><td>Я думаю, … / Возможно …</td></tr>
<tr><td>Bei mir ist das so: … / In meinem Heimatland …</td><td>У меня так: … / На моей родине …</td></tr>
<tr><td>Ich schlage vor, … / Wie wäre es mit …? / Wollen wir …?</td><td>Предлагаю … / Как насчёт …? / Давай …?</td></tr>
<tr><td>Gute Idee! / Einverstanden. / Das finde ich super.</td><td>Хорошая идея! / Согласен(на). / Отлично.</td></tr>
<tr><td>Das geht leider nicht, weil … / Ich habe eine andere Idee: …</td><td>Так не получится, потому что … / У меня другая идея: …</td></tr>
<tr><td>Ich kümmere mich um … / Also: … Abgemacht?</td><td>Я позабочусь о … / Итак: … Договорились?</td></tr>
</table>
<p>Образцы: ${txt('de-l-b1-vorstellen', 'Teil 1 und 2: Sich vorstellen')} и ${txt('de-l-b1-planen', 'Teil 3: Gemeinsam etwas planen')}. Слушайте их и повторяйте вслух.</p>`,
        exercises: [
          { type: 'choice', q: 'Teil 1: Welches Stichwort gehört NICHT zur Vorstellung?', options: ['Wohnort', 'Sprachen', 'Lieblingsfarbe', 'Familie'], a: 'Lieblingsfarbe' },
          { type: 'choice', q: 'Prüferin: «Wie lange wohnen Sie schon hier?» Welche Antwort passt?', options: ['Seit sechs Jahren.', 'In sechs Jahren.', 'Vor sechs Jahren.'], a: 'Seit sechs Jahren.' },
          { type: 'choice', q: 'Teil 2: Wie beginnt man eine Bildbeschreibung?', options: ['Ich schlage vor, …', 'Mit freundlichen Grüßen', 'Auf dem Bild sieht man …'], a: 'Auf dem Bild sieht man …' },
          { type: 'choice', q: 'Teil 2: Wie sprechen Sie über Ihre Erfahrung?', options: ['Sehr geehrte Damen und Herren …', 'Wollen wir zusammen …?', 'Bei mir ist das so: …'], a: 'Bei mir ist das so: …' },
          { type: 'choice', q: 'Teil 3: Wie macht man einen Vorschlag?', options: ['Freitag ist falsch.', 'Wie wäre es mit Freitag?', 'Ich weiß nicht.'], a: 'Wie wäre es mit Freitag?' },
          { type: 'choice', q: 'Teil 3: Sie sind einverstanden. Was sagen Sie?', options: ['Das geht leider nicht.', 'Ich habe eine andere Idee.', 'Gute Idee, das machen wir so.'], a: 'Gute Idee, das machen wir so.' },
          { type: 'choice', q: 'Teil 3: Sie sind NICHT einverstanden. Was ist höflich?', options: ['Mir egal.', 'Nein. Das ist Quatsch.', 'Das geht leider nicht, weil ich am Samstag arbeite.'], a: 'Das geht leider nicht, weil ich am Samstag arbeite.' },
          { type: 'choice', q: 'Teil 3: Sie übernehmen eine Aufgabe. Was sagen Sie?', options: ['Die Getränke sind teuer.', 'Ich kümmere mich um die Getränke.', 'Du kümmerst dich um alles.'], a: 'Ich kümmere mich um die Getränke.' },
          { type: 'choice', q: 'Am Ende von Teil 3 fasst man zusammen. Welcher Satz passt?', options: ['Also: Freitag im Kursraum, du bringst die Getränke. Abgemacht?', 'Auf Wiedersehen!', 'Ich wohne seit sechs Jahren hier.'], a: 'Also: Freitag im Kursraum, du bringst die Getränke. Abgemacht?' },
          { type: 'input', q: '«Согласен(на)» одним словом: ___', a: 'Einverstanden' }
        ]
      },
      {
        id: 'de-dtz-oeif', title: 'Австрия: Integrationsprüfung B1 и «Werte und Orientierung»',
        theory: `<p>В Австрии языковой экзамен для гражданства — обычно <b>Integrationsprüfung B1</b> ÖIF. Языковая часть похожа на DTZ (чтение, аудирование, письмо, устная часть в паре), но в письменную часть входит ещё блок <b>Werte- und Orientierungswissen</b>: вопросы о ценностях и правилах жизни в Австрии.</p>
<p><b>Темы блока</b> (по учебной программе ÖIF B1): общие сведения об Австрии, образование и язык, работа и экономика, здоровье, жильё и соседи, принципы совместной жизни (равноправие, свобода, правовое государство). Вопросы бывают двух видов: <b>richtig / falsch</b> и <b>выбор одного из трёх вариантов</b>.</p>
<p><b>Ключевые ценности</b>, о которых спрашивают: равноправие женщин и мужчин; свобода вероисповедания и мнения; запрет насилия, в том числе в семье; демократия и выборы; солидарность (социальное страхование); обязательное школьное образование.</p>
<p>Тексты: ${txt('de-l-b1-wohnen-at', 'Wohnen, Nachbarschaft und Zusammenleben')} и ${txt('de-l-b1-magistrat-wien', 'Brief vom Amt zur Staatsbürgerschaftsprüfung')}. Официально: ${a(L.oeif, 'форматы экзаменов ÖIF')}, ${a(L.oeifWerte, 'примеры вопросов B1 (PDF)')}, ${a(L.sprachportal, 'Sprachportal')}.</p>
<table><tr><td>die Gleichberechtigung</td><td>равноправие</td></tr><tr><td>die Hausordnung, die Ruhezeit</td><td>правила дома, время тишины</td></tr><tr><td>der Meldezettel, sich anmelden</td><td>регистрационный бланк, регистрироваться</td></tr><tr><td>die Sozialversicherung</td><td>социальное страхование</td></tr><tr><td>die Schulpflicht</td><td>обязательное школьное образование</td></tr><tr><td>das Wahlrecht</td><td>избирательное право</td></tr></table>`,
        exercises: [
          { type: 'choice', q: 'In Österreich haben Frauen und Männer die gleichen Rechte.', options: [R, F], a: R },
          { type: 'choice', q: 'Ein Vater darf entscheiden, dass seine erwachsene Tochter nicht arbeiten darf.', options: [R, F], a: F },
          { type: 'choice', q: 'Gewalt in der Familie ist in Österreich eine private Angelegenheit und nicht verboten.', options: [R, F], a: F },
          { type: 'choice', q: 'Wer neu in eine Wohnung zieht, muss sich innerhalb von … anmelden.', options: ['drei Tagen', 'einem Jahr', 'drei Monaten'], a: 'drei Tagen' },
          { type: 'choice', q: 'Wofür zahlen Arbeitnehmer in Österreich Sozialversicherungsbeiträge?', options: ['Für den Urlaub', 'Für die Miete', 'Für Kranken-, Pensions- und Arbeitslosenversicherung'], a: 'Für Kranken-, Pensions- und Arbeitslosenversicherung' },
          { type: 'choice', q: 'Ihr Nachbar hört jede Nacht laute Musik. Was ist ein guter erster Schritt?', options: ['Sofort die Polizei rufen', 'Seine Tür beschädigen', 'Freundlich mit ihm sprechen'], a: 'Freundlich mit ihm sprechen' },
          { type: 'choice', q: 'In Österreich darf jeder Mensch seine Religion frei wählen oder keine Religion haben.', options: [R, F], a: R },
          { type: 'choice', q: 'Kinder müssen in Österreich … Jahre zur Schule gehen (Schulpflicht).', options: ['vier', 'neun', 'zwölf'], a: 'neun' },
          { type: 'choice', q: 'Wo gehört eine leere Glasflasche hin?', options: ['In den Bioabfall', 'In den Restmüll', 'In den Altglascontainer'], a: 'In den Altglascontainer' },
          { type: 'choice', q: 'Wer hat in Österreich bei der Nationalratswahl das Wahlrecht?', options: ['Österreichische Staatsbürgerinnen und -bürger ab 16', 'Nur Männer ab 18', 'Alle Menschen, die in Österreich wohnen'], a: 'Österreichische Staatsbürgerinnen und -bürger ab 16' },
          { type: 'choice', q: 'Brief vom Amt: Was darf man zur Staatsbürgerschaftsprüfung NICHT mitnehmen?', options: ['Einen Lichtbildausweis', 'Den Reisepass', 'Das Handy'], a: 'Das Handy' },
          { type: 'choice', q: 'Bei einem Notfall wählt man in Österreich die Rettung unter…', options: ['110', '144', '911'], a: '144' }
        ]
      }
    ]
  }
];
