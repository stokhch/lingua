// Игры на соседнем сайте того же автора о Карачаево-Черкесии: «Дорога на Минги-Тау» («три в ряд»)
// и «Собери карту республики». В обеих есть надписи на карачаево-балкарском, поэтому ссылки видны только
// в этом языке (страница «Тренировки»). Открываются в новой вкладке: до нажатия с того сайта ничего не загружается.
import { icon } from './ui.js';

export const KRC_GAME_URL = 'https://stokhch.github.io/kchr/game.html';
export const KRC_MAP_URL = 'https://stokhch.github.io/kchr/map-game.html';

// Двуглавый Эльбрус (Минги тау) и цветок на склоне
const ELBRUS = `<svg class="krc-game-art" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#9fd3ea"/><circle cx="50" cy="13" r="5" fill="#ffd35c"/>
  <path d="M0 48 20 18l9 11 9-14 26 33v2a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50z" fill="#5b87a6"/><path d="m20 18-9 13.5 6-2 4 4 4-5 4 .5zM38 15l-9 14 5 5 5-4 5 4 5-5z" fill="#fff"/>
  <path d="M0 50q32-12 64 0a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50z" fill="#4f9d5b"/>
  <g fill="#f26d9b"><circle cx="32" cy="49.5" r="3.2"/><circle cx="36" cy="52.5" r="3.2"/><circle cx="34.5" cy="57" r="3.2"/><circle cx="29.5" cy="57" r="3.2"/><circle cx="28" cy="52.5" r="3.2"/></g><circle cx="32" cy="53.7" r="2.5" fill="#ffd35c"/></svg>`;

// Карта республики из цветных районов, один ещё не на месте
const MAP = `<svg class="krc-game-art" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#cfe8f3"/>
  <g stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M10 22 25 15l5 14-7 11-13-4z" fill="#ffc866"/><path d="m30 29-7 11 8 13 13-6-2-15z" fill="#8fdc9b"/><path d="m10 36 13 4 8 13-15-3z" fill="#d3a2f2"/><path d="m35 12 17-3 5 14-13 6-9-5z" fill="#ff9d8c" transform="rotate(8 46 18)"/></g>
  <path d="M25 15 34 26l8 6 2 15 9-6 1-9" fill="none" stroke="#5b87a6" stroke-width="1.6" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M15 27q8 1 10 9t9 10" fill="none" stroke="#1487d4" stroke-width="2.2" stroke-linecap="round"/></svg>`;

const card = (url, art, title, text) =>
  `<a class="train-card krc-game" href="${url}" target="_blank" rel="noopener" title="Другой сайт — откроется в новой вкладке">${art}<b>Игра «${title}»</b><span>${text}</span><em>${icon('puzzle')}Играть&nbsp;↗</em></a>`;

/** Карточки-ссылки на игры; для остальных языков — пустая строка */
export const krcGameCards = lang => lang !== 'krc' ? '' : `<div class="krc-games">${
  card(KRC_GAME_URL, ELBRUS, 'Дорога на Минги-Тау', 'Три в ряд с цветами Кавказа: от Черкесска до вершины Эльбруса, с надписями по-карачаевски')}${
  card(KRC_MAP_URL, MAP, 'Собери карту республики', 'Поставьте на место районы, аулы, реки и горы Карачаево-Черкесии. Есть надписи по-карачаевски')}</div>`;
