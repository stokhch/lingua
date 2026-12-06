// Библиотека английских материалов по полкам: тексты для чтения и новости, диалоги, разговорник, сказки,
// идиомы и пословицы, культура и история, стихи. Все тексты написаны специально для Лингвы (басни — пересказ).
// У каждой части свои слова (WORDS: «слово|перевод») и формы (FORMS: форма → начальная форма),
// чтобы перевод по клику находил каждое слово.
import * as p1 from './part1.js';
import * as p2 from './part2.js';
import * as p3 from './part3.js';
import * as p4 from './part4.js';
import * as p5 from './part5.js';
import * as p6 from './part6.js';
import * as p7 from './part7.js';
import * as p8 from './part8.js';
import * as p9 from './part9.js';
import * as pIt from './it-team.js';
const PARTS = [p1, p2, p3, p4, p5, p6, p7, p8, pIt, p9];
export const LIBRARY = PARTS.flatMap(p => p.TEXTS);
export const LIBRARY_FORMS = Object.assign({}, ...PARTS.map(p => p.FORMS || {}));
export const LIBRARY_WORDS = PARTS.flatMap(p => p.WORDS.trim().split('\n').filter(Boolean));
// Наборы слов из песен (часть 4): добавляются в конец списка наборов
export const SONG_SETS = p4.SONG_SETS;
