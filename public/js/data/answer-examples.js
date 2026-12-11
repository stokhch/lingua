// Короткие примеры и их переводы для слов, которым не хватало контекста в материалах курса.
const EXAMPLES = {
  en: `get lost|It's easy to get lost in this part of town.|В этой части города легко заблудиться.
throw away|Please don't throw away the receipt.|Пожалуйста, не выбрасывай чек.
collaborate|We collaborate with a team in London.|Мы сотрудничаем с командой из Лондона.
wake up|I wake up at seven on weekdays.|По будням я просыпаюсь в семь.
win|I hope our team will win the match.|Надеюсь, наша команда выиграет матч.
aunt|My aunt lives near the sea.|Моя тётя живёт у моря.
neighbour|Our neighbour waters the plants when we're away.|Наш сосед поливает растения, когда нас нет дома.
butter|She put some butter on her toast.|Она намазала тост маслом.
banana|I usually eat a banana for breakfast.|На завтрак я обычно ем банан.
fork|Could I have a fork, please?|Можно мне вилку, пожалуйста?
knife|Cut the bread with a sharp knife.|Нарежь хлеб острым ножом.
passport|I showed my passport at the airport.|Я показал паспорт в аэропорту.
suitcase|My suitcase is too heavy to carry.|Мой чемодан слишком тяжёлый, чтобы его нести.
abroad|She's going to study abroad next year.|В следующем году она будет учиться за границей.
direction|We walked in the wrong direction.|Мы пошли не в ту сторону.
left|Turn left at the traffic lights.|Поверни налево у светофора.
sightseeing|We went sightseeing after breakfast.|После завтрака мы пошли осматривать достопримечательности.
boss|I asked my boss for a day off.|Я попросил начальника дать мне выходной.
interview|I have a job interview on Monday.|В понедельник у меня собеседование.
market share|The company gained market share last year.|В прошлом году компания увеличила свою долю рынка.
hybrid|Our team works on a hybrid schedule.|Наша команда работает по гибридному графику.
independently|You can do this exercise independently.|Это упражнение можно сделать самостоятельно.
bathroom|The bathroom is at the end of the hall.|Ванная находится в конце коридора.
shoe|There's a small stone in my shoe.|У меня в ботинке маленький камешек.
tooth|I broke a tooth and called the dentist.|Я сломал зуб и позвонил стоматологу.
bored|I get bored when I have nothing to do.|Мне скучно, когда нечего делать.
excited|The children are excited about the trip.|Дети с нетерпением ждут поездки.
surprised|I was surprised to see her at the station.|Я удивился, увидев её на вокзале.
joy|Seeing my family again filled me with joy.|Мне было так радостно снова увидеть семью.
hate|I hate getting up in the dark.|Ненавижу вставать в темноте.
shy|He was too shy to ask for help.|Он стеснялся попросить о помощи.
moon|We could see the moon through the clouds.|Сквозь облака была видна луна.
hot spring|We spent the evening at a hot spring.|Мы провели вечер у горячего источника.
seabed|The anchor sank to the seabed.|Якорь опустился на морское дно.
mining|Mining was once the main industry here.|Когда-то горнодобывающая промышленность была здесь главной отраслью.
fraction|Only a small fraction of the tickets are left.|Осталась лишь небольшая часть билетов.
interest|I've always had an interest in history.|Я всегда интересовался историей.
healthy|Going for a walk is a healthy habit.|Ходить на прогулки — полезная привычка.
interval|Check the temperature at regular intervals.|Проверяйте температуру через равные промежутки времени.
empty|The train was almost empty.|Поезд был почти пуст.
ugly|They want to replace the ugly old fence.|Они хотят заменить старый некрасивый забор.
weak|I felt weak after being ill.|После болезни я чувствовал слабость.`,
  tr: `merhaba|Merhaba, benim adım Elif.|Здравствуйте, меня зовут Элиф.
selam|Selam, seni gördüğüme sevindim.|Привет, я рад тебя видеть.
günaydın|Günaydın, kahvaltı hazır.|Доброе утро, завтрак готов.
iyi günler|İyi günler, size nasıl yardımcı olabilirim?|Добрый день, чем могу вам помочь?
iyi akşamlar|İyi akşamlar, bir masa ayırtmak istiyorum.|Добрый вечер, я хочу забронировать столик.
iyi geceler|İyi geceler, yarın görüşürüz.|Спокойной ночи, увидимся завтра.
nasılsın|Merhaba, bugün nasılsın?|Привет, как ты сегодня?
nasılsınız|Günaydın, bugün nasılsınız?|Доброе утро, как вы сегодня?
teşekkürler|Yardımın için teşekkürler.|Спасибо за помощь.
sağ ol|Bana haber verdiğin için sağ ol.|Спасибо, что предупредил.`,
  de: `guten abend|Guten Abend, schön, dass du da bist!|Добрый вечер, как хорошо, что ты пришёл!
auf wiedersehen|Auf Wiedersehen, wir sehen uns morgen wieder.|До свидания, увидимся завтра.
bis morgen|Bis morgen, ich freue mich auf unser Treffen.|До завтра, жду нашей встречи.
wie geht's|Hallo, wie geht's dir?|Привет, как дела?`,
  el: `καλησπέρα|Καλησπέρα, πώς είσαι;|Добрый вечер, как дела?
καλώς ήρθες|Καλώς ήρθες στο σπίτι μας!|Добро пожаловать к нам домой!
τι κάνετε|Καλημέρα σας, τι κάνετε;|Доброе утро, как вы поживаете?
πολύ καλά|Είμαι πολύ καλά, ευχαριστώ!|У меня всё очень хорошо, спасибо!`,
  ar: `مَرْحَبًا|مَرْحَبًا، كَيْفَ حَالُكَ؟|Привет, как дела?
أَهْلًا وَسَهْلًا|أَهْلًا وَسَهْلًا بِكُمْ فِي بَيْتِنَا.|Добро пожаловать к нам домой.
السَّلَامُ عَلَيْكُمْ|السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكُمْ؟|Мир вам, как у вас дела?
وَعَلَيْكُمُ السَّلَام|وَعَلَيْكُمُ السَّلَامُ، تَفَضَّلُوا بِالدُّخُولِ.|И вам мир, заходите, пожалуйста.
صَبَاح الخَيْر|صَبَاحُ الخَيْرِ، هَلْ تُرِيدُ فِنْجَانَ قَهْوَةٍ؟|Доброе утро, хочешь чашку кофе?
صَبَاح النُّور|صَبَاحُ النُّورِ، كَيْفَ حَالُكَ اليَوْمَ؟|Доброе утро, как ты сегодня?
مَسَاء الخَيْر|مَسَاءُ الخَيْرِ، تَفَضَّلُوا بِالجُلُوسِ.|Добрый вечер, присаживайтесь, пожалуйста.
مَسَاء النُّور|مَسَاءُ النُّورِ، كَيْفَ كَانَ يَوْمُكَ؟|Добрый вечер, как прошёл твой день?
تُصْبِحُ عَلَى خَيْر|تُصْبِحُ عَلَى خَيْرٍ، أَرَاكَ فِي الصَّبَاحِ.|Спокойной ночи, увидимся утром.
مَعَ السَّلَامَة|مَعَ السَّلَامَةِ، أَرَاكَ غَدًا.|До свидания, увидимся завтра.
إِلَى اللِّقَاء|إِلَى اللِّقَاءِ، سَأَتَّصِلُ بِكَ غَدًا.|До встречи, я позвоню тебе завтра.`
};

export const ANSWER_EXAMPLES = new Map(Object.entries(EXAMPLES).map(([lang, entries]) => [
  lang, new Map(entries.split('\n').map(line => {
    const [word, sentence, translation] = line.split('|');
    return [word, { sentence, translation }];
  }))
]));
