// Английский: значения слов в IT-контексте. Общий словарь даёт первое (бытовое) значение — stream «ручей»,
// button «пуговица», release «освобождение», — а в текстах о программировании и работе в IT нужно другое:
// stream «поток», button «кнопка», release «релиз». Эти переводы перекрывают общий словарь и онлайн-перевод
// в текстах темы «IT и команда» и в любом тексте (в том числе своём), где много IT-слов (см. text-terms.js).
export const IT_TERMS = `
stream|поток (данных); трансляция
streaming|потоковая передача, стриминг
upstream|upstream (исходный репозиторий); вверх по потоку
downstream|downstream (зависимый сервис); вниз по потоку
thread|поток (выполнения); ветка обсуждения
branch|ветка (в git)
commit|коммит; зафиксировать изменения
merge|слить, объединить (код)
pull|pull request — запрос на слияние кода; подтянуть (изменения)
push|запушить, отправить (изменения в репозиторий)
deploy|развернуть, выкатить (на сервер)
build|сборка; собрать (программу)
release|релиз, выпуск версии; выпустить
feature|функция, фича
button|кнопка
press|нажимать
click|щелчок, клик; щёлкать
crash|падать, вылетать (о программе); сбой
column|колонка, столбец
line|строка (кода)
cycle|цикл
loop|цикл
lead|ведущий; team lead — тимлид
review|ревью, проверка (кода)
chat|чат; переписываться в чате
order|заказ
board|доска (задач)
patch|патч, исправление
log|лог, журнал событий
issue|задача, проблема (в трекере)
ticket|тикет, задача (в трекере)
string|строка (тип данных)
array|массив
table|таблица
field|поле (формы, таблицы)
record|запись (в базе данных)
query|запрос (к базе данных)
cache|кэш
token|токен
key|ключ; клавиша
mouse|мышь (компьютерная)
window|окно (программы)
driver|драйвер; водитель
memory|память
storage|хранилище
cloud|облако (облачный сервис)
host|хост; размещать (сайт)
library|библиотека (кода)
framework|фреймворк
environment|окружение, среда
port|порт
handle|обрабатывать
exception|исключение (ошибка в программе)
runtime|среда выполнения
backup|резервная копия
upload|загружать (на сервер)
download|скачивать
update|обновление; обновлять
service|сервис, служба
client|клиент; заказчик
main|основной; main — главная ветка
default|по умолчанию
input|ввод, входные данные
output|вывод, выходные данные
pipeline|конвейер (сборки, данных)
queue|очередь (сообщений, задач)
instance|экземпляр
object|объект
class|класс
value|значение
argument|аргумент (функции)
return|возвращать (значение)
bucket|бакет (хранилище файлов)
container|контейнер
shell|оболочка, командная строка
terminal|терминал
console|консоль
script|скрипт
tool|инструмент
plugin|плагин
fork|форк; сделать форк
tag|тег, метка
flag|флаг
`;

export const IT_TERMS_MAP = Object.fromEntries(IT_TERMS.trim().split('\n').map(l => l.split('|')));

// Слова-приметы IT-текста: если в тексте хотя бы IT_MIN разных таких слов, действует IT-словарь
export const IT_MARKERS = new Set(('code developer developers programmer programmers programming software server servers app apps bug bugs api database ' +
  'deploy deployed deployment commit commits repository repo git github backend frontend devops algorithm compiler debug debugging ' +
  'kafka kubernetes docker javascript python java sql frontend microservice microservices standup sprint backlog pull merge release ' +
  'tester testing startup login laptop').split(' '));
export const IT_MIN = 3;
