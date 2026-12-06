// Библиотека английского, часть 9: десять удивительных историй из медицины (A1–C1) —
// сердце, кости, стетоскоп, пенициллин, Флоренс Найтингейл, первая прививка Дженнера, рентген,
// мытьё рук Земмельвейса, Финеас Гейдж и клетки HeLa Генриетты Лакс. Тексты написаны специально для Лингвы
// по общедоступным сведениям (энциклопедии, сайты ВОЗ, Нобелевского комитета и музеев медицины).
// У каждого текста есть перевод целиком (translation): столько же абзацев, сколько в тексте, и рисунок (art) из en-medicine-art.js.
export const TEXTS = [
  {
    id: 'en-l-med-heart', art: 'en-med-heart', level: 'A1', shelf: 'reading', topic: 'Медицина',
    title: 'Your Heart Never Sleeps', titleRu: 'Твоё сердце никогда не спит',
    body: `Put your hand on your chest. Can you feel it? That is your heart. It is a strong muscle, and it is about as big as your fist.

Your heart works all day and all night. It never stops and it never sleeps. It beats about seventy times a minute. That is about one hundred thousand times a day!

Every beat pushes blood around your body. The blood brings food and air to every part of you: to your head, your hands and your feet. A small child has about one litre of blood. A big man has about five litres.

When you run or dance, your heart beats faster. When you sleep, it beats slower. How can you help your heart? Walk, play, eat fruit and vegetables, and sleep well. Your heart is your best friend for your whole life.`,
    translation: `Положи руку на грудь. Чувствуешь? Это твоё сердце. Это сильная мышца, и она размером примерно с твой кулак.

Твоё сердце работает весь день и всю ночь. Оно никогда не останавливается и никогда не спит. Оно бьётся примерно семьдесят раз в минуту. Это около ста тысяч раз в день!

Каждый удар толкает кровь по всему телу. Кровь приносит пищу и воздух в каждую часть тебя: в голову, в руки и в ноги. У маленького ребёнка около одного литра крови. У большого мужчины — около пяти литров.

Когда ты бегаешь или танцуешь, сердце бьётся быстрее. Когда ты спишь — медленнее. Как помочь своему сердцу? Гуляй, играй, ешь фрукты и овощи и хорошо спи. Сердце — твой лучший друг на всю жизнь.`
  },
  {
    id: 'en-l-med-bones', art: 'en-med-bones', level: 'A1', shelf: 'reading', topic: 'Медицина',
    title: 'A Baby Has More Bones Than You', titleRu: 'У младенца больше костей, чем у тебя',
    body: `How many bones do you have? An adult has two hundred and six bones. But a new baby has about three hundred! How is that possible?

A baby's bones are small and soft. Many of them are not one bone yet. When the child grows, some small bones join together and make one big, strong bone. So an adult has fewer bones than a baby.

More than half of your bones are in your hands and feet. Each hand has twenty-seven bones. The biggest bone is in your leg, between the hip and the knee. The smallest bone is in your ear. It is only about three millimetres long, smaller than a grain of rice.

Bones are not dead like stone. They are alive. They grow, and they can repair themselves. When a person breaks a bone, the doctor puts it in a cast, and after a few weeks the bone is strong again. Milk, cheese, fish and sun help your bones.`,
    translation: `Сколько у тебя костей? У взрослого двести шесть костей. А у новорождённого — около трёхсот! Как это возможно?

Кости младенца маленькие и мягкие. Многие из них ещё не стали одной костью. Когда ребёнок растёт, некоторые маленькие кости соединяются и образуют одну большую крепкую кость. Поэтому у взрослого костей меньше, чем у младенца.

Больше половины всех костей — в кистях рук и в стопах. В каждой кисти двадцать семь костей. Самая большая кость — в ноге, между бедром и коленом. Самая маленькая — в ухе. Её длина всего около трёх миллиметров, она меньше рисового зёрнышка.

Кости не мёртвые, как камень. Они живые. Они растут и могут сами себя чинить. Когда человек ломает кость, врач накладывает гипс, и через несколько недель кость снова крепкая. Молоко, сыр, рыба и солнце помогают твоим костям.`
  },
  {
    id: 'en-l-med-stethoscope', art: 'en-med-stethoscope', level: 'A2', shelf: 'reading', topic: 'Медицина',
    title: 'The Stethoscope: A Tube of Paper', titleRu: 'Стетоскоп: трубочка из бумаги',
    body: `Today every doctor has a stethoscope. But two hundred years ago, there were no stethoscopes. To listen to a patient's heart, a doctor had to put his ear on the patient's chest.

In 1816, a young French doctor called Rene Laennec worked at a hospital in Paris. One day a young woman came to see him with a heart problem. Laennec felt very uncomfortable. He did not want to put his ear on her chest.

Then he remembered something he saw in the street. Two children were playing with a long piece of wood. One child scratched one end with a pin, and the other child listened at the other end. The sound was very clear. So Laennec took a few sheets of paper and rolled them into a tube. He put one end on the woman's chest and the other end to his ear. To his surprise, he could hear her heart better than ever before!

Later Laennec made a tube of wood and called it a "stethoscope", from two Greek words that mean "chest" and "to look". He listened to hundreds of patients and wrote a famous book about the sounds of the heart and lungs. Modern stethoscopes are made of metal and rubber, but the idea is still the same.`,
    translation: `Сегодня стетоскоп есть у каждого врача. Но двести лет назад стетоскопов не было. Чтобы послушать сердце пациента, врачу приходилось прикладывать ухо к груди пациента.

В 1816 году молодой французский врач Рене Лаэннек работал в больнице в Париже. Однажды к нему пришла молодая женщина с больным сердцем. Лаэннеку было очень неловко. Он не хотел прикладывать ухо к её груди.

Тут он вспомнил то, что видел на улице. Двое детей играли с длинной деревяшкой. Один ребёнок царапал булавкой один её конец, а другой слушал у другого конца. Звук был очень чётким. И Лаэннек взял несколько листов бумаги и свернул их в трубку. Он приложил один конец к груди женщины, а другой — к своему уху. К его удивлению, он слышал её сердце лучше, чем когда-либо!

Позже Лаэннек сделал деревянную трубку и назвал её «стетоскоп» — от двух греческих слов, которые значат «грудь» и «смотреть». Он выслушал сотни пациентов и написал знаменитую книгу о звуках сердца и лёгких. Современные стетоскопы делают из металла и резины, но идея всё та же.`
  },
  {
    id: 'en-l-med-penicillin', art: 'en-med-penicillin', level: 'A2', shelf: 'reading', topic: 'Медицина',
    title: 'Penicillin: A Lucky Mistake', titleRu: 'Пенициллин: счастливая ошибка',
    body: `Alexander Fleming was a Scottish scientist. He worked in a laboratory at St Mary's Hospital in London. He studied bacteria, the very small living things that can make people ill. Fleming was a brilliant scientist, but his laboratory was not very tidy.

In the summer of 1928, Fleming went on holiday. Before he left, he did not clean some glass dishes with bacteria in them. When he came back in September, he saw something strange. On one dish there was a green mould, like the mould on old bread. And around the mould, the bacteria were dead!

Fleming understood that the mould made something that killed bacteria. He called it "penicillin". But it was very difficult to make penicillin in large amounts, and for more than ten years almost nobody used it as a medicine.

Around 1940, two scientists at Oxford University, Howard Florey and Ernst Chain, found a way to make it. During the Second World War, factories produced penicillin for soldiers, and it saved thousands of lives. In 1945, Fleming, Florey and Chain got the Nobel Prize. Later Fleming said: "I did not invent penicillin. Nature did that. I only discovered it by accident."`,
    translation: `Александр Флеминг был шотландским учёным. Он работал в лаборатории больницы Святой Марии в Лондоне. Он изучал бактерии — очень маленьких живых существ, из-за которых люди могут заболеть. Флеминг был блестящим учёным, но в его лаборатории было не очень чисто.

Летом 1928 года Флеминг уехал в отпуск. Перед отъездом он не вымыл несколько стеклянных чашек с бактериями. Когда он вернулся в сентябре, он увидел нечто странное. На одной чашке была зелёная плесень, как плесень на старом хлебе. А вокруг плесени бактерии были мертвы!

Флеминг понял, что плесень выделяет что-то, что убивает бактерии. Он назвал это вещество «пенициллин». Но получать пенициллин в больших количествах было очень трудно, и больше десяти лет его почти не использовали как лекарство.

Около 1940 года двое учёных из Оксфордского университета, Говард Флори и Эрнст Чейн, нашли способ его производить. Во время Второй мировой войны заводы выпускали пенициллин для солдат, и он спас тысячи жизней. В 1945 году Флеминг, Флори и Чейн получили Нобелевскую премию. Позже Флеминг сказал: «Я не изобретал пенициллин. Это сделала природа. Я только случайно его открыл».`
  },
  {
    id: 'en-l-med-nightingale', art: 'en-med-nightingale', level: 'A2', shelf: 'reading', topic: 'Медицина',
    title: 'Florence Nightingale: The Lady with the Lamp', titleRu: 'Флоренс Найтингейл: дама с лампой',
    body: `Florence Nightingale was born in 1820 in a rich English family. At that time, rich girls did not usually work. They were supposed to get married and stay at home. But Florence wanted to help sick people. Her parents were angry, but she did not change her mind and became a nurse.

In 1854 there was a war in Crimea. Thousands of British soldiers were in a big military hospital in Scutari, near Istanbul. The hospital was terrible: it was dirty and cold, there was not enough food or soap, and rats ran everywhere. More soldiers died from illness than from their wounds.

Florence came there with thirty-eight nurses. They cleaned the rooms, washed the beds and the clothes, and cooked good food. At night Florence walked through the dark hospital with a lamp and talked to the sick soldiers. The soldiers loved her and called her "the Lady with the Lamp".

Florence was also very good at mathematics. She collected numbers and drew new kinds of diagrams to show that clean hospitals saved lives. Later she opened a school for nurses in London. Today nurses all over the world celebrate International Nurses Day on the twelfth of May, Florence Nightingale's birthday.`,
    translation: `Флоренс Найтингейл родилась в 1820 году в богатой английской семье. В то время девушки из богатых семей обычно не работали. От них ждали, что они выйдут замуж и будут сидеть дома. Но Флоренс хотела помогать больным. Родители сердились, но она не передумала и стала медсестрой.

В 1854 году шла война в Крыму. Тысячи британских солдат лежали в большом военном госпитале в Скутари, рядом со Стамбулом. Госпиталь был ужасен: грязно и холодно, не хватало ни еды, ни мыла, и повсюду бегали крысы. От болезней умирало больше солдат, чем от ран.

Флоренс приехала туда с тридцатью восемью медсёстрами. Они убирали палаты, стирали постели и одежду и готовили хорошую еду. По ночам Флоренс ходила по тёмному госпиталю с лампой и разговаривала с больными солдатами. Солдаты любили её и называли «дамой с лампой».

А ещё Флоренс прекрасно знала математику. Она собирала цифры и рисовала диаграммы нового вида, чтобы показать: чистые больницы спасают жизни. Позже она открыла в Лондоне школу медсестёр. Сегодня медсёстры во всём мире отмечают Международный день медсестры двенадцатого мая — в день рождения Флоренс Найтингейл.`
  },
  {
    id: 'en-l-med-jenner', art: 'en-med-jenner', level: 'B1', shelf: 'reading', topic: 'Медицина',
    title: 'The Milkmaid, the Cow and the First Vaccine', titleRu: 'Доярка, корова и первая прививка',
    body: `For thousands of years, smallpox was one of the most terrible diseases in the world. It caused a high fever and painful spots all over the body. About three out of ten people who caught it died, and many survivors were left with deep scars or became blind. In the eighteenth century, smallpox killed around four hundred thousand Europeans every year.

Edward Jenner was a country doctor in the west of England. He had heard a strange piece of local wisdom: milkmaids never got smallpox. Milkmaids often caught cowpox, a mild disease that cows pass to people, and Jenner wondered whether cowpox somehow protected them from its deadly cousin.

On the fourteenth of May 1796, he decided to test his idea. He took some liquid from a cowpox spot on the hand of a milkmaid called Sarah Nelmes and put it into two small cuts on the arm of James Phipps, the eight-year-old son of his gardener. The boy felt a little unwell for a few days and then recovered. Six weeks later, Jenner exposed him to real smallpox, and nothing happened. James was protected. Today such an experiment on a child would never be allowed, but at the time it changed medicine forever.

Jenner called his method "vaccination", from the Latin word "vacca", which means "cow". The idea spread around the world, and vaccines were later developed against many other diseases. After a huge international campaign, the World Health Organization announced in 1980 that smallpox had been completely eradicated. It is still the only human disease that people have managed to wipe out.`,
    translation: `Тысячи лет оспа была одной из самых страшных болезней в мире. Она вызывала сильный жар и болезненные пятна по всему телу. Примерно трое из десяти заболевших умирали, а многие выжившие оставались с глубокими шрамами или слепли. В восемнадцатом веке оспа каждый год убивала около четырёхсот тысяч европейцев.

Эдвард Дженнер был сельским врачом на западе Англии. Он слышал странную народную примету: доярки никогда не болеют оспой. Доярки часто заражались коровьей оспой — лёгкой болезнью, которую коровы передают людям, — и Дженнер задумался, не защищает ли коровья оспа каким-то образом от своей смертельной родственницы.

Четырнадцатого мая 1796 года он решил проверить свою догадку. Он взял немного жидкости из пятна коровьей оспы на руке доярки Сары Нелмс и ввёл её в два маленьких надреза на руке Джеймса Фиппса, восьмилетнего сына своего садовника. Несколько дней мальчику было немного нехорошо, а потом он поправился. Через шесть недель Дженнер подверг его заражению настоящей оспой, и ничего не случилось. Джеймс был защищён. Сегодня такой опыт на ребёнке никогда бы не разрешили, но тогда он навсегда изменил медицину.

Дженнер назвал свой метод «вакцинацией» — от латинского слова «vacca», которое значит «корова». Идея распространилась по всему миру, а позже вакцины создали и против многих других болезней. После огромной международной кампании Всемирная организация здравоохранения в 1980 году объявила, что оспа полностью искоренена. Это до сих пор единственная болезнь человека, которую людям удалось уничтожить.`
  },
  {
    id: 'en-l-med-xray', art: 'en-med-xray', level: 'B1', shelf: 'reading', topic: 'Медицина',
    title: 'X-rays: The Picture That Shocked the World', titleRu: 'Рентген: снимок, который потряс мир',
    body: `On the evening of the eighth of November 1895, the German physicist Wilhelm Roentgen was working alone in his dark laboratory in Wurzburg. He was experimenting with a glass tube through which he passed electricity. The tube was completely covered with black card, so no light could escape. Yet a screen lying on a table a metre away suddenly began to glow.

Roentgen realised that some kind of invisible ray was coming out of the tube and passing through the card. Because he did not know what these rays were, he called them "X-rays", using the letter that mathematicians use for an unknown number. For several weeks he hardly left the laboratory, eating and even sleeping there while he tested what the rays could pass through: paper, wood, even thin metal.

A few days before Christmas, he asked his wife, Anna Bertha, to put her hand in front of the rays for fifteen minutes. The photograph showed the bones of her fingers and the dark shape of her wedding ring. When she saw it, she is said to have exclaimed: "I have seen my death!" The picture soon appeared in newspapers around the world and caused a sensation.

Within a few months, doctors were using X-rays to find broken bones and bullets inside wounded soldiers. In 1901 Roentgen received the very first Nobel Prize in Physics. He refused to patent his discovery because he believed it should belong to everyone. At first nobody understood that X-rays could be dangerous, and some early researchers suffered serious burns. Today the doses are tiny, and an X-ray is one of the most common tests in any hospital.`,
    translation: `Вечером восьмого ноября 1895 года немецкий физик Вильгельм Рентген работал один в своей тёмной лаборатории в Вюрцбурге. Он проводил опыты со стеклянной трубкой, через которую пропускал электричество. Трубка была полностью закрыта чёрным картоном, так что никакой свет не мог выйти наружу. И всё же экран, лежавший на столе в метре от неё, вдруг начал светиться.

Рентген понял, что из трубки выходят какие-то невидимые лучи и проходят сквозь картон. Поскольку он не знал, что это за лучи, он назвал их «икс-лучами» — буквой, которой математики обозначают неизвестное число. Несколько недель он почти не выходил из лаборатории, ел и даже спал там, проверяя, сквозь что могут проходить лучи: бумагу, дерево и даже тонкий металл.

За несколько дней до Рождества он попросил жену, Анну Берту, подержать руку под лучами пятнадцать минут. На снимке были видны кости её пальцев и тёмный контур обручального кольца. Говорят, увидев его, она воскликнула: «Я увидела свою смерть!» Вскоре снимок появился в газетах по всему миру и произвёл сенсацию.

Уже через несколько месяцев врачи с помощью рентгеновских лучей находили переломы и пули в телах раненых солдат. В 1901 году Рентген получил самую первую Нобелевскую премию по физике. Он отказался патентовать своё открытие, потому что считал, что оно должно принадлежать всем. Поначалу никто не понимал, что рентгеновские лучи могут быть опасны, и некоторые первые исследователи получили серьёзные ожоги. Сегодня дозы крошечные, а рентген — одно из самых обычных исследований в любой больнице.`
  },
  {
    id: 'en-l-med-semmelweis', art: 'en-med-semmelweis', level: 'B2', shelf: 'reading', topic: 'Медицина',
    title: 'Semmelweis: The Doctor Who Said "Wash Your Hands"', titleRu: 'Земмельвейс: врач, который сказал «мойте руки»',
    body: `In the middle of the nineteenth century, the Vienna General Hospital had two maternity wards, and pregnant women in the city knew something alarming about them. In the first ward, where babies were delivered by doctors and medical students, roughly one mother in ten died of a mysterious illness called childbed fever. In the second ward, run by midwives, the death rate was far lower. Some women begged to be admitted to the second ward, and a few even preferred to give birth in the street.

A young Hungarian doctor, Ignaz Semmelweis, was determined to find out why. He ruled out one explanation after another, from overcrowding to the position in which women gave birth. The breakthrough came in 1847, when a colleague of his was accidentally cut with a scalpel during a post-mortem examination and soon died with the same symptoms as the mothers. Semmelweis realised that the doctors and students often came straight from dissecting corpses to examining women in labour. They were carrying something deadly on their hands.

He ordered everyone in his ward to wash their hands in a solution of chlorinated lime before touching patients. The results were dramatic: within months, the death rate fell to around one or two per cent. Yet instead of being celebrated, Semmelweis was largely ignored or mocked. Many doctors were offended by the suggestion that they themselves were spreading disease, and since germs had not yet been discovered, he could not explain exactly how his method worked.

Semmelweis lost his position in Vienna, and his frustration turned into bitter public attacks on his critics. In 1865 he was taken to a mental asylum, where he died two weeks later, aged only forty-seven, probably from an infected wound. Only a few decades later, thanks to the work of Louis Pasteur and Joseph Lister, the germ theory of disease was accepted, and Semmelweis was finally recognised as the "saviour of mothers". Today, simple hand washing is still considered one of the most effective ways to prevent infections in hospitals.`,
    translation: `В середине девятнадцатого века в Венской больнице общего профиля было два родильных отделения, и беременные женщины города знали о них нечто тревожное. В первом отделении, где роды принимали врачи и студенты-медики, примерно каждая десятая мать умирала от загадочной болезни — родильной горячки. Во втором отделении, где работали акушерки, смертность была гораздо ниже. Некоторые женщины умоляли положить их во второе отделение, а кое-кто даже предпочитал рожать прямо на улице.

Молодой венгерский врач Игнац Земмельвейс твёрдо решил выяснить причину. Он отбрасывал одно объяснение за другим — от переполненности палат до положения, в котором женщины рожали. Прорыв случился в 1847 году, когда его коллега случайно порезался скальпелем во время вскрытия и вскоре умер с теми же симптомами, что и роженицы. Земмельвейс понял, что врачи и студенты часто приходили к роженицам прямо после вскрытия трупов. На руках они переносили что-то смертельно опасное.

Он велел всем в своём отделении мыть руки в растворе хлорной извести, прежде чем прикасаться к пациенткам. Результат был поразительным: за несколько месяцев смертность упала примерно до одного-двух процентов. Но вместо славы Земмельвейса в основном не замечали или высмеивали. Многих врачей оскорбляло предположение, что болезнь разносят они сами, а поскольку микробы тогда ещё не были открыты, он не мог объяснить, как именно действует его метод.

Земмельвейс лишился места в Вене, и его отчаяние вылилось в резкие публичные нападки на критиков. В 1865 году его поместили в психиатрическую лечебницу, где он умер через две недели, в возрасте всего сорока семи лет, — вероятно, от заражения раны. Лишь несколько десятилетий спустя, благодаря работам Луи Пастера и Джозефа Листера, микробная теория болезней была принята, и Земмельвейса наконец признали «спасителем матерей». И сегодня простое мытьё рук считается одним из самых действенных способов предотвратить инфекции в больницах.`
  },
  {
    id: 'en-l-med-gage', art: 'en-med-gage', level: 'B2', shelf: 'reading', topic: 'Медицина',
    title: 'Phineas Gage: The Man with a Hole in His Head', titleRu: 'Финеас Гейдж: человек с дырой в голове',
    body: `On the afternoon of the thirteenth of September 1848, a twenty-five-year-old railway foreman named Phineas Gage was preparing to blast rock in Vermont, in the north-east of the United States. His job was to drill a hole, fill it with gunpowder and press the powder down with a long iron rod. That day, something went wrong. A spark ignited the powder, and the explosion fired the rod, more than a metre long and weighing about six kilograms, straight through his head.

The rod entered under his left cheekbone, passed behind his left eye and came out through the top of his skull, landing some twenty-five metres away. Astonishingly, Gage was not killed. Within minutes he was sitting up and talking, and he was taken by cart into the nearby town. According to the first doctor who arrived, Gage greeted him with the words: "Here is business enough for you." He was then treated by another local doctor, John Harlow.

Gage survived a serious infection and, after a few months, was physically well enough to return home. But Harlow later reported that his patient's character had changed. The once reliable, hard-working foreman had become impatient, rude and unable to stick to his plans, so much so that his friends said he was "no longer Gage". His case became one of the most famous in the history of medicine, because it suggested that the front part of the brain plays a key role in personality and self-control.

The story, however, is more hopeful than it is often told. Historians who have studied Gage's later life found that he worked for years as a stagecoach driver in Chile, a demanding job that required planning and concentration. Many researchers now believe that his brain gradually adapted to the injury. He died in San Francisco in 1860, and his skull and the iron rod can still be seen in a museum at Harvard University.`,
    translation: `Днём тринадцатого сентября 1848 года двадцатипятилетний бригадир железнодорожных рабочих по имени Финеас Гейдж готовился взрывать скалу в Вермонте, на северо-востоке США. Его работа состояла в том, чтобы просверлить отверстие, засыпать в него порох и утрамбовать его длинным железным стержнем. В тот день что-то пошло не так. Искра подожгла порох, и взрыв выстрелил стержнем длиной больше метра и весом около шести килограммов прямо сквозь его голову.

Стержень вошёл под левую скулу, прошёл за левым глазом и вышел через макушку черепа, упав метрах в двадцати пяти. Поразительно, но Гейдж не погиб. Уже через несколько минут он сидел и разговаривал, и его отвезли на телеге в соседний городок. По словам первого врача, который туда приехал, Гейдж встретил его словами: «Вот вам работы хоть отбавляй». Потом его лечил другой местный врач, Джон Харлоу.

Гейдж пережил тяжёлую инфекцию и через несколько месяцев достаточно окреп, чтобы вернуться домой. Но позднее Харлоу сообщил, что характер его пациента изменился. Прежде надёжный и трудолюбивый бригадир стал нетерпеливым, грубым и неспособным держаться своих планов — настолько, что друзья говорили: он «больше не Гейдж». Его случай стал одним из самых знаменитых в истории медицины, потому что показал: передняя часть мозга играет ключевую роль в личности и самоконтроле.

Однако эта история более обнадёживающая, чем её часто рассказывают. Историки, изучавшие дальнейшую жизнь Гейджа, выяснили, что он годами работал кучером дилижанса в Чили — трудная работа, требующая планирования и сосредоточенности. Многие исследователи теперь считают, что его мозг постепенно приспособился к травме. Он умер в Сан-Франциско в 1860 году, а его череп и железный стержень до сих пор можно увидеть в музее Гарвардского университета.`
  },
  {
    id: 'en-l-med-hela', art: 'en-med-hela', level: 'C1', shelf: 'reading', topic: 'Медицина',
    title: 'The Immortal Cells of Henrietta Lacks', titleRu: 'Бессмертные клетки Генриетты Лакс',
    body: `In January 1951, Henrietta Lacks, a thirty-year-old African American mother of five from Baltimore, went to Johns Hopkins Hospital complaining of a "knot" in her womb. She was diagnosed with an aggressive cervical cancer. During her treatment, a surgeon removed a small sample of tissue from her tumour and passed it on to the laboratory of George Gey, a researcher who had spent years trying, without success, to keep human cells alive outside the body. Nobody asked Henrietta for permission, and nobody told her or her family; at the time, this was standard practice.

What happened in the laboratory was unprecedented. Whereas every previous sample had died within days, Henrietta's cells not only survived but doubled roughly every twenty-four hours, apparently without limit. Henrietta herself died in October 1951, at the age of thirty-one. Her cells, however, labelled "HeLa" after the first two letters of her first and last names, became the first immortal human cell line, and Gey shared them freely with scientists around the world.

It would be difficult to overstate their impact. HeLa cells were used to test Jonas Salk's polio vaccine in 1952 and 1953, and they have since contributed to research on cancer, HIV, the effects of radiation and the human papillomavirus, the virus responsible for most cervical cancers. They have even been sent into space. They appear in tens of thousands of scientific publications, and they have been bought and sold by companies for decades, generating considerable profits.

Yet for more than twenty years, Henrietta's own family had no idea that her cells were still alive, and they never received any share of the money they had generated. Their story reached a wide audience through Rebecca Skloot's 2010 bestseller, "The Immortal Life of Henrietta Lacks", which sparked a heated debate about consent, privacy and racial injustice in medicine. In 2013, the US National Institutes of Health reached an agreement giving the family a say in how her genetic data is used, and in 2023 her descendants settled a lawsuit against a biotechnology company. The legacy of Henrietta Lacks now encompasses not only countless scientific advances but also a lasting reminder that behind every sample there is a person.`,
    translation: `В январе 1951 года Генриетта Лакс, тридцатилетняя афроамериканка из Балтимора, мать пятерых детей, пришла в больницу Джонса Хопкинса с жалобой на «узелок» в матке. Ей поставили диагноз — агрессивный рак шейки матки. Во время лечения хирург взял небольшой образец ткани её опухоли и передал его в лабораторию Джорджа Гая — исследователя, который годами безуспешно пытался сохранить живыми человеческие клетки вне организма. Никто не спросил у Генриетты разрешения, и никто не сообщил ни ей, ни её семье: в то время это было обычной практикой.

То, что произошло в лаборатории, было беспрецедентным. Если все прежние образцы погибали за несколько дней, клетки Генриетты не только выжили, но и удваивались примерно каждые двадцать четыре часа, по-видимому, без всякого предела. Сама Генриетта умерла в октябре 1951 года в возрасте тридцати одного года. А её клетки, получившие название «HeLa» по первым двум буквам её имени и фамилии, стали первой бессмертной линией человеческих клеток, и Гай бесплатно делился ими с учёными всего мира.

Их значение трудно переоценить. Клетки HeLa использовали для испытания вакцины Джонаса Солка от полиомиелита в 1952–1953 годах, и с тех пор они помогли в исследованиях рака, ВИЧ, действия радиации и вируса папилломы человека — вируса, вызывающего большинство случаев рака шейки матки. Их даже отправляли в космос. Они упоминаются в десятках тысяч научных публикаций, а компании десятилетиями покупали и продавали их, получая немалую прибыль.

Однако больше двадцати лет родные Генриетты понятия не имели, что её клетки всё ещё живы, и так и не получили никакой доли от принесённых ими денег. Их история стала широко известна благодаря бестселлеру Ребекки Склут «Бессмертная жизнь Генриетты Лакс» (2010), который вызвал острый спор о согласии пациентов, частной жизни и расовой несправедливости в медицине. В 2013 году Национальные институты здравоохранения США заключили соглашение, дающее семье право голоса в том, как используются её генетические данные, а в 2023 году её потомки урегулировали иск против биотехнологической компании. Наследие Генриетты Лакс включает теперь не только бесчисленные научные достижения, но и долгое напоминание о том, что за каждым образцом стоит человек.`
  }
];

export const WORDS = `
chest|грудь, грудная клетка
fist|кулак
beat|биться (о сердце); удар (сердца)
litre|литр
vegetable|овощ
hip|бедро, тазобедренный сустав
knee|колено
millimetre|миллиметр
twenty-seven|двадцать семь
stethoscope|стетоскоп
rene|Рене (имя)
laennec|Лаэннек (фамилия)
paris|Париж
scratch|царапать
sheet|лист (бумаги); простыня
roll|сворачивать, скатывать
tube|трубка
lung|лёгкое
rubber|резина
alexander|Александр (имя)
fleming|Флеминг (фамилия)
mary|Мария, Мэри (имя); St Mary's — больница Святой Марии
brilliant|блестящий, выдающийся
tidy|аккуратный, опрятный
mould|плесень
penicillin|пенициллин
howard|Говард (имя)
florey|Флори (фамилия)
ernst|Эрнст (имя)
nobel|Нобель; Nobel Prize — Нобелевская премия
florence|Флоренс (имя)
nightingale|соловей; Найтингейл (фамилия)
crimea|Крым
scutari|Скутари (район Стамбула)
istanbul|Стамбул
soap|мыло
diagram|диаграмма, схема
twelfth|двенадцатый
smallpox|оспа
painful|болезненный
survivor|выживший
edward|Эдвард (имя)
jenner|Дженнер (фамилия)
milkmaid|доярка
cowpox|коровья оспа
somehow|каким-то образом
fourteenth|четырнадцатый
sarah|Сара (имя)
nelmes|Нелмс (фамилия)
phipps|Фиппс (фамилия)
eight-year-old|восьмилетний
unwell|нездоровый; feel unwell — плохо себя чувствовать
vaccination|вакцинация, прививка
vacca|вакка (лат. «корова»)
campaign|кампания
organization|организация
eradicate|искоренить, уничтожить полностью
wipe|вытирать; wipe out — уничтожить
eighth|восьмой
german|немецкий; немец
physicist|физик
wilhelm|Вильгельм (имя)
roentgen|Рентген (фамилия)
wurzburg|Вюрцбург
ray|луч; X-ray — рентгеновский луч, рентген
mathematician|математик
bertha|Берта (имя)
photograph|фотография, снимок
finger|палец (руки)
exclaim|воскликнуть
sensation|сенсация; ощущение
bullet|пуля
patent|патентовать; патент
dose|доза
vienna|Вена
maternity|материнство; maternity ward — родильное отделение
pregnant|беременная
childbed|роды; childbed fever — родильная горячка
midwife|акушерка
hungarian|венгерский
ignaz|Игнац (имя)
semmelweis|Земмельвейс (фамилия)
determined|полный решимости
overcrowding|переполненность, теснота
accidentally|случайно
scalpel|скальпель
post-mortem|вскрытие; посмертный
examination|осмотр, обследование; экзамен
dissect|вскрывать, анатомировать
corpse|труп
labour|роды; труд; in labour — в родах
chlorinated|хлорированный; chlorinated lime — хлорная известь
lime|известь; лайм
mock|высмеивать
offend|обижать, оскорблять
germ|микроб; germ theory — микробная теория
frustration|досада, отчаяние
mental|психический; mental asylum — психиатрическая лечебница
forty-seven|сорок семь
infect|заражать; infected — заражённый
louis|Луи (имя)
pasteur|Пастер (фамилия)
joseph|Джозеф (имя)
saviour|спаситель
thirteenth|тринадцатый
twenty-five-year-old|двадцатипятилетний
twenty-five|двадцать пять
railway|железная дорога
foreman|бригадир, мастер
phineas|Финеас (имя)
gage|Гейдж (фамилия)
blast|взрывать
vermont|Вермонт (штат США)
gunpowder|порох
powder|порошок; порох
rod|стержень, прут
ignite|воспламенить, поджечь
explosion|взрыв
kilogram|килограмм
cheekbone|скула
skull|череп
cart|телега, повозка
harlow|Харлоу (фамилия)
hard-working|трудолюбивый
impatient|нетерпеливый
unable|неспособный; be unable to — не мочь
personality|личность, характер
self-control|самоконтроль, самообладание
hopeful|обнадёживающий; полный надежды
stagecoach|дилижанс
chile|Чили
concentration|сосредоточенность, концентрация
adapt|приспособиться, адаптироваться
harvard|Гарвард
henrietta|Генриетта (имя)
lacks|Лакс (фамилия: Henrietta Lacks); lack — не хватать
thirty-year-old|тридцатилетний
baltimore|Балтимор
hopkins|Хопкинс (Johns Hopkins — больница в Балтиморе)
knot|узел, узелок
womb|матка
diagnose|ставить диагноз
aggressive|агрессивный
cervical|шейный; cervical cancer — рак шейки матки
cancer|рак (болезнь)
george|Джордж (имя)
gey|Гай (фамилия)
standard|обычный, стандартный; стандарт
twenty-four|двадцать четыре
apparently|по-видимому, судя по всему
hela|HeLa (линия клеток)
immortal|бессмертный
overstate|преувеличивать; impossible to overstate — трудно переоценить
jonas|Джонас (имя)
salk|Солк (фамилия)
polio|полиомиелит
hiv|ВИЧ
radiation|радиация, излучение
papillomavirus|вирус папилломы
publication|публикация
considerable|значительный, немалый
rebecca|Ребекка (имя)
skloot|Склут (фамилия)
bestseller|бестселлер
privacy|частная жизнь, конфиденциальность
racial|расовый
injustice|несправедливость
institute|институт
genetic|генетический
lawsuit|судебный иск
biotechnology|биотехнология
encompass|охватывать, включать
countless|бесчисленный
`;

export const FORMS = {
  midwives: 'midwife'
};
