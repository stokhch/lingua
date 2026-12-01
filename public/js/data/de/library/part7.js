// Библиотека немецкого, часть 7: тексты B1 в формате экзамена для гражданства — DTZ (Германия)
// и ÖIF-Integrationsprüfung (Австрия). Письма от ведомств и управляющей компании, объявления,
// сообщения на автоответчике, объявления на вокзале и по радио, мнения, образцы письма-жалобы
// и диалоги для устной части. Все тексты написаны специально для Лингвы (это не задания из
// официальных модельных тестов), у каждого — полный перевод. Поле lesson — урок курса «Экзамен B1»
// с заданиями к тексту в формате экзамена.
const T = 'Экзамен B1';
export const TEXTS = [
  {
    id: 'de-l-b1-hausverwaltung', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-lesen-2',
    title: 'Brief der Hausverwaltung: Wartung der Heizung',
    note: 'Lesen, Teil 3: прочитайте письмо и решите, верны ли утверждения в уроке «Lesen: письма и сообщения».',
    body: `Sehr geehrte Mieterinnen und Mieter,

in der Woche vom 12. bis 16. Oktober wird in allen Wohnungen die Heizung kontrolliert. Ein Techniker der Firma Wärme-Service kommt zu Ihnen in die Wohnung. Die Kontrolle dauert etwa zwanzig Minuten.

Den genauen Termin für Ihre Wohnung finden Sie auf dem Aushang im Treppenhaus. Bitte sorgen Sie dafür, dass die Heizkörper frei zugänglich sind. Stellen Sie keine Möbel direkt davor.

Wenn Sie an Ihrem Termin nicht zu Hause sind, können Sie einem Nachbarn den Schlüssel geben. Sie können auch einen neuen Termin vereinbaren. Rufen Sie dafür bis zum 9. Oktober unser Büro an. Für einen zweiten Besuch des Technikers müssen Sie 35 Euro bezahlen.

Die Kontrolle ist für Sie kostenlos. Die Kosten sind schon in den Nebenkosten enthalten.

Mit freundlichen Grüßen
Ihre Hausverwaltung Schulz`,
    translation: `Уважаемые жильцы!

На неделе с 12 по 16 октября во всех квартирах проверят отопление. К вам в квартиру придёт техник фирмы «Wärme-Service». Проверка длится около двадцати минут.

Точное время для вашей квартиры указано в объявлении на лестничной клетке. Пожалуйста, позаботьтесь о том, чтобы к батареям был свободный доступ. Не ставьте мебель прямо перед ними.

Если вас не будет дома в назначенное время, вы можете оставить ключ соседу. Можно также договориться о новом времени. Для этого позвоните в наш офис до 9 октября. За повторный визит техника нужно заплатить 35 евро.

Проверка для вас бесплатна. Её стоимость уже включена в коммунальные платежи.

С уважением,
ваша управляющая компания «Шульц»`
  },
  {
    id: 'de-l-b1-einladung-amt', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-lesen-2',
    title: 'Einladung zur Einbürgerungsbehörde',
    note: 'Письмо из ведомства по натурализации: какие документы принести и что делать, если не можете прийти.',
    body: `Sehr geehrte Frau Novak,

Sie haben am 3. März einen Antrag auf Einbürgerung gestellt. Wir laden Sie zu einem persönlichen Gespräch ein: am Dienstag, 14. Mai, um 9:30 Uhr, Zimmer 208.

Bitte bringen Sie zu diesem Termin folgende Unterlagen im Original mit: Ihren Reisepass, Ihren Aufenthaltstitel, das Zertifikat über Ihre Deutschkenntnisse auf dem Niveau B1 und die Bescheinigung über den bestandenen Einbürgerungstest. Außerdem brauchen wir Ihre Gehaltsabrechnungen der letzten sechs Monate.

Wenn Sie den Termin nicht wahrnehmen können, sagen Sie bitte spätestens drei Tage vorher ab. Das geht per E-Mail oder telefonisch von Montag bis Freitag zwischen 8 und 12 Uhr.

Bitte kommen Sie pünktlich. Wenn Sie mehr als fünfzehn Minuten zu spät kommen, müssen wir einen neuen Termin vergeben.

Mit freundlichen Grüßen
im Auftrag
Weber`,
    translation: `Уважаемая госпожа Новак!

3 марта вы подали заявление о натурализации. Приглашаем вас на личную беседу: во вторник, 14 мая, в 9:30, кабинет 208.

Пожалуйста, принесите на эту встречу оригиналы следующих документов: заграничный паспорт, вид на жительство, сертификат о знании немецкого на уровне B1 и справку о сданном тесте на натурализацию. Кроме того, нам нужны ваши расчётные листки по зарплате за последние шесть месяцев.

Если вы не сможете прийти, пожалуйста, отмените встречу не позднее чем за три дня. Это можно сделать по электронной почте или по телефону с понедельника по пятницу с 8 до 12 часов.

Пожалуйста, приходите вовремя. Если вы опоздаете больше чем на пятнадцать минут, нам придётся назначить новую дату.

С уважением,
по поручению,
Вебер`
  },
  {
    id: 'de-l-b1-elternbrief', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-lesen-2',
    title: 'Elternbrief: Ausflug in den Zoo',
    note: 'Письмо родителям из школы — частый текст в Lesen Teil 3.',
    body: `Liebe Eltern der Klasse 3b,

am Freitag, dem 20. Juni, machen wir einen Ausflug in den Zoo. Wir treffen uns um 8 Uhr vor der Schule und fahren gemeinsam mit dem Bus. Gegen 14 Uhr sind wir wieder an der Schule.

Der Eintritt und die Fahrt kosten zusammen 9 Euro pro Kind. Bitte geben Sie Ihrem Kind das Geld bis Mittwoch in einem Umschlag mit. Wenn Sie das Geld nicht bezahlen können, sprechen Sie mich bitte an. Der Förderverein der Schule hilft gern.

Bitte geben Sie Ihrem Kind etwas zu essen und genug zu trinken mit. Die Kinder sollen bequeme Schuhe und eine Regenjacke tragen.

Bitte füllen Sie den Abschnitt unten aus und geben Sie ihn bis Mittwoch zurück.

Viele Grüße
Julia Weber, Klassenlehrerin`,
    translation: `Дорогие родители учеников 3 «Б» класса!

В пятницу, 20 июня, мы едем на экскурсию в зоопарк. Встречаемся в 8 часов перед школой и едем все вместе на автобусе. Около 14 часов мы снова будем у школы.

Вход и проезд вместе стоят 9 евро на ребёнка. Пожалуйста, дайте ребёнку деньги в конверте до среды. Если вы не можете заплатить, пожалуйста, обратитесь ко мне. Попечительский союз школы охотно поможет.

Пожалуйста, дайте ребёнку с собой что-нибудь поесть и достаточно питья. Дети должны быть в удобной обуви и взять дождевик.

Пожалуйста, заполните отрывной талон внизу и верните его до среды.

С приветом,
Юлия Вебер, классный руководитель`
  },
  {
    id: 'de-l-b1-anzeigen', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-lesen-1',
    title: 'Kleinanzeigen: Was passt zu wem?',
    note: 'Lesen, Teil 2: подберите объявление к каждой ситуации в уроке «Lesen: указатели и объявления».',
    body: `Anzeige 1: Deutschkurs am Abend: Für Berufstätige, Niveau B1, Montag und Mittwoch von 18 bis 20:30 Uhr. Prüfungsvorbereitung DTZ. Volkshochschule, Anmeldung im Internet.

Anzeige 2: Kinderbetreuung gesucht: Familie mit zwei Kindern sucht eine zuverlässige Person, die dienstags und donnerstags die Kinder von der Schule abholt. Gute Bezahlung.

Anzeige 3: Zwei-Zimmer-Wohnung, 55 Quadratmeter, mit Balkon, ruhige Lage, nahe am Bahnhof. 650 Euro warm. Haustiere nicht erlaubt. Ab 1. August frei.

Anzeige 4: Reparatur-Café: Jeden ersten Samstag im Monat reparieren wir gemeinsam Fahrräder, Lampen und kleine Elektrogeräte. Kostenlos, Spenden willkommen.

Anzeige 5: Gebrauchte Waschmaschine zu verkaufen, drei Jahre alt, funktioniert sehr gut. 120 Euro. Nur Abholung.

Anzeige 6: Beratung für Zugewanderte: Wir helfen kostenlos bei Briefen von Ämtern, bei Anträgen und bei der Suche nach einem Kurs. Termine nach Vereinbarung.`,
    translation: `Объявление 1: Вечерний курс немецкого: для работающих, уровень B1, понедельник и среда с 18 до 20:30. Подготовка к экзамену DTZ. Народный университет, запись через интернет.

Объявление 2: Ищем няню: семья с двумя детьми ищет надёжного человека, который по вторникам и четвергам будет забирать детей из школы. Хорошая оплата.

Объявление 3: Двухкомнатная квартира, 55 квадратных метров, с балконом, тихое место, рядом с вокзалом. 650 евро вместе с отоплением. Домашние животные запрещены. Свободна с 1 августа.

Объявление 4: Ремонтное кафе: каждую первую субботу месяца мы вместе чиним велосипеды, лампы и мелкую электротехнику. Бесплатно, пожертвования приветствуются.

Объявление 5: Продаётся подержанная стиральная машина, три года, работает очень хорошо. 120 евро. Только самовывоз.

Объявление 6: Консультация для приезжих: бесплатно помогаем с письмами из ведомств, с заявлениями и с поиском курса. Встречи по договорённости.`
  },
  {
    id: 'de-l-b1-anrufbeantworter', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-hoeren-1',
    title: 'Nachrichten auf dem Anrufbeantworter',
    note: 'Hören, Teil 1: сначала только слушайте (кнопка звука у абзаца), потом читайте. Вопросы — в уроке «Hören: сообщения и объявления».',
    body: `Nachricht 1: Guten Tag, hier ist die Praxis Dr. Weber. Wir müssen Ihren Termin am Donnerstag leider verschieben, weil die Ärztin krank ist. Wir können Ihnen Montag um 10 Uhr oder Dienstag um 15 Uhr anbieten. Bitte rufen Sie uns zurück. Vielen Dank.

Nachricht 2: Hallo Sara, hier ist Anna. Ich stehe im Stau und komme zwanzig Minuten später. Wir treffen uns trotzdem vor dem Kino, nicht im Café. Die Karten habe ich schon. Bis gleich!

Nachricht 3: Hier ist das Autohaus Schulz. Ihr Auto ist fertig. Die Reparatur hat 280 Euro gekostet. Sie können das Auto heute bis 18 Uhr abholen, morgen haben wir geschlossen. Bitte bringen Sie den zweiten Schlüssel mit.

Nachricht 4: Guten Morgen, Frau Novak, hier spricht Paul aus der Personalabteilung. Ihre Unterlagen für den neuen Vertrag sind da. Bitte kommen Sie diese Woche in mein Büro und unterschreiben Sie. Ich bin jeden Tag bis 13 Uhr da, nur am Freitag nicht.`,
    translation: `Сообщение 1: Добрый день, это кабинет доктора Вебер. К сожалению, нам нужно перенести ваш приём в четверг, потому что врач заболела. Можем предложить вам понедельник в 10 часов или вторник в 15 часов. Пожалуйста, перезвоните нам. Большое спасибо.

Сообщение 2: Привет, Сара, это Анна. Я стою в пробке и приду на двадцать минут позже. Всё равно встречаемся перед кинотеатром, а не в кафе. Билеты у меня уже есть. До скорого!

Сообщение 3: Это автосалон «Шульц». Ваша машина готова. Ремонт стоил 280 евро. Вы можете забрать машину сегодня до 18 часов, завтра мы закрыты. Пожалуйста, принесите второй ключ.

Сообщение 4: Доброе утро, госпожа Новак, говорит Пауль из отдела кадров. Ваши документы для нового договора пришли. Пожалуйста, зайдите на этой неделе ко мне в кабинет и подпишите. Я на месте каждый день до 13 часов, только не в пятницу.`
  },
  {
    id: 'de-l-b1-durchsagen', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-hoeren-1',
    title: 'Durchsagen am Bahnhof, im Kaufhaus und im Radio',
    note: 'Hören, Teil 2: объявления и короткие новости. Слушайте каждое объявление и запоминайте главное: время, место, номер.',
    body: `Durchsage 1: Achtung am Gleis 4! Der Regionalexpress nach Hannover, planmäßige Abfahrt 10:15 Uhr, fährt heute von Gleis 7. Grund ist eine Reparatur an den Gleisen. Wir bitten um Ihr Verständnis.

Durchsage 2: Liebe Kundinnen und Kunden, nur heute: Alle Wintermäntel in der zweiten Etage sind dreißig Prozent günstiger. Unser Restaurant im Erdgeschoss bietet bis 14 Uhr ein Mittagsmenü für 8 Euro 90 an.

Durchsage 3: Und nun das Wetter für morgen: Am Vormittag ist es noch trocken, ab Mittag kommt von Westen Regen. Die Temperaturen liegen zwischen 8 und 12 Grad. Am Wochenende wird es wieder sonnig.

Durchsage 4: Der Verkehr: Auf der Autobahn A 2 zwischen Dortmund und Hamm gibt es nach einem Unfall zehn Kilometer Stau. Bitte fahren Sie vorsichtig und nutzen Sie, wenn möglich, eine andere Strecke.

Durchsage 5: Eine Information der Stadtbibliothek: Ab dem 1. Juli sind wir auch samstags von 10 bis 14 Uhr für Sie da. Der Bibliotheksausweis für Kinder bleibt kostenlos.`,
    translation: `Объявление 1: Внимание на пути 4! Региональный экспресс до Ганновера, отправление по расписанию в 10:15, сегодня отправляется с пути 7. Причина — ремонт путей. Просим отнестись с пониманием.

Объявление 2: Дорогие покупатели, только сегодня: все зимние пальто на третьем этаже на тридцать процентов дешевле. Наш ресторан на первом этаже до 14 часов предлагает обеденное меню за 8 евро 90.

Объявление 3: А теперь погода на завтра: до обеда ещё сухо, с полудня с запада придёт дождь. Температура от 8 до 12 градусов. На выходных снова будет солнечно.

Объявление 4: Дорожная обстановка: на автобане A 2 между Дортмундом и Хаммом после аварии пробка десять километров. Пожалуйста, будьте осторожны и по возможности выбирайте другой маршрут.

Объявление 5: Информация городской библиотеки: с 1 июля мы работаем и по субботам, с 10 до 14 часов. Читательский билет для детей остаётся бесплатным.`
  },
  {
    id: 'de-l-b1-gespraeche', level: 'B1', shelf: 'dialogs', topic: T, lesson: 'de-dtz-hoeren-2',
    title: 'Gespräche im Alltag',
    note: 'Hören, Teil 3: короткие разговоры в быту. К каждому — два вопроса в уроке «Hören: разговоры и мнения».',
    body: `Gespräch 1, in der Apotheke:
— Guten Tag, ich habe ein Rezept vom Arzt.
— Danke. Das Medikament haben wir leider nicht da. Ich kann es bestellen, dann ist es morgen ab 11 Uhr hier.
— Gut. Muss ich etwas bezahlen?
— Ja, fünf Euro Zuzahlung.

Gespräch 2, im Büro:
— Thomas, kannst du am Samstag für mich arbeiten? Meine Schwester heiratet.
— Am Samstag kann ich leider nicht, aber am Sonntag schon.
— Das hilft mir nicht. Dann frage ich Lena.

Gespräch 3, beim Bürgeramt:
— Guten Tag, ich bin umgezogen und möchte mich anmelden.
— Haben Sie einen Termin?
— Nein, leider nicht.
— Ohne Termin geht es nur am Donnerstag. Oder Sie buchen online einen Termin. Bringen Sie dann Ihren Pass und die Bestätigung vom Vermieter mit.

Gespräch 4, im Deutschkurs:
— Wann ist eigentlich die Prüfung?
— Am 15. Juni. Die schriftliche Prüfung ist am Vormittag, die mündliche am Nachmittag.
— Und bis wann müssen wir uns anmelden?
— Bis Ende Mai, im Sekretariat.`,
    translation: `Разговор 1, в аптеке:
— Добрый день, у меня рецепт от врача.
— Спасибо. К сожалению, этого лекарства у нас нет. Я могу его заказать, тогда оно будет здесь завтра с 11 часов.
— Хорошо. Мне нужно что-то платить?
— Да, доплата пять евро.

Разговор 2, в офисе:
— Томас, ты можешь в субботу поработать за меня? Моя сестра выходит замуж.
— В субботу, к сожалению, не могу, а в воскресенье — да.
— Это мне не поможет. Тогда спрошу Лену.

Разговор 3, в бюро по делам граждан:
— Добрый день, я переехал(а) и хочу зарегистрироваться.
— У вас есть запись?
— Нет, к сожалению.
— Без записи можно только в четверг. Или запишитесь онлайн. Принесите тогда паспорт и подтверждение от арендодателя.

Разговор 4, на курсе немецкого:
— А когда, собственно, экзамен?
— 15 июня. Письменный экзамен утром, устный — после обеда.
— А до какого числа нужно записаться?
— До конца мая, в секретариате.`
  },
  {
    id: 'de-l-b1-meinungen-handy', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-hoeren-2',
    title: 'Meinungen: Brauchen Kinder ein eigenes Handy?',
    note: 'Hören, Teil 4 / Lesen: три мнения на одну тему. Определите, кто за, кто против, а у кого «и да, и нет».',
    body: `Moderator: In unserer Sendung fragen wir heute: Ab wann soll ein Kind ein eigenes Handy haben? Wir haben drei Personen gefragt.

Jonas, 41, Vater von zwei Kindern: Meine Tochter hat mit zehn Jahren ein Handy bekommen, als sie auf die neue Schule gekommen ist. Der Schulweg ist lang, und ich finde es gut, dass sie mich anrufen kann. Aber wir haben klare Regeln: kein Handy beim Essen und nach 20 Uhr.

Sara, 35, Lehrerin: Ich sehe jeden Tag, dass viele Kinder sich schlechter konzentrieren können. In den Pausen spielen sie nicht mehr zusammen, sondern schauen auf den Bildschirm. Ich bin dafür, dass Kinder erst mit vierzehn ein eigenes Smartphone bekommen.

Paul, 68, Großvater: Ich bin da unsicher. Einerseits ist es praktisch, wenn man die Enkel erreichen kann. Andererseits sehe ich, wie viel Zeit sie im Internet verbringen. Vielleicht ist ein einfaches Handy ohne Internet eine gute Lösung.`,
    translation: `Ведущий: В нашей передаче сегодня спрашиваем: с какого возраста у ребёнка должен быть свой мобильный телефон? Мы спросили трёх человек.

Йонас, 41 год, отец двоих детей: Моя дочь получила телефон в десять лет, когда перешла в новую школу. Дорога в школу длинная, и мне нравится, что она может мне позвонить. Но у нас чёткие правила: никакого телефона за едой и после 20 часов.

Сара, 35 лет, учительница: Я каждый день вижу, что многим детям труднее сосредоточиться. На переменах они больше не играют вместе, а смотрят в экран. Я за то, чтобы дети получали свой смартфон только в четырнадцать.

Пауль, 68 лет, дедушка: Я тут не уверен. С одной стороны, удобно, когда можно дозвониться до внуков. С другой стороны, я вижу, сколько времени они проводят в интернете. Может быть, простой телефон без интернета — хорошее решение.`
  },
  {
    id: 'de-l-b1-beschwerde', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-schreiben',
    title: 'Musterbrief: Beschwerde an den Vermieter',
    note: 'Schreiben: образец письма-жалобы. Обратите внимание на обращение, четыре пункта задания и вежливую концовку.',
    body: `Aufgabe: In Ihrer Wohnung funktioniert die Heizung seit einer Woche nicht. Sie haben schon angerufen, aber niemand ist gekommen. Schreiben Sie an Ihren Vermieter. Schreiben Sie etwas zu folgenden Punkten: Was ist das Problem? Seit wann? Was haben Sie schon gemacht? Was soll der Vermieter tun?

Sehr geehrter Herr Schulz,

leider muss ich mich heute bei Ihnen beschweren. Seit Montag, dem 4. November, funktioniert die Heizung in meiner Wohnung nicht mehr. In den Zimmern sind nur noch 15 Grad, und mein kleiner Sohn ist schon erkältet.

Ich habe am Dienstag und am Donnerstag in Ihrem Büro angerufen. Ihre Mitarbeiterin hat mir gesagt, dass ein Techniker kommt. Leider ist bis heute niemand gekommen.

Deshalb bitte ich Sie, die Heizung so schnell wie möglich reparieren zu lassen, spätestens bis Freitag. Ich bin jeden Tag ab 15 Uhr zu Hause. Wenn das nicht möglich ist, rufen Sie mich bitte an.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
Anna Novak`,
    translation: `Задание: В вашей квартире уже неделю не работает отопление. Вы уже звонили, но никто не пришёл. Напишите своему арендодателю. Напишите о следующих пунктах: В чём проблема? С какого времени? Что вы уже сделали? Что должен сделать арендодатель?

Уважаемый господин Шульц!

К сожалению, сегодня я вынуждена пожаловаться вам. С понедельника, 4 ноября, отопление в моей квартире больше не работает. В комнатах всего 15 градусов, и мой маленький сын уже простудился.

Я звонила в ваш офис во вторник и в четверг. Ваша сотрудница сказала мне, что придёт техник. К сожалению, до сегодняшнего дня никто не пришёл.

Поэтому прошу вас как можно скорее организовать ремонт отопления, не позднее пятницы. Я дома каждый день с 15 часов. Если это невозможно, пожалуйста, позвоните мне.

Заранее большое спасибо.

С уважением,
Анна Новак`
  },
  {
    id: 'de-l-b1-email-kurs', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-schreiben',
    title: 'Musterbrief: E-Mail an die Kursleiterin',
    note: 'Schreiben: полуофициальное письмо — извиниться, объяснить причину, попросить о чём-то.',
    body: `Aufgabe: Sie können morgen nicht zum Deutschkurs kommen. Schreiben Sie an Ihre Kursleiterin, Frau Weber. Entschuldigen Sie sich, nennen Sie den Grund, fragen Sie nach den Hausaufgaben und machen Sie einen Vorschlag für die Prüfungsanmeldung.

Liebe Frau Weber,

leider kann ich morgen nicht zum Kurs kommen. Mein Sohn hat Fieber und ich muss mit ihm zum Kinderarzt gehen. Es tut mir sehr leid.

Könnten Sie mir bitte schreiben, welche Hausaufgaben wir machen sollen? Dann kann ich zu Hause lernen und den Stoff nachholen.

Sie haben gesagt, dass wir uns diese Woche für die Prüfung anmelden müssen. Darf ich das Formular am Montag mitbringen? Oder kann ich es Ihnen auch per E-Mail schicken?

Vielen Dank für Ihre Hilfe und bis Montag!

Viele Grüße
Sara`,
    translation: `Задание: Завтра вы не можете прийти на курс немецкого. Напишите своей преподавательнице, госпоже Вебер. Извинитесь, назовите причину, спросите о домашнем задании и предложите, как записаться на экзамен.

Дорогая госпожа Вебер!

К сожалению, завтра я не смогу прийти на курс. У моего сына температура, и мне нужно сходить с ним к детскому врачу. Мне очень жаль.

Не могли бы вы написать мне, какое домашнее задание нам нужно сделать? Тогда я смогу заниматься дома и наверстать материал.

Вы говорили, что на этой неделе нам нужно записаться на экзамен. Можно я принесу анкету в понедельник? Или я могу отправить её вам по электронной почте?

Большое спасибо за помощь, до понедельника!

С приветом,
Сара`
  },
  {
    id: 'de-l-b1-vorstellen', level: 'B1', shelf: 'dialogs', topic: T, lesson: 'de-dtz-sprechen',
    title: 'Mündliche Prüfung, Teil 1 und 2: Sich vorstellen und über Erfahrungen sprechen',
    note: 'Sprechen: образец ответа. Teil 1 — рассказ о себе по ключевым словам (имя, откуда, где живёте, работа, семья, языки). Teil 2 — фото и личный опыт.',
    body: `Prüferin: Guten Tag. Stellen Sie sich bitte kurz vor.

Kandidatin: Guten Tag. Mein Name ist Anna Novak. Ich komme aus Kroatien und bin in Split geboren. Seit sechs Jahren wohne ich in Leipzig. Ich arbeite als Pflegerin in einem Altenheim. Ich bin verheiratet und habe einen Sohn, er ist acht Jahre alt. Ich spreche Kroatisch, Englisch und natürlich Deutsch.

Prüferin: Wie lange arbeiten Sie schon im Altenheim?

Kandidatin: Seit vier Jahren. Die Arbeit ist anstrengend, aber sie gefällt mir sehr.

Prüferin: Danke. Jetzt Teil 2. Auf Ihrem Foto sehen Sie eine Familie beim Einkaufen. Was sehen Sie auf dem Bild? Und wie ist das bei Ihnen?

Kandidatin: Auf dem Foto sieht man eine Familie im Supermarkt. Die Mutter hat eine Einkaufsliste, der Vater schiebt den Wagen und das Kind hält eine Packung Müsli. Ich glaube, sie kaufen für die ganze Woche ein. Bei uns ist das ähnlich: Wir kaufen am Samstag zusammen ein. In meinem Heimatland bin ich oft auf den Markt gegangen, hier gehe ich meistens in den Supermarkt, weil es schneller geht.`,
    translation: `Экзаменатор: Добрый день. Пожалуйста, коротко представьтесь.

Кандидатка: Добрый день. Меня зовут Анна Новак. Я из Хорватии, родилась в Сплите. Уже шесть лет живу в Лейпциге. Работаю сиделкой в доме престарелых. Я замужем, у меня сын, ему восемь лет. Я говорю по-хорватски, по-английски и, конечно, по-немецки.

Экзаменатор: Как давно вы уже работаете в доме престарелых?

Кандидатка: Четыре года. Работа тяжёлая, но мне очень нравится.

Экзаменатор: Спасибо. Теперь часть 2. На вашей фотографии семья делает покупки. Что вы видите на картинке? А как это у вас?

Кандидатка: На фото видна семья в супермаркете. У мамы список покупок, папа толкает тележку, а ребёнок держит пачку мюсли. Думаю, они покупают продукты на всю неделю. У нас похоже: мы ходим за покупками вместе в субботу. На родине я часто ходила на рынок, а здесь чаще всего хожу в супермаркет, потому что так быстрее.`
  },
  {
    id: 'de-l-b1-planen', level: 'B1', shelf: 'dialogs', topic: T, lesson: 'de-dtz-sprechen',
    title: 'Mündliche Prüfung, Teil 3: Gemeinsam etwas planen',
    note: 'Sprechen Teil 3: двое кандидатов вместе планируют праздник. Предлагать, соглашаться, возражать и договариваться.',
    body: `Aufgabe: Ihre Kursleiterin hat bald Geburtstag. Sie möchten zusammen mit Ihrem Partner eine kleine Feier im Kurs organisieren. Planen Sie: Wann? Wo? Essen und Getränke? Geschenk? Wer macht was?

Tim: Wollen wir zuerst über den Termin sprechen? Ich schlage vor, wir feiern am Freitag nach dem Unterricht.

Lena: Gute Idee, am Freitag haben alle mehr Zeit. Wo sollen wir feiern? Im Kursraum oder in einem Café?

Tim: Im Café ist es schön, aber für alle zu teuer. Was hältst du vom Kursraum? Da können wir alles selbst vorbereiten.

Lena: Einverstanden. Und was machen wir mit dem Essen? Jeder bringt etwas aus seinem Land mit, oder?

Tim: Das finde ich super. Dann haben wir ein internationales Buffet. Ich kümmere mich um die Getränke und die Becher.

Lena: Prima. Und das Geschenk? Vielleicht ein Buch oder Blumen?

Tim: Ich glaube, Blumen und eine Karte sind besser. Alle können auf der Karte unterschreiben. Wir sammeln von jedem drei Euro.

Lena: Gut, dann kaufe ich die Blumen und die Karte. Also: Freitag, Kursraum, Buffet, Blumen und Karte. Du bringst die Getränke mit.

Tim: Genau. Dann sagen wir es morgen den anderen.`,
    translation: `Задание: У вашей преподавательницы скоро день рождения. Вы с партнёром хотите устроить небольшой праздник на курсе. Спланируйте: когда? где? еда и напитки? подарок? кто что делает?

Тим: Давай сначала обсудим дату? Предлагаю отпраздновать в пятницу после занятий.

Лена: Хорошая идея, в пятницу у всех больше времени. Где будем праздновать? В классе или в кафе?

Тим: В кафе красиво, но для всех слишком дорого. Как ты смотришь на класс? Там мы всё можем подготовить сами.

Лена: Согласна. А что с едой? Каждый принесёт что-нибудь из своей страны, да?

Тим: По-моему, отлично. Тогда у нас будет международный шведский стол. Я позабочусь о напитках и стаканчиках.

Лена: Здорово. А подарок? Может быть, книга или цветы?

Тим: Думаю, цветы и открытка лучше. Все смогут подписать открытку. Соберём с каждого по три евро.

Лена: Хорошо, тогда я куплю цветы и открытку. Итак: пятница, класс, шведский стол, цветы и открытка. Ты приносишь напитки.

Тим: Именно. Тогда завтра скажем остальным.`
  },
  {
    id: 'de-l-b1-magistrat-wien', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-oeif',
    title: 'Österreich: Brief vom Amt zur Staatsbürgerschaftsprüfung',
    note: 'Австрийский вариант письма из ведомства: дата теста на гражданство и что взять с собой.',
    body: `Sehr geehrter Herr Novak,

Sie haben die Verleihung der österreichischen Staatsbürgerschaft beantragt. Dafür müssen Sie eine Prüfung über die demokratische Ordnung, die Geschichte Österreichs und die Geschichte Ihres Bundeslandes ablegen.

Ihr Prüfungstermin: Mittwoch, 9. April, 13 Uhr. Die Prüfung dauert höchstens zwei Stunden. Bitte seien Sie fünfzehn Minuten vorher da.

Bitte bringen Sie einen gültigen Lichtbildausweis mit, zum Beispiel Ihren Reisepass. Handys und Bücher sind während der Prüfung nicht erlaubt. Einen Kugelschreiber bekommen Sie von uns.

Die Lernunterlagen finden Sie im Internet. Wenn Sie die Prüfung nicht bestehen, können Sie sie wiederholen. Bitte vereinbaren Sie dafür einen neuen Termin.

Mit freundlichen Grüßen
Für den Landeshauptmann`,
    translation: `Уважаемый господин Новак!

Вы подали заявление о предоставлении австрийского гражданства. Для этого вам нужно сдать экзамен о демократическом устройстве, истории Австрии и истории вашей федеральной земли.

Дата вашего экзамена: среда, 9 апреля, 13 часов. Экзамен длится не больше двух часов. Пожалуйста, приходите за пятнадцать минут.

Пожалуйста, возьмите с собой действительное удостоверение личности с фотографией, например заграничный паспорт. Телефоны и книги во время экзамена запрещены. Шариковую ручку вы получите от нас.

Учебные материалы вы найдёте в интернете. Если вы не сдадите экзамен, его можно пересдать. Для этого договоритесь о новой дате.

С уважением,
за главу земли`
  },
  {
    id: 'de-l-b1-wohnen-at', level: 'B1', shelf: 'reading', topic: T, lesson: 'de-dtz-oeif',
    title: 'Österreich: Wohnen, Nachbarschaft und Zusammenleben',
    note: 'Текст в духе раздела «Werte- und Orientierungswissen» австрийского экзамена ÖIF: правила совместной жизни.',
    body: `In Österreich wohnen viele Menschen in Mietwohnungen. Für das Zusammenleben im Haus gibt es eine Hausordnung. Dort steht zum Beispiel, wann Ruhezeiten sind. Meistens ist in der Nacht von 22 bis 6 Uhr Ruhe, oft auch am Sonntag. In dieser Zeit soll man keine laute Musik hören und nicht bohren.

Der Müll wird getrennt: Papier, Plastik, Glas, Bioabfall und Restmüll kommen in verschiedene Behälter. Wer den Müll nicht richtig trennt, kann eine Strafe bekommen.

Wenn es Probleme mit den Nachbarn gibt, ist ein freundliches Gespräch der erste Schritt. Hilft das nicht, kann man sich an die Hausverwaltung wenden. In manchen Städten gibt es auch kostenlose Hilfe bei Konflikten.

Gleichberechtigung ist ein wichtiger Wert in Österreich. Frauen und Männer haben die gleichen Rechte und Pflichten, auch in der Familie und bei der Arbeit. Gewalt ist verboten, auch in der Familie. Kinder dürfen nicht geschlagen werden.

Wer neu in eine Gemeinde zieht, muss sich innerhalb von drei Tagen beim Meldeamt anmelden. Dafür braucht man einen Meldezettel, den auch der Vermieter unterschreibt.`,
    translation: `В Австрии многие люди живут в съёмных квартирах. Для совместной жизни в доме есть правила внутреннего распорядка. Там написано, например, когда время тишины. Чаще всего тишина ночью с 22 до 6 часов, часто также в воскресенье. В это время нельзя громко слушать музыку и сверлить.

Мусор сортируют: бумага, пластик, стекло, биоотходы и остаточный мусор идут в разные контейнеры. Кто неправильно сортирует мусор, может получить штраф.

Если с соседями возникают проблемы, первый шаг — дружелюбный разговор. Если это не помогает, можно обратиться в управляющую компанию. В некоторых городах есть ещё и бесплатная помощь при конфликтах.

Равноправие — важная ценность в Австрии. У женщин и мужчин одинаковые права и обязанности, в том числе в семье и на работе. Насилие запрещено, и в семье тоже. Детей бить нельзя.

Кто переезжает в новую общину, должен в течение трёх дней зарегистрироваться в бюро регистрации. Для этого нужен регистрационный бланк (Meldezettel), который подписывает и арендодатель.`
  }
];

// Слова этих текстов, которых нет в основном словаре (формат как в dictionary.js: «слово|перевод|формы»)
export const WORDS = `
sehr geehrt|уважаемый (в обращении)|geehrte,geehrter,geehrten
die Mieterin|жиличка, квартиросъёмщица|Mieterinnen
die Kontrolle|проверка, контроль|Kontrollen
der Aushang|объявление (на доске)|Aushänge
das Treppenhaus|лестничная клетка, подъезд
der Heizkörper|батарея отопления|Heizkörpern
zugänglich|доступный
die Hausverwaltung|управляющая компания (дома)
die Einbürgerung|натурализация, получение гражданства
einladen|приглашать|lade,laden,lädt,eingeladen,lud
folgend|следующий|folgende,folgenden,folgender
das Original|оригинал
das Zertifikat|сертификат|Zertifikate
die Deutschkenntnisse|знание немецкого языка
der Einbürgerungstest|тест на натурализацию
wahrnehmen|воспринимать; (Termin) прийти на назначенную встречу
spätestens|не позднее, самое позднее
per|по, через (per E-Mail — по электронной почте)
telefonisch|по телефону
der Eintritt|вход; входной билет
der Förderverein|общество поддержки, попечительский союз
der Abschnitt|отрезок; отрывной талон; раздел
die Klassenlehrerin|классная руководительница
berufstätig|работающий|Berufstätige,berufstätige
die Prüfungsvorbereitung|подготовка к экзамену
DTZ|DTZ — Deutsch-Test für Zuwanderer, экзамен по немецкому для приезжих
die Volkshochschule|народный университет (курсы для взрослых)
die Kinderbetreuung|присмотр за детьми
die Bezahlung|оплата
das Elektrogerät|электроприбор|Elektrogeräte
die Abholung|самовывоз; получение
die Beratung|консультация
zugewandert|приезжий, иммигрант|Zugewanderte,Zugewanderten
Dr|доктор (сокращение: Dr.)
das Autohaus|автосалон
die Durchsage|объявление (по громкоговорителю)|Durchsagen
die Achtung|внимание; уважение
der Regionalexpress|региональный экспресс (поезд)
Hannover|Ганновер
planmäßig|по расписанию, плановый|planmäßige
das Verständnis|понимание
die Kundin|покупательница, клиентка|Kundinnen
der Wintermantel|зимнее пальто|Wintermäntel
die Etage|этаж
bieten|предлагать|bietet,bot,geboten
das Mittagsmenü|обеденное меню
Dortmund|Дортмунд
Hamm|Хамм (город)
die Stadtbibliothek|городская библиотека
der Bibliotheksausweis|читательский билет
die Zuzahlung|доплата
schriftlich|письменный|schriftliche
mündlich|устный|mündliche
das Sekretariat|секретариат
der Schulweg|дорога в школу
sich konzentrieren|сосредоточиться|konzentrieren,konzentriert
unsicher|неуверенный
einerseits|с одной стороны
andererseits|с другой стороны
sich beschweren|жаловаться|beschweren,beschwert
die Mitarbeiterin|сотрудница
im Voraus|заранее|Voraus
die Kursleiterin|преподавательница курса
die Prüfungsanmeldung|запись на экзамен
nachholen|наверстать, догнать|nachgeholt
die Prüferin|экзаменатор (женщина)
die Kandidatin|кандидатка
Kroatien|Хорватия
Split|Сплит (город)
die Pflegerin|сиделка, медсестра по уходу
Kroatisch|хорватский язык
der Wagen|тележка; машина, вагон
die Packung|пачка, упаковка
das Heimatland|родина, родная страна
organisieren|организовывать|organisiert
der Kursraum|класс, учебная комната
die Verleihung|присвоение, вручение
die Staatsbürgerschaft|гражданство
der Prüfungstermin|дата экзамена
der Lichtbildausweis|удостоверение личности с фото
die Lernunterlagen|учебные материалы
der Landeshauptmann|глава федеральной земли (Австрия)
die Mietwohnung|съёмная квартира|Mietwohnungen
die Hausordnung|правила внутреннего распорядка дома
die Ruhezeit|время тишины|Ruhezeiten
der Bioabfall|биоотходы
der Restmüll|остаточный (несортируемый) мусор
sich wenden an|обращаться к|wenden,wendet
die Gewalt|насилие; власть
das Meldeamt|бюро регистрации по месту жительства
der Meldezettel|регистрационный бланк (Австрия)
`;

// Формы → словарная форма
export const FORMS = {};
