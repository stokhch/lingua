// Служебные ответы сервисов машинного перевода, которые нельзя показывать (и сохранять) как перевод.
// Например, MyMemory при исчерпанном дневном лимите отдаёт вместо перевода
// «MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY…».
// Модуль общий для сервера и браузера.
const NOTICE = /MYMEMORY WARNING|USED ALL AVAILABLE FREE TRANSLATIONS|USAGELIMITS|mymemory\.translated\.net|QUERY LENGTH LIMIT EXCEEDED|INVALID LANGUAGE PAIR|PLEASE SELECT TWO DISTINCT LANGUAGES|NO QUERY SPECIFIED|INVALID EMAIL PROVIDED/i;

export function isMtNotice(text) {
  return typeof text === 'string' && NOTICE.test(text);
}

// Убрать служебные «переводы» из словарей ученика (текущий язык и копии других языков).
// Перевод становится пустым: приложение подберёт его заново или попросит вписать. Возвращает число исправленных слов.
export function scrubNotices(state) {
  if (!state || typeof state !== 'object') return 0;
  let n = 0;
  const fix = words => {
    for (const w of Object.values(words || {})) if (w && isMtNotice(w.t)) { w.t = ''; n++; }
  };
  fix(state.words);
  for (const l of Object.values(state.byLang || {})) fix(l?.words);
  return n;
}
