// Библиотека английского: работа в IT и командная работа (A1–C1) — первый день в IT-компании, утренний стендап,
// баг в приложении, удалённая работа, спринт, код-ревью, горящий дедлайн и разбор инцидента без поиска виноватых.
// Тексты написаны специально для Лингвы. У каждого текста есть перевод целиком (translation): столько же абзацев,
// сколько в тексте, и рисунок (art) из en-it-art.js.
export const TEXTS = [
  {
    id: 'en-l-it-firstday', art: 'en-it-firstday', level: 'A1', shelf: 'reading', topic: 'IT и команда',
    title: 'My First Day at an IT Company', titleRu: 'Мой первый день в IT-компании',
    body: `My name is Anna. I am a junior developer. Today is my first day at a small IT company. I am happy, but I am a little nervous too.

The office is big and bright. There are many desks, computers and plants. People wear jeans and T-shirts. Nobody wears a suit here.

My team has six people. Mark is the team lead. Lisa is a tester. Tom is a designer. Sam and Kate are developers, like me. They are very friendly. Kate shows me the kitchen and the coffee machine.

In the afternoon Mark gives me a new laptop. I install the programs, and I read the code of our app. It is a lot of code! Mark says: "Don't worry. Ask questions. Everybody here asks questions." I like my new team.`,
    translation: `Меня зовут Анна. Я младший разработчик. Сегодня мой первый день в небольшой IT-компании. Я рада, но немного волнуюсь.

Офис большой и светлый. Здесь много столов, компьютеров и растений. Люди ходят в джинсах и футболках. Костюмы здесь никто не носит.

В моей команде шесть человек. Марк — тимлид. Лиза — тестировщица. Том — дизайнер. Сэм и Кейт — разработчики, как и я. Они очень дружелюбные. Кейт показывает мне кухню и кофемашину.

Днём Марк выдаёт мне новый ноутбук. Я устанавливаю программы и читаю код нашего приложения. Кода очень много! Марк говорит: «Не переживай. Задавай вопросы. Здесь все задают вопросы». Мне нравится моя новая команда.`
  },
  {
    id: 'en-l-it-standup', art: 'en-it-standup', level: 'A1', shelf: 'reading', topic: 'IT и команда',
    title: 'Our Morning Standup', titleRu: 'Наш утренний стендап',
    body: `Every day at ten o'clock my team has a short meeting. It is called a standup. We stand near a big board, so the meeting is quick. It takes only fifteen minutes.

Every person answers three questions. What did I do yesterday? What will I do today? Do I have a problem?

Today Sam says: "Yesterday I finished the login page. Today I will fix a small bug." Lisa says: "Yesterday I tested the new menu. Today I will test the login page." I say: "I have a problem. My code does not work, and I don't know why."

Mark, our team lead, says: "Thank you, Anna. Sam, can you help Anna after the meeting?" Sam says: "Sure!" The standup is over, and we go back to our desks.`,
    translation: `Каждый день в десять часов у моей команды короткая встреча. Она называется стендап. Мы стоим у большой доски, поэтому встреча проходит быстро. Она занимает всего пятнадцать минут.

Каждый отвечает на три вопроса. Что я делал вчера? Что я буду делать сегодня? Есть ли у меня проблема?

Сегодня Сэм говорит: «Вчера я закончил страницу входа. Сегодня я исправлю небольшой баг». Лиза говорит: «Вчера я тестировала новое меню. Сегодня я протестирую страницу входа». Я говорю: «У меня проблема. Мой код не работает, и я не знаю почему».

Марк, наш тимлид, говорит: «Спасибо, Анна. Сэм, поможешь Анне после встречи?» Сэм отвечает: «Конечно!» Стендап окончен, и мы возвращаемся за свои столы.`
  },
  {
    id: 'en-l-it-bug', art: 'en-it-bug', level: 'A2', shelf: 'reading', topic: 'IT и команда',
    title: 'A Bug in the App', titleRu: 'Баг в приложении',
    body: `On Monday morning Lisa, our tester, came to my desk. "There is a bug in the app," she said. "When I press the 'Pay' button twice, the customer pays two times!" That was a serious problem, because it was about real money.

First, Lisa wrote a bug report. She explained the problem step by step: open the app, add a book to the basket, press "Pay" twice very quickly. She also added a screenshot. A good bug report helps the developer to find the problem faster.

I tried to repeat the bug on my computer, and I saw the same thing. Then I looked at the code. The button did not stop working after the first click, so the app sent two orders to the server. I changed the code: now the button turns grey after one click and waits for an answer from the server.

I sent my fix to Lisa. She tested it again, ten times, on a phone and on a computer. Everything worked. "Bug fixed!" she wrote in our team chat, and somebody answered with a little party emoji.`,
    translation: `В понедельник утром к моему столу подошла Лиза, наш тестировщик. «В приложении баг, — сказала она. — Когда я нажимаю кнопку „Оплатить“ два раза, покупатель платит дважды!» Это была серьёзная проблема, потому что речь шла о настоящих деньгах.

Сначала Лиза написала баг-репорт. Она объяснила проблему по шагам: открыть приложение, положить книгу в корзину, очень быстро нажать «Оплатить» два раза. Ещё она приложила скриншот. Хороший баг-репорт помогает разработчику быстрее найти проблему.

Я попробовала повторить баг на своём компьютере и увидела то же самое. Потом я посмотрела в код. Кнопка не переставала работать после первого нажатия, поэтому приложение отправляло на сервер два заказа. Я изменила код: теперь после одного нажатия кнопка становится серой и ждёт ответа от сервера.

Я отправила исправление Лизе. Она протестировала его ещё раз, десять раз, на телефоне и на компьютере. Всё работало. «Баг исправлен!» — написала она в командном чате, и кто-то ответил маленьким праздничным эмодзи.`
  },
  {
    id: 'en-l-it-remote', art: 'en-it-remote', level: 'A2', shelf: 'reading', topic: 'IT и команда',
    title: 'Working from Home', titleRu: 'Работа из дома',
    body: `Tom is a designer in our team, but he does not come to the office. He lives in a small town by the sea, three hundred kilometres from the city. He works from home, like many people in IT.

His day starts at nine. He makes coffee, opens his laptop and checks the team chat. At ten he joins the standup by video call. Sometimes his cat walks across the keyboard during the meeting, and everybody laughs.

Remote work has many good sides. Tom doesn't spend two hours a day in traffic, he can work in quiet, and he has lunch with his family. But there are some difficulties too. It is easy to feel lonely. It is also easy to work too much, because the office is always in the next room.

So Tom has some rules. He always turns on his camera at meetings, because it is nicer to see faces. He writes clear messages, so his colleagues don't need to wait for answers. And at six o'clock he closes his laptop and goes for a walk on the beach.`,
    translation: `Том — дизайнер в нашей команде, но в офис он не приходит. Он живёт в маленьком городке у моря, в трёхстах километрах от города. Он работает из дома, как многие в IT.

Его день начинается в девять. Он варит кофе, открывает ноутбук и проверяет командный чат. В десять он подключается к стендапу по видеосвязи. Иногда во время встречи по клавиатуре проходит его кот, и все смеются.

У удалённой работы много хороших сторон. Том не тратит два часа в день на пробки, может работать в тишине и обедает с семьёй. Но есть и трудности. Легко почувствовать себя одиноким. Ещё легко начать работать слишком много, потому что офис всегда в соседней комнате.

Поэтому у Тома есть правила. На встречах он всегда включает камеру, потому что приятнее видеть лица. Он пишет понятные сообщения, чтобы коллегам не приходилось ждать ответов. А в шесть часов он закрывает ноутбук и идёт гулять по пляжу.`
  },
  {
    id: 'en-l-it-sprint', art: 'en-it-sprint', level: 'B1', shelf: 'reading', topic: 'IT и команда',
    title: 'Two Weeks at a Time: How a Sprint Works', titleRu: 'По две недели: как устроен спринт',
    body: `Many software teams don't plan a whole year of work at once. Instead, they work in short cycles called sprints. In our team a sprint lasts two weeks. At the end of each sprint we want to have something small but finished that real users can try.

Everything starts with the backlog, a long list of tasks: new features, bugs, small improvements. Our product owner decides which tasks are the most important for the users and the business. On the first day of the sprint we have a planning meeting. We choose tasks from the top of the backlog and estimate how much work each one needs. We try not to take too much, because an unfinished task is worth nothing to the user.

During the sprint the tasks move across a board with three columns: "To do", "In progress" and "Done". Everybody can see what is happening, so there are fewer surprises. If somebody gets stuck, we notice it at the standup and help each other.

The sprint ends with two meetings. At the review we show the finished work to the product owner and sometimes to real customers, and we listen to their feedback. At the retrospective the team talks only about itself: what went well, what went badly and what we want to try differently next time. Then a new sprint begins.`,
    translation: `Многие команды разработчиков не планируют сразу целый год работы. Вместо этого они работают короткими циклами — спринтами. В нашей команде спринт длится две недели. К концу каждого спринта мы хотим получить что-то небольшое, но законченное, что смогут попробовать настоящие пользователи.

Всё начинается с бэклога — длинного списка задач: новые функции, баги, небольшие улучшения. Наш владелец продукта решает, какие задачи важнее всего для пользователей и бизнеса. В первый день спринта у нас встреча по планированию. Мы выбираем задачи с верха бэклога и оцениваем, сколько работы нужно на каждую. Мы стараемся не брать слишком много, потому что незаконченная задача для пользователя ничего не стоит.

Во время спринта задачи движутся по доске с тремя колонками: «Сделать», «В работе» и «Готово». Каждый видит, что происходит, поэтому сюрпризов меньше. Если кто-то застрял, мы замечаем это на стендапе и помогаем друг другу.

Спринт заканчивается двумя встречами. На обзоре мы показываем готовую работу владельцу продукта, а иногда и настоящим клиентам, и выслушиваем их отзывы. На ретроспективе команда говорит только о себе: что прошло хорошо, что плохо и что мы хотим в следующий раз попробовать сделать иначе. Потом начинается новый спринт.`
  },
  {
    id: 'en-l-it-review', art: 'en-it-review', level: 'B1', shelf: 'reading', topic: 'IT и команда',
    title: 'Code Review: Why Nobody Merges Alone', titleRu: 'Код-ревью: почему никто не сливает код в одиночку',
    body: `In our team there is one simple rule: nobody adds code to the main project without a review. When I finish a task, I open a pull request. It shows exactly which lines I have changed and why. Then at least one colleague reads my changes before they can be merged.

At first I was afraid of code review. It felt like an exam, and every comment seemed like a criticism of me. My first pull request got twelve comments! Some of them were about real mistakes, for example a case where the program could crash. Others were about style: a better name for a variable, a function that was too long.

Then Kate, one of our senior developers, explained it to me. "We review the code, not the person," she said. "Everybody gets comments, even Mark. A review is a conversation, and you can disagree if you have a good reason." I noticed that Kate's own comments were often questions: "What happens if the list is empty?" or "Could we make this simpler?"

Now I review other people's code too, and I have learned a lot from it. Reviews catch bugs early, when they are still cheap to fix. They also spread knowledge: after a review, at least two people understand every part of the system. And when somebody goes on holiday, the team doesn't stop.`,
    translation: `В нашей команде есть одно простое правило: никто не добавляет код в основной проект без ревью. Когда я заканчиваю задачу, я открываю пулл-реквест. В нём точно видно, какие строки я изменила и зачем. Потом хотя бы один коллега читает мои изменения, и только после этого их можно слить.

Сначала я боялась код-ревью. Это было похоже на экзамен, и каждый комментарий казался критикой лично меня. Мой первый пулл-реквест получил двенадцать комментариев! Некоторые были о настоящих ошибках — например, о случае, когда программа могла упасть. Другие были о стиле: более удачное имя для переменной, слишком длинная функция.

Потом Кейт, одна из наших старших разработчиц, объяснила мне. «Мы проверяем код, а не человека, — сказала она. — Комментарии получают все, даже Марк. Ревью — это разговор, и можно не соглашаться, если у тебя есть веская причина». Я заметила, что комментарии самой Кейт часто были вопросами: «Что будет, если список пустой?» или «Можно сделать это проще?»

Теперь я тоже проверяю чужой код и многому на этом научилась. Ревью ловит баги рано, когда их ещё дёшево исправить. Ещё оно распространяет знания: после ревью каждую часть системы понимают хотя бы два человека. А когда кто-то уходит в отпуск, команда не останавливается.`
  },
  {
    id: 'en-l-it-deadline', art: 'en-it-deadline', level: 'B2', shelf: 'reading', topic: 'IT и команда',
    title: 'The Release Is on Friday', titleRu: 'Релиз в пятницу',
    body: `Three weeks before the release, everything looked fine. The client had been promised a new version of the app by Friday, the marketing team had already booked the adverts, and our board was full of green tasks. Then, on Tuesday of the final week, Lisa discovered that the new payment system failed for about one customer in fifty. Nobody could say why.

The first reaction in the room was panic. Somebody suggested working through the night; somebody else wanted to ignore the bug and fix it after the release. Mark, our team lead, asked everybody to stop and look at the facts. What exactly had to be ready on Friday? What could wait? Which risks were we prepared to accept, and which were simply too dangerous?

It turned out that the deadline was less fixed than we had assumed. The client did not need every feature on Friday; they needed the app to take money reliably. So Mark negotiated a smaller scope: two less important features would be postponed to the next release, and the whole team would concentrate on the payment bug. Sam and Kate paired up to investigate it, while Lisa wrote automated tests so that the problem could never come back unnoticed.

The cause, found on Wednesday evening, was almost embarrassingly small: a time-zone error that only affected customers who paid just after midnight. We released on Friday, as promised, with fewer features but without the bug. At the retrospective we agreed on a lesson that sounds obvious but is easy to forget under pressure: when time is short, cut the scope, not the quality.`,
    translation: `За три недели до релиза всё выглядело хорошо. Клиенту обещали новую версию приложения к пятнице, отдел маркетинга уже забронировал рекламу, а наша доска была полна зелёных задач. И вот во вторник последней недели Лиза обнаружила, что новая платёжная система даёт сбой примерно у одного покупателя из пятидесяти. Никто не мог сказать почему.

Первой реакцией в комнате была паника. Кто-то предложил работать всю ночь, кто-то другой хотел не обращать внимания на баг и исправить его после релиза. Марк, наш тимлид, попросил всех остановиться и посмотреть на факты. Что именно должно быть готово в пятницу? Что может подождать? На какие риски мы готовы пойти, а какие просто слишком опасны?

Оказалось, что срок не такой жёсткий, как мы думали. Клиенту в пятницу не нужна была каждая функция — ему нужно было, чтобы приложение надёжно принимало деньги. Поэтому Марк договорился об уменьшенном объёме: две менее важные функции переносились на следующий релиз, а вся команда сосредотачивалась на платёжном баге. Сэм и Кейт сели разбираться в нём в паре, а Лиза тем временем писала автоматические тесты, чтобы проблема больше никогда не вернулась незамеченной.

Причина, найденная в среду вечером, оказалась почти неловко мелкой: ошибка с часовыми поясами, которая касалась только покупателей, плативших сразу после полуночи. Мы выпустили релиз в пятницу, как и обещали, — с меньшим числом функций, но без бага. На ретроспективе мы договорились об уроке, который звучит очевидно, но под давлением легко забывается: когда времени мало, урезай объём, а не качество.`
  },
  {
    id: 'en-l-it-postmortem', art: 'en-it-postmortem', level: 'C1', shelf: 'reading', topic: 'IT и команда',
    title: 'No One to Blame: The Art of the Blameless Postmortem', titleRu: 'Без виноватых: искусство разбора инцидентов',
    body: `At 2:14 on a Sunday morning, the website of a large online shop went down. For forty minutes nobody could place an order. By the time the engineer on call had restored the service, the company had lost a considerable amount of money, and on Monday the question on everyone's lips was a predictable one: whose fault was it?

The immediate answer seemed obvious. A developer had changed a configuration file on Friday afternoon, and that change had triggered the outage. In many organisations the story would end there, with a reprimand and perhaps a new rule forbidding changes on Fridays. Yet experienced engineering teams increasingly regard this kind of conclusion as not merely unfair but actively harmful.

The reasoning behind the so-called blameless postmortem is straightforward. In a complex system, a serious failure is almost never caused by a single mistake. Why was it possible to change that file without a review? Why did the automated tests not detect the problem? Why did the alerts reach the engineer on call only after twenty minutes? Each of these questions points to a weakness in the system rather than in an individual, and each weakness, left untouched, will eventually catch out someone else. Punishing the developer fixes none of them; it merely teaches everyone to hide their mistakes.

A blameless postmortem therefore focuses on reconstructing what happened, minute by minute, and on understanding why each decision seemed reasonable at the time it was made. The result is a short document with concrete actions, each with an owner and a date. This is not to say that nobody is accountable: being accountable means helping to make the system safer, not taking the punishment. Paradoxically, teams that stop looking for someone to blame tend to have fewer incidents, precisely because people feel safe enough to report problems while they are still small.`,
    translation: `В воскресенье в 2:14 ночи сайт крупного интернет-магазина упал. Сорок минут никто не мог оформить заказ. К тому времени, когда дежурный инженер восстановил работу сервиса, компания потеряла немалые деньги, и в понедельник у всех на устах был предсказуемый вопрос: кто виноват?

Сразу ответ казался очевидным. В пятницу после обеда разработчик изменил конфигурационный файл, и именно это изменение вызвало сбой. Во многих организациях история на этом бы и закончилась — выговором и, может быть, новым правилом, запрещающим изменения по пятницам. Однако опытные инженерные команды всё чаще считают такой вывод не просто несправедливым, а прямо вредным.

Логика так называемого разбора инцидента без поиска виноватых проста. В сложной системе серьёзный сбой почти никогда не вызывается одной-единственной ошибкой. Почему этот файл можно было изменить без ревью? Почему автоматические тесты не обнаружили проблему? Почему оповещения дошли до дежурного инженера только через двадцать минут? Каждый из этих вопросов указывает на слабое место в системе, а не в отдельном человеке, и каждое слабое место, если его не трогать, рано или поздно подведёт кого-то другого. Наказание разработчика не исправляет ни одного из них — оно лишь учит всех скрывать свои ошибки.

Поэтому разбор без поиска виноватых сосредоточен на том, чтобы восстановить произошедшее минута за минутой и понять, почему каждое решение казалось разумным в момент, когда его принимали. Результат — короткий документ с конкретными действиями, у каждого из которых есть ответственный и срок. Это не значит, что никто ни за что не отвечает: отвечать — значит помогать сделать систему безопаснее, а не нести наказание. Парадоксально, но команды, которые перестают искать виноватых, обычно сталкиваются с инцидентами реже — именно потому, что люди чувствуют себя достаточно защищёнными, чтобы сообщать о проблемах, пока они ещё маленькие.`
  }
];

export const WORDS = `
accountable|ответственный, подотчётный
adverts|реклама, рекламные объявления
alert|оповещение, сигнал тревоги
backlog|бэклог (список задач)
blameless|без поиска виноватых
bug|баг, ошибка в программе
configuration|конфигурация, настройки
considerable|значительный, немалый
criticism|критика
detect|обнаружить, выявить
developer|разработчик
difficulty|трудность
embarrassingly|до неловкости
emoji|эмодзи
fault|вина; неисправность
forbid|запрещать
function|функция
immediate|немедленный, непосредственный
improvement|улучшение
incident|инцидент, происшествие
investigate|расследовать, разбираться
junior|младший
kate|Кейт (имя)
lisa|Лиза (имя)
merge|слить, объединить (код)
outage|сбой, отключение
pair|работать в паре; пара
postmortem|разбор инцидента
predictable|предсказуемый
reliably|надёжно
reprimand|выговор
restore|восстановить
retrospective|ретроспектива
sam|Сэм (имя)
scope|объём (работы), рамки
screenshot|скриншот
senior|старший, ведущий
so-called|так называемый
sprint|спринт
standup|стендап (короткая ежедневная встреча)
straightforward|простой, понятный
time-zone|часовой пояс
tom|Том (имя)
trigger|вызвать, запустить
unfair|несправедливый
unfinished|незаконченный
unnoticed|незамеченный
untouched|нетронутый
version|версия
wednesday|среда
`;

export const FORMS = {
};

// Значения слов именно в этих текстах — там, где общий словарь даёт другое значение
// (minutes — «протокол собрания», plant — «сажать», well — «колодец»). IT-термины (stream — «поток»,
// button — «кнопка», release — «релиз») — в общем IT-словаре it-terms.js, он действует во всей теме.
export const TERMS = Object.fromEntries(`
minutes|минуты
plant|растение
well|хорошо
mean|значить, означать
concrete|конкретный
date|дата, срок
single|единственный, один
fine|в порядке, хорошо
down|не работает, «лёг» (о сайте)
place|место; place an order — сделать заказ
lip|губа; on everyone's lips — у всех на устах
mark|Марк (имя)
`.trim().split('\n').map(l => l.split('|')));
for (const t of TEXTS) t.terms = TERMS;
