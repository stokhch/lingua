// Библиотека немецких материалов по полкам: тексты для чтения, диалоги, разговорник, сказки и рассказы,
// пословицы, идиомы и крылатые слова, культура и история — от A0 до C1. Все тексты написаны специально
// для Лингвы (сказки братьев Гримм — пересказ). У каждой части свои слова (WORDS: «слово|перевод|формы»,
// как в dictionary.js) и формы (FORMS: форма → словарная форма), чтобы перевод по клику находил каждое слово.
import * as p1 from './part1.js';
import * as p2 from './part2.js';
import * as p3 from './part3.js';
import * as p4 from './part4.js';
import * as p5 from './part5.js';
import * as p6 from './part6.js';
import * as p7 from './part7.js';
import * as p8 from './part8.js';
const PARTS = [p1, p2, p3, p4, p5, p6, p7, p8];
export const LIBRARY = PARTS.flatMap(p => p.TEXTS);
export const LIBRARY_FORMS = Object.assign({}, ...PARTS.map(p => p.FORMS || {}));
export const LIBRARY_WORDS = PARTS.flatMap(p => (p.WORDS || '').trim().split('\n').filter(Boolean));
