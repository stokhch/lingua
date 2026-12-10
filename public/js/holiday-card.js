// Праздничная открытка на главной: ближайший праздник народа изучаемого языка (календарь — js/holidays.js).
// Поздравление на изучаемом языке с переводом, пара слов о традиции, анимация (снег, конфетти, лепестки, звёзды…),
// кнопка «Послушать» читает поздравление голосом, «Музыка» играет праздничную мелодию (js/holiday-music.js),
// «Поздравить» запускает салют. Открытку можно скрыть
// крестиком — до следующего праздника.
import { esc, toast } from './ui.js';
import { store } from './store.js';
import { L } from './lang.js';
import { canSpeak, speak } from './speech.js';
import { fanfare } from './sfx.js';
import { upcoming, whenText, dateText } from './holidays.js';
import { tuneFor, playTune, stopTune } from './holiday-music.js';

const HIDE_KEY = 'lingva-holiday-hidden';
const keyOf = (lang, n) => `${lang}:${n.h.id}:${n.start.getFullYear()}-${n.start.getMonth() + 1}-${n.start.getDate()}`;
const hidden = () => { try { return localStorage.getItem(HIDE_KEY) || ''; } catch { return ''; } };

// Частицы анимации: сколько и какие
const PARTS = { snow: ['❄', '❅', '•'], confetti: ['■', '●', '▲'], petals: ['🌸', '❀', '🌼'], stars: ['✦', '✧', '★'],
  leaves: ['🍂', '🍁', '☘'], lanterns: ['✦', '🏮', '✧'], hearts: ['❤', '♥', '💗'] };
const COLORS = ['#ffd24a', '#ff6b6b', '#6be3ff', '#9dff7a', '#ff9bf2', '#ffffff'];

// Псевдослучайные, но одинаковые при каждой отрисовке: открытка не «прыгает» при возврате на главную
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function particles(fx, n = 16) {
  const r = rnd(7), set = PARTS[fx] || PARTS.confetti;
  return Array.from({ length: n }, (_, i) => {
    const ch = set[i % set.length];
    const style = `left:${(r() * 100).toFixed(1)}%;--d:${(6 + r() * 7).toFixed(1)}s;--dl:${(-r() * 12).toFixed(1)}s;--s:${(0.7 + r() * 0.8).toFixed(2)};--dx:${(r() * 60 - 30).toFixed(0)}px;--c:${COLORS[i % COLORS.length]}`;
    return `<i style="${style}">${ch}</i>`;
  }).join('');
}

// «6 декабря», «25–26 декабря», «30 марта – 1 апреля»
const rangeText = n => n.h.days > 1 ? (n.start.getMonth() === n.end.getMonth() ? `${n.start.getDate()}–${dateText(n.end)}` : `${dateText(n.start)} – ${dateText(n.end)}`) : dateText(n.start);

// Слова поздравления по одному «выплывают» друг за другом
const wave = text => text.split(/(\s+)/).map((w, i) => /^\s+$/.test(w) ? w : `<span style="--i:${i / 2}">${esc(w)}</span>`).join('');

function holidayMarkup(lang, n, preview, switchButton) {
  const h = n.h, dir = lang.dir ? ` dir="${lang.dir}"` : '';
  const tts = lang.tts?.split('-')[0] || lang.id, tune = tuneFor(h.id);
  const closeTitle = preview ? 'Вернуться к ближайшему празднику' : 'Скрыть открытку до следующего праздника';
  return `<section class="band holiday-band" id="holiday-card" data-holiday="${esc(h.id)}">
    <div class="holiday fx-${h.fx}${h.light ? ' light' : ''}${n.today ? ' is-today' : ''}" style="--h1:${h.bg[0]};--h2:${h.bg[1]}">
      <div class="hc-fx" aria-hidden="true">${particles(h.fx)}</div>
      <div class="hc-deco" aria-hidden="true">${h.deco.map((e, i) => `<span class="d${i}">${e}</span>`).join('')}</div>
      <button class="hc-close" type="button" aria-label="${closeTitle}" title="${closeTitle}">×</button>
      <div class="hc-body">
        <p class="hc-when"><b>${n.today ? '🎉 ' : ''}${esc(whenText(n))}</b> · ${rangeText(n)}</p>
        <h2 class="hc-name" lang="${tts}"${dir} tabindex="-1">${esc(h.name)}</h2>
        <p class="hc-ru">${esc(h.ru)}${h.tr ? ` · <i>${esc(h.tr)}</i>` : ''}</p>
        ${switchButton ? `<div class="hc-calendar">${switchButton}</div>` : ''}
        <p class="hc-greet" lang="${tts}"${dir}>${wave(h.greet)}</p>
        ${h.greetTr ? `<p class="hc-tr">${esc(h.greetTr)}</p>` : ''}
        <p class="hc-greet-ru">${esc(h.greetRu)}</p>
        <p class="hc-note">${esc(h.note)}</p>
        <div class="row gap hc-actions">
          ${canSpeak() ? '<button class="btn hc-say" type="button">🔊 Послушать</button>' : ''}
          ${tune ? '<button class="btn hc-music" type="button" aria-pressed="false">🎵 Музыка</button>' : ''}
          <button class="btn hc-cheer" type="button">🎉 Поздравить</button>
        </div>
        ${tune ? `<p class="hc-tune" hidden>♪ «${esc(tune.title)}» — ${esc(tune.by)} <span>(${esc(tune.license)})</span></p>` : ''}
      </div>
      <div class="hc-burst" aria-hidden="true"></div>
    </div>
  </section>`;
}

// Салют из частиц от кнопки
function burst(card, from) {
  const box = card.querySelector('.hc-burst');
  if (!box || matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const cr = card.getBoundingClientRect(), br = from.getBoundingClientRect();
  const x = br.left + br.width / 2 - cr.left, y = br.top + br.height / 2 - cr.top;
  const set = [...(PARTS[card.className.match(/fx-(\w+)/)?.[1]] || PARTS.confetti), '✦', '●'];
  box.innerHTML = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2 + Math.random() * 0.3, d = 70 + Math.random() * 110;
    return `<i style="left:${x}px;top:${y}px;--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 40).toFixed(0)}px;--c:${COLORS[i % COLORS.length]};--r:${(Math.random() * 720 - 360).toFixed(0)}deg">${set[i % set.length]}</i>`;
  }).join('');
  card.classList.remove('popped'); void card.offsetWidth; card.classList.add('popped');
}

function bindCard(sec, onClose) {
  const card = sec.querySelector('.holiday');
  const music = sec.querySelector('.hc-music'), caption = sec.querySelector('.hc-tune');
  const setPlaying = on => {
    if (!music) return;
    card.classList.toggle('playing', on);
    music.setAttribute('aria-pressed', String(on));
    music.textContent = on ? '⏹ Стоп' : '🎵 Музыка';
    caption.hidden = !on;
  };
  const stop = () => { stopTune(); setPlaying(false); };
  if (music) {
    music.onclick = () => {
      if (music.getAttribute('aria-pressed') === 'true') return stop();
      if (store.state?.mute) return toast('Звук выключен — включите его кнопкой с динамиком вверху');
      const playing = !!playTune(tuneFor(sec.dataset.holiday), () => setPlaying(false));
      setPlaying(playing);
      if (playing) addEventListener('hashchange', stopTune, { once: true });
    };
  }
  sec.querySelector('.hc-close').onclick = onClose;
  const say = sec.querySelector('.hc-say');
  if (say) say.onclick = () => stop() || speak(sec.querySelector('.hc-greet').textContent, 0.85);
  sec.querySelector('.hc-cheer').onclick = e => { burst(card, e.currentTarget); fanfare('chime'); };
}

export function renderHolidayCard(host, now = new Date()) {
  const lang = L();
  const [nearest, following] = upcoming(lang.id, now);
  if (!nearest) { stopTune(); return; }
  const key = keyOf(lang.id, nearest);
  let collapsed = hidden() === key;

  function draw(preview, moveFocus = false) {
    stopTune();
    const switchButton = following ? `<button class="btn small hc-switch" type="button">${preview
      ? 'К ближайшей открытке'
      : `Следом ${esc(following.h.ru)} · ${dateText(following.start)} →`}</button>` : '';
    if (collapsed && !preview) {
      host.innerHTML = `<section class="band holiday-collapsed">
        <div><b>${esc(nearest.h.ru)}</b> <span class="muted">· ${rangeText(nearest)}</span></div>
        <div class="row gap">
          <button class="btn small ghost hc-restore" type="button">Показать открытку</button>
          ${switchButton}
        </div>
      </section>`;
      const restore = host.querySelector('.hc-restore');
      restore.onclick = () => {
        collapsed = false;
        try { localStorage.removeItem(HIDE_KEY); } catch {}
        draw(false, true);
      };
      if (moveFocus) restore.focus();
    } else {
      host.innerHTML = holidayMarkup(lang, preview ? following : nearest, preview, switchButton);
      bindCard(host.querySelector('#holiday-card'), () => {
        if (!preview) {
          collapsed = true;
          try { localStorage.setItem(HIDE_KEY, key); } catch {}
        }
        draw(false, true);
      });
      if (moveFocus) host.querySelector('.hc-name').focus();
    }
    const switcher = host.querySelector('.hc-switch');
    if (switcher) switcher.onclick = () => draw(!preview, true);
  }

  draw(false);
}
