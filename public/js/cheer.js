// Возгласы Кирпи для страницы — на изучаемом языке, мелко под ними перевод (фразы — в kirpi-says.js)
import { L } from './lang.js';
import { pickCheer, cheerHtml } from './kirpi-says.js';
export const cheer = kind => cheerHtml(pickCheer(kind, L().id), L().id);
