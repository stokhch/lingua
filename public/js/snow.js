// Падающие снежинки поверх страниц: зимой (декабрь — февраль), по часам устройства.
// Рисуются кодом и двигаются одной CSS-анимацией — без картинок и запросов к серверу.
// На уроках, тренировках и в текстах снега нет, чтобы не отвлекал. Выключаются в профиле: store.state.noSnow = true.
import { STUDY_VIEWS } from './rest.js';

export const FLAKES = 28;
export const isWinter = (now = new Date()) => [11, 0, 1].includes(now.getMonth());
export const snowOn = (view, state, now = new Date()) => isWinter(now) && !state?.noSnow && !STUDY_VIEWS.has(view);

// Шестилучевая снежинка с веточками; мелкие — просто круглые хлопья
const ARMS = [0, 60, 120, 180, 240, 300].map(a => `<path d="M0 0V-10M-3 -9L0 -6L3 -9M-2.6 -5.6L0 -3L2.6 -5.6" transform="rotate(${a})"/>`).join('');
const STAR = `<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${ARMS}</svg>`;
const DOT = '<svg viewBox="-12 -12 24 24"><circle r="7" fill="currentColor"/></svg>';

export function snowHtml(count = FLAKES, rnd = Math.random) {
  return Array.from({ length: count }, (_, i) => {
    const star = i % 3 !== 0, size = star ? 12 + rnd() * 12 : 6 + rnd() * 5;
    const fall = 11 + rnd() * 11 - size / 6; // крупные падают чуть быстрее
    const vars = {
      left: `${((i * 0.618 % 1) * 100).toFixed(1)}%`, width: `${size.toFixed(1)}px`, '--fall': `${fall.toFixed(1)}s`,
      '--delay': `-${(rnd() * fall).toFixed(1)}s`, '--sway': `${(12 + rnd() * 26).toFixed(0)}px`, '--turn': `${(rnd() * 360 - 180).toFixed(0)}deg`
    };
    return `<i style="${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}">${star ? STAR : DOT}</i>`;
  }).join('');
}

/** Показать или убрать снег для открытой страницы. */
export function updateSnow(view, state) {
  const box = document.getElementById('snow'), on = snowOn(view, state);
  if (!on) { box?.remove(); return; }
  if (box) return; // снег уже идёт — при переходе между страницами не начинаем заново
  const el = document.createElement('div');
  el.id = 'snow';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = snowHtml();
  document.body.append(el);
}
