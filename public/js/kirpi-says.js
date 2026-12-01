// Подбадривающие фразы ёжика Кирпи (озвучиваются в sfx.js → speech.js).
// Что говорит Кирпи: фразы вперемешку, без повтора подряд
export const KIRPI_SAYS = {
  perfect: ['Молодец!', 'Отлично!', 'Супер!', 'Так держать!', 'Ты умница!', 'Огонь!', 'Красава!', 'Топчик!', 'Вау!', 'Ты супергерой!', 'Вот это уровень!', 'Мощно!', 'Легенда!', 'Кайф!', 'Имба!', 'Так держать, чемпион!'],
  streak: ['Здорово!', 'Ещё чуть-чуть!', 'Ты в ударе!', 'Огонь!', 'Мощно!', 'Вау!', 'Топчик!', 'Имба!'],
  oops: ['Ничего, попробуй ещё!', 'Почти получилось!'],
  done: ['Хорошая работа!', 'С каждым разом лучше!']
};
let lastSaid = '';
export function pickSay(kind, rnd = Math.random) {
  const list = KIRPI_SAYS[kind] || KIRPI_SAYS.perfect;
  const pool = list.length > 1 ? list.filter(x => x !== lastSaid) : list;
  return (lastSaid = pool[Math.floor(rnd() * pool.length)]);
}
