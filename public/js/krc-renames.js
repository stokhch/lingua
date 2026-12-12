// Карачаево-балкарские слова, написание которых поправил носитель языка (su).
// Ученик мог сохранить слово в свой словарь до правки — тогда в «Моих словах» осталось старое
// написание. fixKrcWords переименовывает такие слова (и их формы: ахшылыкъ → ашхылыкъ).
// Модуль общий для сервера и браузера.
export const KRC_RENAMES = {
  'ынна': 'ання', 'айыу': 'айю', 'алыкъа': 'алкъын', 'иссы': 'исси', 'бахча': 'бачха', 'ахшы': 'ашхы',
  'чебгенлик': 'чепкенлик', 'тёббе': 'тёппе', 'къубайдий': 'къубадий', 'илиниргъа': 'илинирге',
  'базыргъа': 'базаргъа', 'къызгъаныч': 'къызгъанч', 'къоншу': 'хоншу', 'хамыр': 'тылы'
};
// Короткие слова меняем только целиком, чтобы не задеть другие слова с тем же началом
const EXACT = { 'сёр': 'сер' };

function renameToken(t) {
  if (EXACT[t]) return EXACT[t];
  for (const [from, to] of Object.entries(KRC_RENAMES)) if (t.startsWith(from)) return to + t.slice(from.length);
  return t;
}
export const renameKrc = text => String(text).split(/(\s+|-)/).map(renameToken).join('');

// Переименовать слова в словаре ученика. Если слово с новым написанием уже есть, старое удаляется.
// Возвращает число исправленных слов.
export function fixKrcWords(words) {
  if (!words || typeof words !== 'object') return 0;
  let n = 0;
  for (const key of Object.keys(words)) {
    const nk = renameKrc(key);
    if (nk === key) continue;
    const entry = words[key];
    delete words[key];
    if (!words[nk]) words[nk] = { ...entry, w: nk };
    n++;
  }
  return n;
}

// Весь прогресс: карачаевский словарь лежит либо в корне (текущий язык), либо в byLang.krc
export function fixKrcState(state) {
  if (!state || typeof state !== 'object') return 0;
  let n = 0;
  if (state.lang === 'krc') n += fixKrcWords(state.words);
  n += fixKrcWords(state.byLang?.krc?.words);
  return n;
}
