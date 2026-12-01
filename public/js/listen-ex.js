import { store } from './store.js';
import { $, icon } from './ui.js';
import { speak } from './speech.js';

// Задание на аудирование (Hören): у упражнения есть audio — текст, который озвучивается по кнопке.
// Сам текст скрыт, его можно открыть после ответа или если не получается расслышать.
export const listenBtn = () => `<div class="row gap"><button class="btn ghost listen-btn" type="button">${icon('sound')} Прослушать</button><button class="link listen-show" type="button">показать текст</button></div><p class="text-note listen-text" hidden></p>`;
export function bindListen(box, ex) {
  if (!ex.audio) return;
  const rate = store.state.rate;
  $('.listen-btn', box).onclick = () => speak(ex.audio, rate);
  $('.listen-show', box).onclick = e => { const p = $('.listen-text', box); p.textContent = ex.audio; p.hidden = false; e.target.remove(); };
}
