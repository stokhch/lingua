// Ещё наборы англо-русского словаря Лингвы, уровни A2–B2 (составлены вручную для проекта).
// Здесь только слова, которых нет ни в одном другом наборе (это проверяет тест extra-sets.test.js).
// Формат тот же, что в dictionary.js: "слово|перевод" — по строке на слово. Ключ блока = набор.
export const EXTRA_RAW = {
greens: `cucumber|огурец
cabbage|капуста
cauliflower|цветная капуста
broccoli|брокколи
aubergine|баклажан
courgette|кабачок, цукини
pumpkin|тыква
radish|редис
beetroot|свёкла
spinach|шпинат
lettuce|салат-латук, листья салата
celery|сельдерей
dill|укроп
basil|базилик
mint|мята
beans|фасоль, бобы
peas|горох, горошек
corn|кукуруза
lentils|чечевица
strawberry|клубника; клубничный
raspberry|малина
blueberry|голубика, черника
blackberry|ежевика
cranberry|клюква
cherry|вишня, черешня
plum|слива
peach|персик
apricot|абрикос
pear|груша
grapes|виноград
watermelon|арбуз
melon|дыня
pineapple|ананас
pomegranate|гранат (фрукт)
fig|инжир
coconut|кокос
mango|манго
tangerine|мандарин
grapefruit|грейпфрут
walnut|грецкий орех
almond|миндаль
hazelnut|фундук, лесной орех
peanut|арахис
raisins|изюм
ginger|имбирь
avocado|авокадо`,

bodyparts: `forehead|лоб
eyebrow|бровь
eyelash|ресница
eyelid|веко
cheek|щека
chin|подбородок
jaw|челюсть
lip|губа
gum|десна; жвачка
tongue|язык (орган)
throat|горло
nostril|ноздря
freckle|веснушка
wrinkle|морщина
mole|родинка; крот
dimple|ямочка (на щеке)
neck|шея
chest|грудь, грудная клетка
belly|живот
waist|талия
hip|бедро, тазобедренный сустав
spine|позвоночник
rib|ребро
armpit|подмышка
elbow|локоть
wrist|запястье
palm|ладонь; пальма
fist|кулак
thumb|большой палец (руки)
index finger|указательный палец
ring finger|безымянный палец
little finger|мизинец
thigh|бедро (верхняя часть ноги)
knee|колено
calf|икра (ноги); телёнок
ankle|лодыжка, щиколотка
heel|пятка; каблук
toe|палец ноги
skull|череп
lung|лёгкое
stomach|желудок, живот
kidney|почка
vein|вена
joint|сустав`,

bathroom: `toothbrush|зубная щётка
toothpaste|зубная паста
dental floss|зубная нить
mouthwash|ополаскиватель для рта
soap|мыло
shampoo|шампунь
shower gel|гель для душа
bubble bath|пена для ванны; ванна с пеной
sponge|губка
towel|полотенце
bathrobe|банный халат
bath mat|коврик для ванной
shower curtain|штора для душа
washbasin|раковина, умывальник
toilet paper|туалетная бумага
tissue|бумажная салфетка; ткань (организма)
wet wipes|влажные салфетки
cotton wool|вата
cotton bud|ватная палочка
laundry basket|корзина для белья
bathroom scales|напольные весы
comb|расчёска, гребень
hairbrush|щётка для волос
hairdryer|фен
hairspray|лак для волос
hairpin|шпилька, заколка
hair tie|резинка для волос
hair dye|краска для волос
razor|бритва
shaving foam|пена для бритья
aftershave|лосьон после бритья
tweezers|пинцет
nail file|пилка для ногтей
nail scissors|маникюрные ножницы
nail polish|лак для ногтей
lipstick|помада
lip balm|бальзам для губ
mascara|тушь для ресниц
eyeshadow|тени для век
perfume|духи
deodorant|дезодорант
sunscreen|солнцезащитный крем
hand cream|крем для рук
face mask|маска для лица`,

professions: `carpenter|плотник, столяр
bricklayer|каменщик
welder|сварщик
architect|архитектор
engineer|инженер
baker|пекарь
chef|шеф-повар
bartender|бармен
fishmonger|торговец рыбой
greengrocer|продавец овощей и фруктов
shop assistant|продавец-консультант
florist|флорист
barber|мужской парикмахер, барбер
shoemaker|сапожник, обувщик
jeweller|ювелир
watchmaker|часовщик
librarian|библиотекарь
translator|переводчик (письменный)
interpreter|переводчик (устный)
psychologist|психолог
pharmacist|фармацевт, аптекарь
optician|оптик
paramedic|фельдшер скорой помощи
midwife|акушерка
vet|ветеринар
firefighter|пожарный
lifeguard|спасатель (на воде)
security guard|охранник
bodyguard|телохранитель
postman|почтальон
pilot|пилот, лётчик
flight attendant|бортпроводник, стюардесса
lorry driver|водитель грузовика
tour guide|экскурсовод
travel agent|турагент
estate agent|агент по недвижимости, риелтор
receptionist|администратор (на ресепшене)
accountant|бухгалтер
cleaner|уборщик, уборщица; очиститель; чище (от clean)
caretaker|смотритель, завхоз
babysitter|няня на несколько часов
photographer|фотограф
composer|композитор
sculptor|скульптор
magician|фокусник
clown|клоун
lumberjack|лесоруб
beekeeper|пчеловод`,

sounds: `scream|кричать, визжать; крик
yell|орать, кричать
mumble|бормотать, говорить невнятно
mutter|ворчать, бормотать себе под нос
murmur|шептать, говорить вполголоса; тихий гул
stutter|заикаться
sigh|вздыхать; вздох
groan|стонать, кряхтеть; стон
moan|стонать; ныть, жаловаться
sob|рыдать, всхлипывать
giggle|хихикать
chuckle|посмеиваться; смешок
gasp|ахнуть; ловить ртом воздух
sneeze|чихать
hiccup|икать; икота
snore|храпеть
yawn|зевать; зевок
sniff|нюхать; шмыгать носом
grunt|хрюкать; буркнуть
snort|фыркать
whistle|свистеть; свисток
hum|напевать без слов; гудеть
clap|хлопать в ладоши
shriek|пронзительно кричать; визг
howl|выть; вой
growl|рычать
roar|рёв, гул; рычать (о льве)
purr|мурлыкать
meow|мяукать; мяу
chirp|чирикать; стрекотать
croak|квакать; каркать
buzz|жужжать; жужжание
squeak|пищать, скрипеть; писк
creak|скрипеть; скрип
rustle|шелестеть; шелест
rattle|греметь, дребезжать; погремушка
rumble|грохотать; урчать
drip|капать
splash|всплеск; плескаться, брызгать
thud|глухой удар, стук
crunch|хруст; хрустеть
sizzle|шипеть (на сковороде)
beep|сигналить, пищать; короткий сигнал
echo|эхо; отдаваться эхом
silence|тишина, молчание`,

moves: `crawl|ползать, ползти
creep|красться
tiptoe|идти на цыпочках
limp|хромать; вялый
stagger|идти шатаясь
stumble|спотыкаться; наткнуться (stumble upon — случайно найти)
slip|поскользнуться
slide|скользить; горка
hop|прыгать на одной ноге, скакать
leap|прыгать, перепрыгивать; прыжок
jog|бегать трусцой
stroll|прогуливаться; прогулка
march|маршировать; марш; март (March)
climb|подниматься, взбираться, лазить
kneel|стоять на коленях, опускаться на колени
squat|приседать, сидеть на корточках
crouch|пригибаться, сидеть пригнувшись
stretch|тянуться, растягивать(ся)
lean|наклоняться; прислоняться
nod|кивать; кивок
shrug|пожимать плечами
wink|подмигивать; моргание (not sleep a wink — глаз не сомкнуть)
blink|моргать
stare|пристально смотреть, уставиться
glance|взгляд; бросить взгляд (at first glance — на первый взгляд)
frown|хмуриться
grab|хватать
squeeze|сжимать, выжимать
pinch|щипать; щепотка
poke|тыкать, толкать пальцем
pat|похлопать, погладить
scratch|царапать; чесать; царапина
tickle|щекотать
rub|тереть
slap|шлёпать; пощёчина
punch|ударить кулаком
toss|бросать, подбрасывать
drag|тащить, волочить
shiver|дрожать (от холода)
tremble|дрожать, трястись
sway|качаться, покачиваться
spin|кружиться, вращать(ся)
roll|катить(ся); сворачивать; булочка
lick|лизать, облизывать
chew|жевать
bite|кусать; укус
spit|плевать
dive|нырять
sip|пить маленькими глотками; глоточек`,

wildlife2: `raven|ворон
magpie|сорока
dove|голубь (символ мира)
stork|аист
crane|журавль; подъёмный кран
heron|цапля
seagull|чайка
pelican|пеликан
ostrich|страус
peacock|павлин
hawk|ястреб
falcon|сокол
woodpecker|дятел
cuckoo|кукушка
nightingale|соловей; Найтингейл (фамилия)
flamingo|фламинго
bat|летучая мышь; бита
salmon|лосось, сёмга
trout|форель
cod|треска
pike|щука
tuna|тунец
eel|угорь
seal|тюлень
walrus|морж
squid|кальмар
jellyfish|медуза
starfish|морская звезда
crab|краб
lobster|омар, лобстер
shrimp|креветка
oyster|устрица
seahorse|морской конёк
seaweed|водоросли
goldfish|золотая рыбка
beetle|жук
ladybird|божья коровка
dragonfly|стрекоза
grasshopper|кузнечик
moth|мотылёк; моль
caterpillar|гусеница
wasp|оса
bumblebee|шмель
cockroach|таракан
snail|улитка
toad|жаба
badger|барсук
otter|выдра
beaver|бобр
hare|заяц
lynx|рысь`,

plants: `oak|дуб
birch|берёза
pine|сосна
fir|пихта, ель
spruce|ель
maple|клён
willow|ива
poplar|тополь
ash|ясень; пепел
beech|бук
rowan|рябина
cedar|кедр
cactus|кактус
bamboo|бамбук
ivy|плющ
fern|папоротник
moss|мох
mushroom|гриб
nettle|крапива
clover|клевер
dandelion|одуванчик
daisy|маргаритка, ромашка
poppy|мак
snowdrop|подснежник
daffodil|нарцисс
tulip|тюльпан
lily|лилия
lily of the valley|ландыш
carnation|гвоздика (цветок)
sunflower|подсолнух
orchid|орхидея
forget-me-not|незабудка
root|корень
trunk|ствол; хобот; сундук
branch|ветка; филиал
twig|веточка, прутик
leaf|лист (растения)
bud|бутон, почка (растения)
petal|лепесток
thorn|шип, колючка
pollen|пыльца
acorn|жёлудь
pine cone|сосновая шишка
bouquet|букет
bush|куст
hedge|живая изгородь
lawn|газон, лужайка
blossom|цвести; цвет (на дереве)`,

camping: `tent|палатка
pitch a tent|ставить палатку
sleeping bag|спальный мешок
campsite|место для палаток, кемпинг
campfire|костёр
firewood|дрова
frying pan|сковорода
tin opener|консервный нож
penknife|перочинный нож
torch|фонарик; факел
rucksack|рюкзак
water bottle|бутылка для воды, фляга
first aid kit|аптечка
insect repellent|средство от насекомых
mosquito bite|комариный укус
compass|компас
path|тропинка, дорожка
trail|тропа, след
signpost|указатель (на дороге)
hike|поход; ходить в поход
hiking boots|походные ботинки
blister|волдырь, мозоль
mountaineer|альпинист
summit|вершина (горы); саммит
slope|склон
binoculars|бинокль
guidebook|путеводитель
hitchhike|путешествовать автостопом
picnic|пикник
barbecue|барбекю, шашлыки; мангал
hammock|гамак
fishing rod|удочка
hook|крючок
raft|плот
canoe|каноэ
paddle|весло; грести
life jacket|спасательный жилет
anchor|якорь
deck|палуба
captain|капитан
yacht|яхта
harbour|гавань
pier|пирс
lighthouse|маяк
seasick|страдающий морской болезнью
shipwreck|кораблекрушение
sandcastle|замок из песка
sunbathe|загорать
sunburn|солнечный ожог
knot|узел, узелок`,

space: `solar system|Солнечная система
mercury|Меркурий; ртуть
venus|Венера
mars|Марс
jupiter|Юпитер
saturn|Сатурн
uranus|Уран (планета)
neptune|Нептун
milky way|Млечный Путь
constellation|созвездие
north star|Полярная звезда
shooting star|падающая звезда
comet|комета
asteroid|астероид
meteorite|метеорит
crater|кратер
black hole|чёрная дыра
big bang|Большой взрыв
light year|световой год
orbit|орбита; вращаться по орбите
atmosphere|атмосфера
vacuum|вакуум; пылесосить
radiation|радиация, излучение
eclipse|затмение
full moon|полнолуние, полная луна
crescent|полумесяц; дугообразная улица
lunar|лунный
solar|солнечный (о Солнце, энергии)
northern lights|северное сияние
astronaut|астронавт, космонавт
crew|экипаж
spaceship|космический корабль
spacesuit|скафандр
space station|космическая станция
spacewalk|выход в открытый космос
launch|запуск; запускать
launch pad|стартовая площадка
countdown|обратный отсчёт
weightlessness|невесомость
moon landing|высадка на Луну
probe|зонд
rover|планетоход, марсоход
alien|инопланетянин; чуждый
observatory|обсерватория`,

architecture: `facade|фасад
column|колонна; колонка (в газете)
arch|арка, свод
dome|купол
spire|шпиль
vault|свод; хранилище, сейф
balcony|балкон
porch|крыльцо
veranda|веранда
attic|чердак
basement|подвал, цокольный этаж
cellar|погреб
staircase|лестница (в здании)
corridor|коридор
courtyard|внутренний двор
fireplace|камин
chimney|печная труба, дымоход
windowsill|подоконник
doorway|дверной проём
gate|ворота, калитка; выход на посадку
fence|забор
gutter|водосточный жёлоб
ground floor|первый этаж (в Британии)
mansion|особняк
fortress|крепость
monastery|монастырь
moat|ров (с водой)
dungeon|подземелье, темница
ruins|руины, развалины
landmark|достопримечательность, ориентир
warehouse|склад
barn|амбар, сарай
greenhouse|теплица
building site|стройплощадка
scaffolding|строительные леса
blueprint|чертёж; план, проект
planning permission|разрешение на строительство
reinforced concrete|железобетон
cement|цемент
marble|мрамор
granite|гранит
limestone|известняк
stained glass|витраж
mosaic|мозаика
insulation|изоляция, утепление
ventilation|вентиляция
renovate|ремонтировать, обновлять (здание)
demolish|сносить, разрушать
erect|возводить, воздвигать
spacious|просторный
cramped|тесный
derelict|заброшенный (о здании)
ornate|витиеватый, богато украшенный`,

psychology: `conscious|осознанный, в сознании
subconscious|подсознание; подсознательный
unconscious|без сознания; бессознательный
consciousness|сознание
mindset|образ мышления, установка
mindfulness|осознанность
self-esteem|самооценка
self-control|самоконтроль, самообладание
willpower|сила воли
empathy|эмпатия, сопереживание
introvert|интроверт
extrovert|экстраверт
temperament|темперамент
personality trait|черта характера
upbringing|воспитание
role model|пример для подражания
peer pressure|давление сверстников
body language|язык тела
comfort zone|зона комфорта
attention span|концентрация, объём внимания
gut feeling|интуиция, внутреннее чутьё
instinct|инстинкт
impulse|импульс, порыв
urge|сильное желание; настоятельно призывать
craving|непреодолимая тяга
addiction|зависимость, пристрастие
obsession|одержимость, навязчивая идея
procrastination|прокрастинация, откладывание дел
overthink|слишком много думать, накручивать себя
anxiety|тревога, тревожность
panic attack|паническая атака
phobia|фобия
claustrophobia|клаустрофобия
insomnia|бессонница
nightmare|кошмар
daydream|мечтать, витать в облаках; грёза
trauma|травма (психологическая)
therapy|терапия
denial|отрицание
guilt|вина, чувство вины
remorse|раскаяние, угрызения совести
grief|горе, скорбь
grudge|затаённая обида
resentment|негодование, обида
rage|ярость
nostalgia|ностальгия
euphoria|эйфория
apathy|апатия, безразличие
well-being|благополучие
wishful thinking|принятие желаемого за действительное
bottle up|держать в себе (чувства)
lash out|срываться, набрасываться (на кого-то)
set boundaries|устанавливать границы`,

senses: `crispy|хрустящий (о корочке)
crunchy|хрустящий, твёрдый на зуб
chewy|жёсткий, тягучий (трудно жевать)
juicy|сочный
ripe|спелый
stale|чёрствый, несвежий
rotten|гнилой, тухлый
mouldy|заплесневелый
greasy|жирный, сальный
creamy|сливочный, кремовый
bland|пресный, безвкусный
savoury|несладкий, пикантный, солёный
tangy|острый, с кислинкой
mouth-watering|аппетитный, от которого слюнки текут
refreshing|освежающий
fizzy|газированный
lukewarm|еле тёплый; прохладный (о приёме)
scorching|палящий, обжигающий
chilly|прохладный, зябкий
aftertaste|послевкусие
aroma|аромат
scent|запах, аромат
stench|вонь, зловоние
whiff|лёгкий запах, дуновение
fragrant|душистый, ароматный
smelly|вонючий
pungent|резкий, едкий (запах, вкус)
musty|затхлый
damp|сырой, влажный
moist|влажный, сочный (о торте, почве)
soggy|размокший, раскисший
slippery|скользкий
slimy|склизкий, слизистый
fluffy|пушистый, воздушный
furry|покрытый мехом, мохнатый
silky|шелковистый
coarse|грубый, жёсткий (на ощупь)
prickly|колючий
bumpy|ухабистый, неровный
jagged|зазубренный, с острыми краями
blunt|тупой (о ноже); прямой, резкий
brittle|хрупкий, ломкий
flexible|гибкий
glossy|глянцевый, блестящий
dim|тусклый
dazzling|ослепительный
blurry|размытый, нечёткий
faint|слабый, едва заметный; падать в обморок
deafening|оглушительный
shrill|пронзительный, визгливый
hoarse|хриплый, охрипший
muffled|приглушённый
numb|онемевший
itchy|зудящий, чешущийся
transparent|прозрачный`
};

export const EXTRA_INFO = {
  greens: { title: 'Овощи, фрукты и ягоды', icon: 'food', level: 'A2', desc: 'Огурец, капуста, клубника, арбуз, орехи и зелень' },
  bodyparts: { title: 'Части тела: подробно', icon: 'body', level: 'A2', desc: 'Лоб, подбородок, локоть, колено, пятка, лёгкие' },
  bathroom: { title: 'Ванная, гигиена и красота', icon: 'home', level: 'A2', desc: 'Зубная щётка, полотенце, помада, духи' },
  professions: { title: 'Профессии', icon: 'work', level: 'A2', desc: 'Пекарь, архитектор, переводчик, спасатель, повар' },
  sounds: { title: 'Звуки и голос', icon: 'emotions', level: 'B1', desc: 'Храпеть, зевать, скрип, эхо, хихикать, мяукать' },
  moves: { title: 'Движения и жесты', icon: 'verbs', level: 'B1', desc: 'Ползти, красться, кивать, подмигивать, пожимать плечами' },
  wildlife2: { title: 'Птицы, рыбы и мелкие звери', icon: 'nature', level: 'B1', desc: 'Аист, дятел, лосось, медуза, стрекоза, бобр' },
  plants: { title: 'Деревья и цветы', icon: 'nature', level: 'B1', desc: 'Берёза, дуб, ромашка, тюльпан, корень, шип, букет' },
  camping: { title: 'Поход, море и пляж', icon: 'travel', level: 'B1', desc: 'Палатка, костёр, компас, маяк, спасательный жилет' },
  space: { title: 'Космос', icon: 'nature', level: 'B1', desc: 'Орбита, созвездие, скафандр, невесомость, планеты' },
  architecture: { title: 'Архитектура и строительство', icon: 'home', level: 'B2', desc: 'Фасад, арка, леса, чертёж, мрамор, снести' },
  psychology: { title: 'Психология', icon: 'emotions', level: 'B2', desc: 'Подсознание, эмпатия, самооценка, прокрастинация, обида' },
  senses: { title: 'Вкус, запах и на ощупь', icon: 'adjectives', level: 'B2', desc: 'Хрустящий, затхлый, скользкий, сочный, приглушённый' }
};
