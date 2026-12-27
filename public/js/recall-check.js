// Проверка слова, которое ученик вспомнил и написал сам (повторение по расписанию), — без DOM, для тестов.
// Оценку для графика повторений ставит ответ, а не ученик.
import { L, lower, fold, same } from './lang.js';
import { distance } from './drill-check.js';
import { meanings, sameMeaning } from './look-alike.js';

const TYPO_FROM = 5; // в коротких словах одна другая буква — чаще всего другое слово

// Регистр, знаки препинания, дефисы и лишние пробелы не важны
const clean = s => lower(String(s ?? '').normalize('NFC')).replace(/[’‘`]/g, "'")
  .replace(/[^\p{L}\p{M}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();

// Артикль или частица to перед словом — не ошибка: «das Haus» = «haus», «to go» = «go»
const LEAD = {
  en: /^(to|the|an?) /, de: /^(der|die|das|eine?) /, el: /^(ο|η|το|οι|τα|ένας|μία|μια|ένα) /
};

// Дефис писать не обязательно: «grown up» и «grownup» = «grown-up»
const HYPHEN = /\p{Pd}/u;
const unhyphen = (target, s) => HYPHEN.test(target) ? s.replace(/[\p{Pd}\s]+/gu, '') : s;

/** Написание: exact — верно, close — верно без диакритики, пустая строка — не совпало. */
export function spelling(typed, target) {
  const a = unhyphen(target, typed), b = unhyphen(target, target);
  return same(a, b) ? 'exact' : fold(a) === fold(b) ? 'close' : '';
}

/** Есть ли другое слово, которому подходит весь перевод (взрослый — adult и grown-up): тогда нужна подсказка, какое ждём. */
export function hasTwin(word, own = []) {
  const wanted = meanings(word.t);
  if (!wanted.length) return false;
  const twin = (w, t) => {
    const has = meanings(t);
    return wanted.every(m => has.includes(m)) && !spelling(lower(w), lower(word.w));
  };
  for (const [w, t] of L().DICT) if (twin(w, t)) return true;
  return own.some(entry => twin(entry.w, entry.t));
}

const oneSlip = (a, b) => {
  if (distance(a, b) <= 1) return true;
  const x = [...a], y = [...b];
  const at = x.findIndex((ch, i) => ch !== y[i]);
  if (x.length !== y.length) return false;
  [x[at], x[at + 1]] = [x[at + 1], x[at]]; // соседние буквы переставлены местами
  return x.join('') === y.join('');
};

/**
 * exact — верно; close — верно без диакритики; typo — одна опечатка;
 * synonym — другое слово с тем же переводом; wrong — неверно.
 * form — форма слова в предложении с пропуском (подходит и она, и словарная), own — слова из словаря ученика.
 */
export function checkRecall(typed, word, { form = '', own = [] } = {}) {
  const lang = L(), targets = [word.w, form].filter(Boolean);
  const said = clean(typed), bare = said.replace(LEAD[lang.id] || /^$/, '');
  const tries = bare && bare !== said ? [said, bare] : [said];
  const hit = test => tries.some(v => targets.some(target => test(unhyphen(target, v), unhyphen(target, clean(target)))));
  if (hit(same)) return 'exact';
  if (hit((v, target) => fold(v) === fold(target))) return 'close';
  const folded = new Set(tries.map(fold));
  const written = [...own.map(w => [w.w, w.t]), ...lang.DICT].filter(([w]) => folded.has(fold(clean(w))));
  if (written.some(([, t]) => sameMeaning(word.t, t))) return 'synonym';
  if (!written.length && hit((v, target) => [...fold(target)].length >= TYPO_FROM && oneSlip(fold(v), fold(target)))) return 'typo';
  return 'wrong';
}

// Оценка SM-2: 0 — «Не помню», 1 — «Трудно» (с подсказкой или опечаткой), 2 — «Помню»
export const recallGrade = (result, hinted = false) => result === 'wrong' ? 0 : hinted || result === 'typo' ? 1 : 2;
