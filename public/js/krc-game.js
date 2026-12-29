// Игра «Дорога на Минги-Тау» — «три в ряд» на соседнем сайте того же автора о Карачаево-Черкесии.
// Надписи в ней по умолчанию на карачаево-балкарском, поэтому ссылка видна только в этом языке
// (страница «Тренировки»). Открывается в новой вкладке: до нажатия с того сайта ничего не загружается.
import { icon } from './ui.js';

export const KRC_GAME_URL = 'https://stokhch.github.io/kchr/game.html';

// Двуглавый Эльбрус (Минги тау) и цветок на склоне
const ELBRUS = `<svg class="krc-game-art" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#9fd3ea"/><circle cx="50" cy="13" r="5" fill="#ffd35c"/>
  <path d="M0 48 20 18l9 11 9-14 26 33v2a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50z" fill="#5b87a6"/><path d="m20 18-9 13.5 6-2 4 4 4-5 4 .5zM38 15l-9 14 5 5 5-4 5 4 5-5z" fill="#fff"/>
  <path d="M0 50q32-12 64 0a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50z" fill="#4f9d5b"/>
  <g fill="#f26d9b"><circle cx="32" cy="49.5" r="3.2"/><circle cx="36" cy="52.5" r="3.2"/><circle cx="34.5" cy="57" r="3.2"/><circle cx="29.5" cy="57" r="3.2"/><circle cx="28" cy="52.5" r="3.2"/></g><circle cx="32" cy="53.7" r="2.5" fill="#ffd35c"/></svg>`;

/** Карточка-ссылка на игру; для остальных языков — пустая строка */
export const krcGameCard = lang => lang !== 'krc' ? '' :
  `<a class="train-card krc-game" href="${KRC_GAME_URL}" target="_blank" rel="noopener" title="Другой сайт — откроется в новой вкладке">${ELBRUS}<b>Игра «Дорога на Минги-Тау»</b><span>Три в ряд с цветами Кавказа: от Черкесска до вершины Эльбруса, с надписями по-карачаевски</span><em>${icon('puzzle')}Играть&nbsp;↗</em></a>`;
