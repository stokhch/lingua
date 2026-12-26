// Библиотека немецкого, часть 8: A2 и B1 по темам и словарному набору уроков Deutsche Welle
// («Nicos Weg» A2; «Top-Thema» и «Video-Thema» B1). Из уроков взяты только темы и уровень лексики:
// сюжеты, герои и сами тексты придуманы для Лингвы, это не пересказ материалов DW.
// У каждого текста — полный перевод (столько же абзацев, сколько в тексте);
// terms — значения слов именно в этом тексте, если в общем словаре первым стоит другое (см. text-terms.js).
const T = 'По темам Deutsche Welle';
export const TEXTS = [
  // ---------- A2: бытовые ситуации ----------
  {
    id: 'de-l-dw-unfall', level: 'A2', shelf: 'reading', topic: T, title: 'Ein Unfall in der Küche',
    terms: { verband: 'бинт, повязка (der)', essen: 'еда (das)' },
    body: `Am Sonntag wollte Paul für seine Freunde kochen. Er hatte wenig Zeit und war nervös. Zuerst hat er Zwiebeln geschnitten. Das Messer war sehr scharf, und plötzlich hat er sich in den Finger geschnitten.

Der Finger hat stark geblutet. Paul hat ein Pflaster gesucht, aber der Verbandskasten war leer. Er wollte schnell zu seiner Nachbarin gehen. Auf dem Boden lag noch ein Stück Zwiebel. Paul ist ausgerutscht und hingefallen.

Seine Nachbarin Anja hat den Lärm gehört und geklingelt. „Was ist passiert?“, hat sie gefragt. „Tut dir etwas weh?“ – „Ja, mein Knie und mein Finger“, hat Paul geantwortet.

Anja ist Krankenschwester. Sie hat die Wunde sauber gemacht und einen Verband geholt. Das Knie war zum Glück nicht gebrochen, nur ein bisschen blau. „Du musst es kühlen“, hat sie gesagt.

Am Abend sind die Freunde gekommen. Das Essen war nicht fertig, deshalb haben sie Pizza bestellt. Natürlich hat Anja auch ein Stück bekommen.`,
    translation: `В воскресенье Пауль хотел приготовить еду для друзей. У него было мало времени, и он нервничал. Сначала он резал лук. Нож был очень острый, и вдруг Пауль порезал палец.

Палец сильно кровоточил. Пауль искал пластырь, но аптечка была пуста. Он хотел быстро пойти к соседке. На полу ещё лежал кусочек лука. Пауль поскользнулся и упал.

Его соседка Аня услышала шум и позвонила в дверь. «Что случилось? — спросила она. — У тебя что-нибудь болит?» — «Да, колено и палец», — ответил Пауль.

Аня — медсестра. Она промыла рану и принесла бинт. Колено, к счастью, не было сломано, только немного посинело. «Его нужно охлаждать», — сказала она.

Вечером пришли друзья. Еда была не готова, поэтому они заказали пиццу. Конечно, Аня тоже получила кусок.`
  },
  {
    id: 'de-l-dw-restaurant', level: 'A2', shelf: 'dialogs', topic: T, title: 'Ein Gericht, das ich nicht kenne',
    terms: { macht: 'составляет, делает (machen); «das macht …» — с вас …' },
    body: `— Guten Abend! Haben Sie reserviert?

— Ja, einen Tisch für zwei Personen. Mein Name ist Novak.

— Bitte schön, hier am Fenster. Das ist die Speisekarte.

…

— Haben Sie schon gewählt?

— Noch nicht ganz. Was sind denn Maultaschen? Das ist ein Gericht, das ich nicht kenne.

— Das sind Teigtaschen, die mit Fleisch und Spinat gefüllt sind. Eine Spezialität aus Schwaben.

— Ich esse kein Fleisch. Können Sie mir etwas empfehlen?

— Wir haben auch Maultaschen mit Käse und Gemüse. Die sind sehr lecker.

— Gut, die nehme ich. Und einen kleinen Salat, bitte.

— Sind in dem Salat Nüsse? Ich bin nämlich allergisch.

— Ja, aber wir können ihn auch ohne Nüsse machen.

— Sehr nett. Dann hätte ich gern die Suppe und den Salat ohne Nüsse.

…

— Hat es Ihnen geschmeckt?

— Ja, es war ausgezeichnet! Wir möchten bitte zahlen.

— Zusammen oder getrennt?

— Zusammen, bitte. Heute lade ich meine Freundin ein.

— Das macht 38 Euro.

— 42, bitte. Stimmt so.`,
    translation: `— Добрый вечер! Вы бронировали?

— Да, столик на двоих. Моя фамилия Новак.

— Прошу, вот здесь у окна. Это меню.

…

— Вы уже выбрали?

— Ещё не совсем. А что такое маульташен? Это блюдо, которого я не знаю.

— Это конвертики из теста с начинкой из мяса и шпината. Фирменное блюдо Швабии.

— Я не ем мяса. Можете мне что-нибудь посоветовать?

— У нас есть и маульташен с сыром и овощами. Они очень вкусные.

— Хорошо, возьму их. И маленький салат, пожалуйста.

— А в салате есть орехи? Дело в том, что у меня аллергия.

— Да, но мы можем приготовить его и без орехов.

— Очень любезно. Тогда мне, пожалуйста, суп и салат без орехов.

…

— Вам понравилось?

— Да, было превосходно! Мы хотели бы расплатиться.

— Вместе или раздельно?

— Вместе, пожалуйста. Сегодня я угощаю подругу.

— С вас 38 евро.

— 42, пожалуйста. Сдачи не надо.`
  },
  {
    id: 'de-l-dw-damals', level: 'A2', shelf: 'reading', topic: T, title: 'Als Oma jung war',
    terms: { leben: 'жизнь (das)' },
    body: `Lena ist vierzehn und sitzt oft mit ihrem Handy auf dem Sofa. Heute besucht sie ihre Oma und fragt: „Oma, wie war das Leben, als du jung warst?“

„Ganz anders“, sagt die Oma. „Wir hatten kein Telefon. Wenn ich meine Freundin sehen wollte, musste ich zu ihrem Haus laufen. Manchmal war sie nicht da. Dann bin ich wieder nach Hause gegangen.“

„Und was durftest du nicht machen?“ – „Oh, viel! Ich durfte abends nicht allein ausgehen. Und in der Schule mussten wir ganz still sitzen. Mein Bruder musste nie in der Küche helfen, aber ich musste jeden Tag abwaschen. Das war nicht fair!“

„War früher alles schlechter?“, fragt Lena. Die Oma denkt nach. „Nein. Wir hatten weniger Sachen, aber mehr Zeit. Im Sommer waren wir den ganzen Tag draußen. Niemand hat auf ein Handy geschaut.“

Lena legt ihr Handy in die Tasche. „Zeigst du mir ein paar alte Fotos?“ Die Oma lächelt und holt ein dickes Album aus dem Schrank.`,
    translation: `Лене четырнадцать, и она часто сидит с телефоном на диване. Сегодня она в гостях у бабушки и спрашивает: «Бабушка, какой была жизнь, когда ты была молодой?»

«Совсем другой, — говорит бабушка. — У нас не было телефона. Если я хотела увидеть подругу, мне приходилось идти к её дому. Иногда её не было. Тогда я шла обратно домой».

«А что тебе нельзя было делать?» — «О, многое! Мне нельзя было вечером гулять одной. А в школе мы должны были сидеть совсем тихо. Моему брату никогда не приходилось помогать на кухне, а я должна была каждый день мыть посуду. Это было нечестно!»

«Раньше всё было хуже?» — спрашивает Лена. Бабушка задумывается. «Нет. У нас было меньше вещей, но больше времени. Летом мы весь день были на улице. Никто не смотрел в телефон».

Лена убирает телефон в сумку. «Покажешь мне несколько старых фотографий?» Бабушка улыбается и достаёт из шкафа толстый альбом.`
  },
  {
    id: 'de-l-dw-beruf', level: 'A2', shelf: 'reading', topic: T, title: 'Was soll ich werden?',
    terms: { fragen: 'спрашивать', wähl: 'выбери (wählen — выбирать)', macht: 'делает (machen); «Spaß machen» — доставлять удовольствие' },
    body: `Tim ist siebzehn und macht bald seinen Schulabschluss. Alle fragen ihn: „Was willst du werden?“ Aber Tim weiß es noch nicht.

Sein Vater ist Ingenieur und möchte, dass Tim studiert. Seine Mutter sagt: „Wähl einen Beruf, der dir Spaß macht.“ Sein bester Freund will Polizist werden, denn er findet Büroarbeit langweilig.

Tim macht eine Liste. Was kann er gut? Er kann gut mit den Händen arbeiten und repariert gern alte Fahrräder. Was mag er nicht? Er möchte nicht den ganzen Tag am Computer sitzen.

In den Ferien macht Tim ein Praktikum bei einem Tischler. Er muss früh aufstehen, und die Arbeit ist anstrengend. Aber am Ende der zweiten Woche hat er einen kleinen Tisch gebaut. Er ist sehr stolz.

„Ich möchte eine Ausbildung machen“, sagt er zu Hause. Der Vater schaut sich den Tisch lange an. „Der ist wirklich gut“, sagt er dann. „Kannst du mir auch einen bauen?“`,
    translation: `Тиму семнадцать, и скоро он окончит школу. Все спрашивают его: «Кем ты хочешь стать?» Но Тим ещё не знает.

Его отец — инженер и хочет, чтобы Тим учился в вузе. Мама говорит: «Выбери профессию, которая тебе в радость». Его лучший друг хочет стать полицейским, потому что считает работу в офисе скучной.

Тим составляет список. Что у него хорошо получается? Он хорошо работает руками и любит чинить старые велосипеды. Что ему не нравится? Он не хочет весь день сидеть за компьютером.

На каникулах Тим проходит практику у столяра. Ему приходится рано вставать, и работа тяжёлая. Но к концу второй недели он сделал маленький стол. Он очень гордится.

«Я хочу пойти учиться ремеслу», — говорит он дома. Отец долго рассматривает стол. «Он и правда хорош, — говорит он потом. — Можешь и мне такой сделать?»`
  },
  {
    id: 'de-l-dw-stelle', level: 'A2', shelf: 'dialogs', topic: T, title: 'Ist die Stelle noch frei?',
    body: `— Café Sonnenschein, Schulz, guten Tag!

— Guten Tag, mein Name ist Sara Novak. Ich habe Ihre Anzeige gelesen. Ist die Stelle als Kellnerin noch frei?

— Ja, die Stelle ist noch frei. Haben Sie schon einmal in einem Café gearbeitet?

— Ja, ich habe zwei Jahre in einem Restaurant gearbeitet. Ich arbeite gern im Team und bin immer pünktlich.

— Das klingt gut. Wir suchen jemanden für das Wochenende. Könnten Sie auch abends arbeiten?

— Am Samstag ja, aber am Sonntagabend leider nicht. Da habe ich einen Kurs.

— Das ist kein Problem. Haben Sie noch Fragen?

— Ja. Könnten Sie mir bitte sagen, wie hoch der Lohn ist?

— Sie bekommen fünfzehn Euro pro Stunde, und das Trinkgeld dürfen Sie behalten.

— Und wann könnte ich anfangen?

— Am besten nächste Woche. Könnten Sie mir Ihren Lebenslauf schicken und am Donnerstag um 15 Uhr vorbeikommen?

— Gern! Ich schicke Ihnen den Lebenslauf noch heute per E-Mail.

— Prima. Dann bis Donnerstag, Frau Novak!

— Vielen Dank. Auf Wiederhören!`,
    translation: `— Кафе «Зонненшайн», Шульц, добрый день!

— Добрый день, меня зовут Сара Новак. Я прочитала ваше объявление. Место официантки ещё свободно?

— Да, место ещё свободно. Вы уже работали в кафе?

— Да, я два года работала в ресторане. Я люблю работать в команде и всегда пунктуальна.

— Звучит хорошо. Мы ищем человека на выходные. Вы могли бы работать и по вечерам?

— В субботу да, а в воскресенье вечером, к сожалению, нет. У меня курсы.

— Это не проблема. У вас есть ещё вопросы?

— Да. Не могли бы вы сказать, какая зарплата?

— Вы получаете пятнадцать евро в час, а чаевые можете оставлять себе.

— А когда я могла бы начать?

— Лучше всего на следующей неделе. Не могли бы вы прислать мне резюме и зайти в четверг в 15 часов?

— С удовольствием! Я пришлю вам резюме ещё сегодня по электронной почте.

— Отлично. Тогда до четверга, фрау Новак!

— Большое спасибо. До свидания!`
  },
  {
    id: 'de-l-dw-konzert', level: 'A2', shelf: 'dialogs', topic: T, title: 'Gehen wir ins Konzert?',
    terms: { rock: 'рок (музыка) (der)', recht: 'прав, правы («recht haben» — быть правым)' },
    body: `— Hallo Jonas! Hast du am Freitagabend schon etwas vor?

— Noch nicht. Warum fragst du?

— Im Stadtpark gibt es ein Konzert. Eine Band aus Leipzig spielt. Hättest du Lust?

— Was für Musik machen sie denn?

— Rock und ein bisschen Jazz. Ich habe sie letztes Jahr gehört, sie waren toll!

— Rock ist nicht so mein Ding. Wollen wir nicht lieber ins Theater gehen? Es gibt eine neue Komödie.

— Hm, die läuft doch den ganzen Monat. Die Band spielt nur an diesem Freitag.

— Na gut, du hast recht. Was kosten die Karten?

— Im Vorverkauf achtzehn Euro, an der Abendkasse zweiundzwanzig. Studenten bekommen eine Ermäßigung.

— Dann kaufen wir sie im Vorverkauf. Und was machen wir, wenn es regnet?

— Dann findet das Konzert in der Stadthalle statt.

— Perfekt. Wann treffen wir uns?

— Um halb acht am Eingang. Das Konzert beginnt um acht.

— Abgemacht! Aber nächste Woche gehen wir ins Theater, ja?

— Versprochen!`,
    translation: `— Привет, Йонас! У тебя уже есть планы на вечер пятницы?

— Пока нет. А почему ты спрашиваешь?

— В городском парке будет концерт. Играет группа из Лейпцига. Хочешь пойти?

— А какую музыку они играют?

— Рок и немного джаза. Я слышала их в прошлом году, они были классные!

— Рок — это не совсем моё. Может, лучше пойдём в театр? Идёт новая комедия.

— Хм, она же идёт весь месяц. А группа играет только в эту пятницу.

— Ну ладно, ты права. Сколько стоят билеты?

— В предварительной продаже восемнадцать евро, в вечерней кассе двадцать два. Студентам скидка.

— Тогда купим заранее. А что делать, если пойдёт дождь?

— Тогда концерт пройдёт в городском зале.

— Идеально. Когда встречаемся?

— В половине восьмого у входа. Концерт начинается в восемь.

— Договорились! Но на следующей неделе идём в театр, да?

— Обещаю!`
  },
  {
    id: 'de-l-dw-stadttour', level: 'A2', shelf: 'reading', topic: T, title: 'Eine Stadtführung mit Überraschung',
    terms: { laden: 'магазин, лавка (der)', glaube: 'думаю, полагаю (glauben)', macht: 'делает (machen)' },
    body: `Mila ist neu in Regensburg. Sie kennt die Stadt noch nicht und macht deshalb eine Stadtführung. Der Treffpunkt ist vor dem Dom.

Der Stadtführer heißt Thomas. Er ist groß, trägt einen roten Hut und spricht sehr laut. „Willkommen! Zuerst besichtigen wir den Dom, dann gehen wir durch die Altstadt bis zur Steinernen Brücke.“

Die Gruppe geht durch enge Gassen. Thomas erzählt viele Geschichten über die alten Häuser. Mila macht Fotos. Sie bleibt an einem kleinen Laden stehen und schaut sich die Hüte im Fenster an. Als sie sich umdreht, ist die Gruppe weg!

Mila fragt eine ältere Dame: „Entschuldigung, wie komme ich zur Steinernen Brücke?“ – „Gehen Sie geradeaus und dann an der Kirche links. Es ist nicht weit. Ich muss auch dorthin, kommen Sie doch mit!“

Unterwegs zeigt die Dame ihr einen ruhigen Hof mit einem Brunnen und das beste Eiscafé der Stadt. Dann sieht Mila den roten Hut. „Da bist du ja!“, ruft Thomas. „Hast du etwas verpasst?“ Mila lacht: „Nein, ich glaube, ihr habt etwas verpasst!“`,
    translation: `Мила недавно в Регенсбурге. Она ещё не знает город и поэтому идёт на экскурсию. Место встречи — перед собором.

Экскурсовода зовут Томас. Он высокий, носит красную шляпу и говорит очень громко. «Добро пожаловать! Сначала мы осмотрим собор, потом пойдём через старый город до Каменного моста».

Группа идёт по узким переулкам. Томас рассказывает много историй о старых домах. Мила фотографирует. Она останавливается у маленького магазина и рассматривает шляпы в витрине. Когда она оборачивается, группы уже нет!

Мила спрашивает пожилую даму: «Извините, как мне пройти к Каменному мосту?» — «Идите прямо, а потом у церкви налево. Это недалеко. Мне тоже туда, пойдёмте вместе!»

По дороге дама показывает ей тихий двор с фонтаном и лучшее в городе кафе-мороженое. Потом Мила видит красную шляпу. «А вот и ты! — кричит Томас. — Ты что-нибудь пропустила?» Мила смеётся: «Нет, мне кажется, это вы кое-что пропустили!»`
  },
  {
    id: 'de-l-dw-sorgen', level: 'A2', shelf: 'dialogs', topic: T, title: 'Mach dir keine Sorgen!',
    terms: { glaube: 'думаю, верю (glauben)', frage: 'спрашиваю (fragen); «abfragen» — опрашивать, проверять' },
    body: `— Julia, was ist los? Du siehst traurig aus.

— Ach, ich habe morgen eine wichtige Prüfung und kann nicht schlafen.

— Wovor hast du denn Angst?

— Ich habe Angst, dass ich alles vergesse. Was passiert, wenn ich durchfalle?

— Dann kannst du die Prüfung wiederholen. Das ist nicht das Ende der Welt.

— Ja, aber meine Eltern sind dann sicher enttäuscht.

— Das glaube ich nicht. Sie wissen, dass du viel gelernt hast. Wie lange lernst du heute schon?

— Seit acht Uhr morgens.

— Dann mach jetzt eine Pause! Wenn man müde ist, kann man sich nichts merken. Komm, wir gehen eine Runde spazieren.

— Aber ich muss noch zwei Kapitel lesen!

— Wir gehen nur eine halbe Stunde. Danach frage ich dich ab, wenn du möchtest.

— Würdest du das machen? Das ist lieb von dir.

— Dafür sind Freunde da. Und morgen drücke ich dir die Daumen!

— Danke, Anna. Jetzt geht es mir schon besser.`,
    translation: `— Юлия, что случилось? Ты грустная.

— Ах, у меня завтра важный экзамен, и я не могу уснуть.

— А чего ты боишься?

— Боюсь, что всё забуду. Что будет, если я провалюсь?

— Тогда сможешь пересдать экзамен. Это не конец света.

— Да, но родители тогда наверняка расстроятся.

— Не думаю. Они знают, что ты много занималась. Сколько ты сегодня уже учишь?

— С восьми утра.

— Тогда сделай сейчас перерыв! Когда человек устал, он ничего не запоминает. Пойдём немного прогуляемся.

— Но мне ещё нужно прочитать две главы!

— Мы пройдёмся всего полчаса. А потом я тебя поспрашиваю, если хочешь.

— Ты правда это сделаешь? Как мило с твоей стороны.

— Для этого и нужны друзья. А завтра буду держать за тебя кулаки!

— Спасибо, Анна. Мне уже лучше.`
  },
  // ---------- B1: общество и повседневность ----------
  {
    id: 'de-l-dw-handschrift', level: 'B1', shelf: 'reading', topic: T, title: 'Der Einkaufszettel',
    terms: { nachrichten: 'сообщения (die Nachricht)' },
    body: `Wann haben Sie zum letzten Mal einen Brief mit der Hand geschrieben? Viele Menschen müssen bei dieser Frage lange überlegen. Sie tippen Nachrichten auf dem Handy, Notizen am Computer und Termine in den digitalen Kalender. Der Stift liegt in der Schublade.

Auch die Lehrerin Frau Weber hat das in ihrer Klasse bemerkt. Einige Schüler schreiben so langsam oder so undeutlich, dass sie ihre eigenen Notizen nicht mehr lesen können. Deshalb hat sie ein Experiment vorgeschlagen: Eine Woche lang sollten alle nur mit der Hand schreiben.

Am Anfang haben sich viele beschwert. Die Hand tat weh, und alles dauerte länger. Doch nach ein paar Tagen hat sich etwas verändert. „Wenn ich tippe, schreibe ich jedes Wort mit, ohne nachzudenken“, erzählt Tim. „Mit dem Stift bin ich zu langsam dafür. Also muss ich überlegen, was wichtig ist. Dadurch merke ich mir mehr.“

Natürlich will niemand die Computer abschaffen. Lange Texte kann man am Bildschirm leichter korrigieren. Aber die Klasse hat beschlossen, neue Vokabeln weiterhin mit der Hand zu lernen.

Und Frau Weber? Sie schreibt seitdem auch ihren Einkaufszettel wieder auf Papier. Gestern hat sie ihn zu Hause vergessen. „Das war nicht schlimm“, sagt sie und lacht. „Ich wusste noch alles, was darauf stand.“`,
    translation: `Когда вы в последний раз писали письмо от руки? Многим приходится долго думать над этим вопросом. Они набирают сообщения в телефоне, заметки на компьютере, а встречи — в электронном календаре. Ручка лежит в ящике стола.

Учительница фрау Вебер тоже заметила это в своём классе. Некоторые ученики пишут так медленно или так неразборчиво, что не могут прочитать собственные записи. Поэтому она предложила эксперимент: целую неделю все должны были писать только от руки.

Сначала многие жаловались. Рука болела, и всё занимало больше времени. Но через несколько дней что-то изменилось. «Когда я печатаю, я записываю каждое слово, не задумываясь, — рассказывает Тим. — Ручкой я для этого пишу слишком медленно. Значит, приходится соображать, что важно. Благодаря этому я больше запоминаю».

Конечно, никто не хочет отказываться от компьютеров. Длинные тексты легче исправлять на экране. Но класс решил и дальше учить новые слова, записывая их от руки.

А фрау Вебер? С тех пор она и список покупок снова пишет на бумаге. Вчера она забыла его дома. «Ничего страшного, — говорит она и смеётся. — Я помнила всё, что в нём было».`
  },
  {
    id: 'de-l-dw-secondhand', level: 'B1', shelf: 'reading', topic: T, title: 'Alte Kleider, neues Leben',
    terms: { läden: 'магазины, лавки (der Laden)', sucht: 'ищет (suchen)', gebraucht: 'подержанный, бывший в употреблении', gebrauchte: 'подержанный, бывший в употреблении', male: 'раз; «wenige Male» — несколько раз (das Mal)', recht: 'прав, правы («recht haben» — быть правым)' },
    body: `Früher war gebrauchte Kleidung vielen Menschen peinlich. Man trug die Hosen der älteren Geschwister, weil die Familie sparen musste. Heute ist das anders: Second-Hand-Mode ist für viele junge Leute ein Trend.

Auch die Studentin Mila kauft fast nur noch gebrauchte Sachen. Am liebsten sucht sie auf Flohmärkten oder in kleinen Läden. „Dort finde ich Stücke, die sonst niemand hat“, sagt sie. Ihr Lieblingsstück ist eine Lederjacke, die älter ist als sie selbst. Sie hat nur zwanzig Euro gekostet.

Es geht aber nicht nur um den Preis. Für die Herstellung von Kleidung braucht man viel Wasser und Energie. Trotzdem werden viele Kleidungsstücke nur wenige Male getragen und dann weggeworfen. Wer gebraucht kauft, schont die Umwelt.

Ihr Freund Jonas sieht das kritischer. „Im Internet ist gebrauchte Kleidung so billig, dass manche Leute mehr bestellen, als sie brauchen“, meint er. „Dann werden viele Pakete verschickt, und der Schrank ist wieder voll. Das hilft der Umwelt nicht.“

Mila gibt ihm recht. Sie hat deshalb eine einfache Regel: Bevor sie etwas Neues kauft, muss ein altes Stück den Schrank verlassen. Einmal im Jahr organisiert sie mit Freunden eine Tauschparty. Jeder bringt fünf Kleidungsstücke mit und darf fünf andere mitnehmen. Letztes Mal ist Jonas mit einem Pullover nach Hause gegangen, den er vor zwei Jahren selbst verschenkt hatte.`,
    translation: `Раньше многие стеснялись поношенной одежды. Брюки донашивали за старшими братьями и сёстрами, потому что семье приходилось экономить. Сегодня всё иначе: мода секонд-хенд для многих молодых людей — тренд.

Студентка Мила тоже покупает почти только подержанные вещи. Больше всего она любит искать на блошиных рынках или в маленьких магазинах. «Там я нахожу вещи, которых больше ни у кого нет», — говорит она. Её любимая вещь — кожаная куртка, которая старше её самой. Она стоила всего двадцать евро.

Но дело не только в цене. Для производства одежды нужно много воды и энергии. И всё же многие вещи надевают лишь несколько раз, а потом выбрасывают. Кто покупает подержанное, бережёт природу.

Её друг Йонас смотрит на это критичнее. «В интернете подержанная одежда такая дешёвая, что некоторые заказывают больше, чем им нужно, — считает он. — Тогда рассылается много посылок, а шкаф снова полон. Природе это не помогает».

Мила с ним согласна. Поэтому у неё есть простое правило: прежде чем она купит что-то новое, одна старая вещь должна покинуть шкаф. Раз в год она с друзьями устраивает вечеринку обмена. Каждый приносит пять вещей и может забрать пять других. В прошлый раз Йонас ушёл домой со свитером, который сам подарил два года назад.`
  },
  {
    id: 'de-l-dw-fuehrerschein', level: 'B1', shelf: 'reading', topic: T, title: 'Der lange Weg zum Führerschein',
    terms: { praxis: 'практика (die)', recht: 'прав, правы («recht haben» — быть правым)' },
    body: `Anna wohnt in einem Dorf, in dem der Bus nur dreimal am Tag fährt. Seit sie achtzehn ist, träumt sie vom Führerschein. Doch der ist in Deutschland teuer: Für die Fahrschule und die Prüfungen muss man oft mehrere tausend Euro bezahlen.

Ein Jahr lang hat Anna gespart. Sie hat am Wochenende in einer Bäckerei gearbeitet und auf den Urlaub verzichtet. Dann konnte sie sich endlich bei der Fahrschule anmelden.

Zuerst kam die Theorie: Verkehrszeichen, Vorfahrt, Bremsweg. Anna hat jeden Abend mit einer App geübt und die theoretische Prüfung sofort bestanden. Die Praxis war schwieriger. In der ersten Fahrstunde ging der Motor fünfmal aus, und hinter ihr hupten die anderen Autofahrer.

Bei der praktischen Prüfung war sie so aufgeregt, dass sie ein Stoppschild übersehen hat. Durchgefallen! Anna war enttäuscht, vor allem weil sie die Prüfung noch einmal bezahlen musste. Ihr Fahrlehrer tröstete sie: „Das passiert vielen. Beim nächsten Mal schaffen Sie es.“

Er hatte recht. Einen Monat später hielt Anna ihren Führerschein in der Hand. Jetzt hat sie nur noch ein Problem: Für ein eigenes Auto reicht das Geld nicht. Deshalb darf sie manchmal das Auto ihrer Mutter benutzen – unter einer Bedingung: Sie muss jeden Samstag den Einkauf für die ganze Familie erledigen.`,
    translation: `Анна живёт в деревне, где автобус ходит всего три раза в день. С восемнадцати лет она мечтает о водительских правах. Но в Германии это дорого: за автошколу и экзамены часто приходится платить несколько тысяч евро.

Целый год Анна копила. По выходным она работала в пекарне и отказалась от отпуска. Потом она наконец смогла записаться в автошколу.

Сначала была теория: дорожные знаки, преимущество проезда, тормозной путь. Анна каждый вечер тренировалась в приложении и сразу сдала теоретический экзамен. Практика оказалась труднее. На первом занятии по вождению мотор заглох пять раз, а сзади сигналили другие водители.

На практическом экзамене она так волновалась, что не заметила знак «Стоп». Не сдала! Анна была расстроена, прежде всего потому, что за экзамен нужно было платить ещё раз. Инструктор утешал её: «Такое бывает со многими. В следующий раз у вас получится».

Он был прав. Через месяц Анна держала права в руках. Теперь у неё осталась только одна проблема: на собственную машину денег не хватает. Поэтому ей иногда можно брать машину матери — при одном условии: каждую субботу она должна закупать продукты для всей семьи.`
  },
  {
    id: 'de-l-dw-schwimmen', level: 'B1', shelf: 'reading', topic: T, title: 'Schwimmen lernen mit fünfzig',
    terms: { seite: 'сторона (die)' },
    body: `Es ist halb acht am Abend. Im Schwimmbad ist es ruhig, die Kinder sind schon nach Hause gegangen. Am Rand des Beckens stehen acht Erwachsene in Badekleidung und schauen unsicher ins Wasser. Heute beginnt ihr erster Schwimmkurs.

Einer von ihnen ist Herr Novak. Er ist zweiundfünfzig und kann nicht schwimmen. „Wo ich aufgewachsen bin, gab es weder einen See noch ein Schwimmbad“, erzählt er. „Später habe ich mich geschämt und immer eine Ausrede gefunden. Im Urlaub saß ich mit einem Buch am Strand.“

Dann wurde seine Enkelin geboren. Als sie vier war, fragte sie: „Opa, warum kommst du nie mit ins Wasser?“ Auf diese Frage hatte er keine Antwort. Eine Woche später meldete er sich an.

Die Schwimmlehrerin heißt Lena. Sie weiß, dass Erwachsene oft mehr Angst haben als Kinder. „Zuerst müssen sie dem Wasser vertrauen“, erklärt sie. „Erst wenn sie ruhig atmen und sich treiben lassen können, üben wir die Bewegungen.“

Es dauert lange, und Herr Novak möchte mehrmals aufgeben. Doch die Gruppe hält zusammen. Nach drei Monaten schwimmt er zum ersten Mal ohne Hilfe von einer Seite zur anderen. Alle klatschen.

Im nächsten Sommer fährt die Familie wieder ans Meer. Das Buch hat Herr Novak zu Hause gelassen.`,
    translation: `Половина восьмого вечера. В бассейне тихо, дети уже ушли домой. У края бассейна стоят восемь взрослых в купальных костюмах и неуверенно смотрят в воду. Сегодня начинается их первый курс плавания.

Один из них — господин Новак. Ему пятьдесят два, и он не умеет плавать. «Там, где я вырос, не было ни озера, ни бассейна, — рассказывает он. — Позже я стыдился и всегда находил отговорку. В отпуске я сидел с книгой на пляже».

Потом родилась его внучка. Когда ей было четыре, она спросила: «Дедушка, почему ты никогда не идёшь с нами в воду?» На этот вопрос у него не было ответа. Через неделю он записался.

Инструктора по плаванию зовут Лена. Она знает, что взрослые часто боятся больше, чем дети. «Сначала они должны довериться воде, — объясняет она. — Только когда они могут спокойно дышать и лежать на воде, мы отрабатываем движения».

Это длится долго, и господин Новак несколько раз хочет сдаться. Но группа держится вместе. Через три месяца он впервые без помощи проплывает от одного края до другого. Все аплодируют.

Следующим летом семья снова едет на море. Книгу господин Новак оставил дома.`
  },
  {
    id: 'de-l-dw-sprachen', level: 'B1', shelf: 'reading', topic: T, title: 'Drei Wege zu einer neuen Sprache',
    terms: { weg: 'путь, дорога (der)', folgen: 'выпуски, серии (die Folge)', macht: 'делает (machen); «Spaß machen» — доставлять удовольствие' },
    body: `Im Sprachkurs von Frau Schulz sitzen Menschen aus vielen Ländern. Alle haben dasselbe Ziel, aber jeder lernt anders. In der Pause sprechen drei von ihnen über ihre Methoden.

Sara hat überall in der Wohnung kleine Zettel aufgehängt. Auf dem Spiegel steht „der Spiegel“, auf dem Kühlschrank „der Kühlschrank“. „So sehe ich die Wörter jeden Tag, ohne mich anzustrengen“, sagt sie. Nur ihr Mann war überrascht, als eines Morgens auch an seiner Jacke ein Zettel hing.

Paul lernt mit den Ohren. Auf dem Weg zur Arbeit hört er Podcasts, manche Folgen sogar drei- oder viermal. „Beim ersten Mal verstehe ich nur das Thema“, gibt er zu. „Beim dritten Mal höre ich plötzlich Wörter, die vorher nur Lärm waren.“

Julia hatte lange Angst, Fehler zu machen. Dann hat sie im Park eine ältere Dame kennengelernt, die gern erzählt. Jetzt treffen sich die beiden jeden Donnerstag zum Kaffee. „Sie verbessert mich nur, wenn sie mich wirklich nicht versteht“, sagt Julia. „Dadurch bin ich viel mutiger geworden.“

Und welche Methode ist die beste? Frau Schulz lächelt, denn diese Frage hört sie oft. „Die Methode, die Ihnen Spaß macht“, antwortet sie. „Lernen Sie lieber jeden Tag zehn Minuten als einmal in der Woche zwei Stunden. Und haben Sie Geduld: Man vergisst ein Wort oft mehrmals, bevor man es für immer behält.“`,
    translation: `На языковых курсах фрау Шульц сидят люди из многих стран. У всех одна цель, но каждый учится по-своему. На перерыве трое из них говорят о своих методах.

Сара развесила по всей квартире маленькие листочки. На зеркале написано «зеркало», на холодильнике — «холодильник». «Так я вижу слова каждый день, не напрягаясь», — говорит она. Только её муж удивился, когда однажды утром листочек висел и на его куртке.

Пауль учится на слух. По дороге на работу он слушает подкасты, некоторые выпуски даже по три-четыре раза. «В первый раз я понимаю только тему, — признаётся он. — В третий раз я вдруг слышу слова, которые раньше были просто шумом».

Юлия долго боялась делать ошибки. Потом она познакомилась в парке с пожилой дамой, которая любит рассказывать. Теперь они каждый четверг встречаются за кофе. «Она поправляет меня, только если действительно не понимает, — говорит Юлия. — Благодаря этому я стала гораздо смелее».

А какой метод самый лучший? Фрау Шульц улыбается, ведь этот вопрос она слышит часто. «Тот метод, который доставляет вам удовольствие, — отвечает она. — Лучше заниматься каждый день по десять минут, чем раз в неделю два часа. И запаситесь терпением: слово часто забывают несколько раз, прежде чем запомнить его навсегда».`
  }
];

// Слова этих текстов, которых нет в основном словаре (формат как в dictionary.js: «слово|перевод|формы»)
export const WORDS = `
der Verbandskasten|аптечка (с бинтами)
ausrutschen|поскользнуться|ausgerutscht,rutschte
hinfallen|упасть|hingefallen
das Knie|колено
die Maultasche|маульташе, швабский конвертик из теста с начинкой|Maultaschen
die Teigtasche|конвертик из теста с начинкой|Teigtaschen
der Spinat|шпинат
allergisch|страдающий аллергией
ausgehen|выходить погулять; заглохнуть (о моторе)|ausgegangen
das Album|альбом|Alben
der Schulabschluss|окончание школы, аттестат
die Büroarbeit|работа в офисе
der Sonnenschein|солнечный свет
der Sonntagabend|вечер воскресенья
der Jazz|джаз
hm|хм
na|ну
der Vorverkauf|предварительная продажа
die Abendkasse|касса перед началом концерта или спектакля
die Ermäßigung|скидка (льгота)
die Stadthalle|городской зал
abmachen|договариваться|abgemacht
die Stadtführung|экскурсия по городу
der Stadtführer|экскурсовод; путеводитель по городу
Regensburg|Регенсбург (город в Баварии)
sich umdrehen|обернуться|umdrehen,umdreht
die Dame|дама|Damen
dorthin|туда
das Eiscafé|кафе-мороженое
wovor|чего (бояться); перед чем
der Daumen|большой палец; «die Daumen drücken» — держать кулаки за кого-то
der Laden|магазин, лавка|Läden
der Einkaufszettel|список покупок
der Einkauf|покупка продуктов
die Notiz|заметка, запись|Notizen
digital|цифровой, электронный|digitalen
der Stift|ручка, карандаш|Stifte
undeutlich|неразборчивый, неясный
abschaffen|отменять, избавляться|abgeschafft
die Vokabel|слово (для заучивания)|Vokabeln
die Second-Hand-Mode|мода секонд-хенд
der Flohmarkt|блошиный рынок|Flohmärkte,Flohmärkten
das Lieblingsstück|любимая вещь
die Lederjacke|кожаная куртка
das Kleidungsstück|предмет одежды|Kleidungsstücke
wegwerfen|выбрасывать|weggeworfen,wegwirft
schonen|беречь|schont
kritisch|критический, критичный|kritischer
die Tauschparty|вечеринка, где меняются вещами
mitnehmen|брать с собой|mitgenommen,mitnimmt
verschenken|дарить, отдавать|verschenkt
die Fahrschule|автошкола
das Verkehrszeichen|дорожный знак
die Vorfahrt|преимущество проезда
der Bremsweg|тормозной путь
theoretisch|теоретический|theoretische
die Fahrstunde|урок вождения
fünfmal|пять раз
hupen|сигналить|hupten
der Autofahrer|водитель автомобиля
das Stoppschild|знак «Стоп»
der Fahrlehrer|инструктор по вождению
reichen|хватать, быть достаточным|reicht
erledigen|выполнять, делать (дела)|erledigt
das Becken|бассейн (чаша); таз|Beckens
die Badekleidung|купальная одежда
der Schwimmkurs|курс плавания
zweiundfünfzig|пятьдесят два
aufwachsen|вырасти, расти|aufgewachsen
sich schämen|стыдиться|schämen,geschämt
die Ausrede|отговорка|Ausreden
die Schwimmlehrerin|инструктор по плаванию (женщина)
atmen|дышать|atmet
der Sprachkurs|языковые курсы
der Zettel|листок, записка
sich anstrengen|напрягаться, стараться|anstrengen,anzustrengen,angestrengt
der Podcast|подкаст|Podcasts
viermal|четыре раза
`;
// Формы → словарная форма
export const FORMS = {};
