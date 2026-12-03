// Звуки успеха: короткие фанфары, синтезированные в Web Audio (без файлов и чужих сэмплов).
// done — задание выполнено, big — дневная цель или новый уровень, chime — маленький шаг,
// catch — слово поймано в водопаде (короткое и весёлое, чтобы не мешать озвучке).
// Выключаются в профиле: store.state.mute = true.
import { store } from './store.js';
import { praise } from './speech.js';
import { pickSay } from './kirpi-says.js';
import { L } from './lang.js';
export { KIRPI_SAYS, pickSay } from './kirpi-says.js';

const RANK = { coin: 1, chime: 1, catch: 1, done: 2, step: 2, chest: 3, big: 3, bravo: 3.5, gold: 4 };
let ctx = null, pending = null, timer = null;

export const soundOn = () => !store.state?.mute;

function audio() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch { ctx = null; }
  return ctx;
}

// Браузеры разрешают звук только после жеста: будим контекст при первом касании/нажатии,
// чтобы фанфары играли и когда задание завершается по таймеру (спринт, водопад).
export function initSfx() {
  if (typeof document === 'undefined') return;
  const wake = () => {
    if (!soundOn()) return;
    const a = audio();
    if (a?.state === 'suspended') a.resume().catch(() => {});
  };
  for (const ev of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(ev, wake, { passive: true, capture: true });
}

// Несколько событий подряд (слово в кроссворде + кроссворд разгадан + новый уровень)
// сливаются в одни фанфары — играет самая торжественная.
export function fanfare(kind = 'done') {
  if (!RANK[kind] || !soundOn() || typeof document === 'undefined') return;
  if (!pending || RANK[kind] > RANK[pending]) pending = kind;
  clearTimeout(timer);
  timer = setTimeout(() => { const k = pending; pending = null; play(k); }, 80);
}

// Короткие звуки по ходу игры (спринт): верно, неверно, тик последних секунд, рост множителя.
// Играют сразу, без склейки с фанфарами, и очень тихо, чтобы не утомлять за 60 секунд.
export function blip(kind, a) {
  if (!a && (!soundOn() || typeof document === 'undefined')) return;
  a ||= audio(); if (!a) return;
  if (a.state === 'suspended') a.resume?.().catch(() => {});
  const out = a.createGain(); out.gain.value = 1; out.connect(a.destination);
  if (kind === 'right') { bell(a, out, 84, 0, 0.12, 0.13); bell(a, out, 88, 0.05, 0.2, 0.11); }
  else if (kind === 'wrong') { note(a, out, { n: 50, t: 0, d: 0.14, vol: 0.16, type: 'square' }); note(a, out, { n: 45, t: 0.1, d: 0.22, vol: 0.14, type: 'square' }); }
  else if (kind === 'tick') note(a, out, { n: 93, t: 0, d: 0.06, vol: 0.12, type: 'square' });
  else if (kind === 'combo') [[79, 0], [84, 0.05], [88, 0.1], [91, 0.15]].forEach(([n, t]) => bell(a, out, n, t, 0.25, 0.12));
  else if (kind === 'go') { note(a, out, { n: 72, t: 0, d: 0.12, vol: 0.18, type: 'square' }); note(a, out, { n: 84, t: 0.16, d: 0.3, vol: 0.18, type: 'square' }); }
  else if (kind === 'timeup') { [[84, 0], [79, 0.12], [72, 0.24]].forEach(([n, t]) => note(a, out, { n, t, d: 0.18, vol: 0.16, type: 'square' })); }
}

// Кирпи говорит фразу вслух на изучаемом языке (если звук включён). after — дождаться конца озвучки слова.
export function kirpiSay(kind, after = false) {
  if (!soundOn() || typeof document === 'undefined') return false;
  return praise(pickSay(kind, L().id), null, after);
}

const hz = n => 440 * 2 ** ((n - 69) / 12); // MIDI-нота → частота

function note(a, out, { n, t, d, type = 'triangle', vol = 0.5, detune = 0 }) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = hz(n); o.detune.value = detune;
  const t0 = a.currentTime + t;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(vol * 0.6, t0 + Math.min(0.12, d * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(out);
  o.start(t0); o.stop(t0 + d + 0.05);
}

// «Медь»: треугольник + тихий квадрат чуть в расстройке — ярко, но не резко
const brass = (a, out, n, t, d, vol = 0.32) => {
  note(a, out, { n, t, d, vol });
  note(a, out, { n, t, d, vol: vol * 0.22, type: 'square', detune: 6 });
};
const bell = (a, out, n, t, d = 0.5, vol = 0.12) => note(a, out, { n, t, d, vol, type: 'sine' });

// Запасной радостный возглас Кирпи «йу-ху!» (когда нет русского голоса и онлайн-озвучки) — синтез голоса: пила с меняющейся высотой через фильтры-форманты
// (гласные «и» → «а», затем «у»), между слогами — шумовое «х». Своя запись, без чужих сэмплов.
function cheer(a, out, t0 = 0) {
  const T = a.currentTime + t0;
  const syl = (start, dur, pitch, vowels, vol) => {
    const o = a.createOscillator(); o.type = 'sawtooth';
    const vib = a.createOscillator(), vg = a.createGain(); vib.frequency.value = 6; vg.gain.value = 9; vib.connect(vg).connect(o.frequency);
    pitch.forEach(([f, t], i) => (i ? o.frequency.exponentialRampToValueAtTime(f, T + start + t) : o.frequency.setValueAtTime(f, T + start)));
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, T + start);
    g.gain.exponentialRampToValueAtTime(vol, T + start + 0.04);
    g.gain.setValueAtTime(vol, T + start + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, T + start + dur);
    for (const [k, q, amp] of [[0, 8, 1], [1, 12, 0.55], [2, 14, 0.25]]) {
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
      vowels.forEach(([fs, t], i) => (i ? f.frequency.linearRampToValueAtTime(fs[k], T + start + t) : f.frequency.setValueAtTime(fs[k], T + start)));
      const fg = a.createGain(); fg.gain.value = amp * 4;
      o.connect(f).connect(fg).connect(g);
    }
    g.connect(out);
    o.start(T + start); o.stop(T + start + dur + 0.05); vib.start(T + start); vib.stop(T + start + dur + 0.05);
  };
  const I = [300, 2300, 3000], A = [780, 1250, 2600], U = [330, 820, 2400];
  // «йа»: из «и» в «а», высота снизу вверх
  syl(0, 0.3, [[330, 0], [470, 0.22]], [[I, 0], [A, 0.1]], 0.5);
  // «х»: короткий выдох шумом
  const n = a.createBufferSource(), buf = a.createBuffer(1, Math.ceil(a.sampleRate * 0.12), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  n.buffer = buf;
  const hf = a.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 1400; hf.Q.value = 0.8;
  const hg = a.createGain(); hg.gain.value = 0.22;
  n.connect(hf).connect(hg).connect(out); n.start(T + 0.3);
  // «уу!»: высоко, с подъёмом и спадом, как радостный клич
  syl(0.36, 0.6, [[620, 0], [760, 0.18], [560, 0.6]], [[U, 0], [U, 0.6]], 0.85);
}

// a — любой AudioContext (в т. ч. OfflineAudioContext для записи образца)
export function play(kind, a = audio()) {
  if (!a) return;
  if (a.state === 'suspended') a.resume?.().catch(() => {});
  const out = a.createGain();
  out.gain.value = 0.55;
  const comp = a.createDynamicsCompressor();
  out.connect(comp).connect(a.destination);

  if (kind === 'bravo') { // Кирпи хвалит («Молодец!», «Огонь!»…) и звенят колокольчики — тренировка без единой ошибки
    // в офлайн-записи образца и когда сказать нечем — синтезированный возглас «йу-ху!»
    const live = typeof OfflineAudioContext === 'undefined' || !(a instanceof OfflineAudioContext);
    if (!live || !praise(pickSay('perfect', L().id), () => { try { cheer(audio(), out); } catch {} })) cheer(a, out);
    [91, 96, 100, 103].forEach((n, i) => bell(a, out, n, 0.4 + i * 0.07, 0.5, 0.06));
    return;
  }
  if (kind === 'chime') { // два колокольчика вверх
    bell(a, out, 84, 0, 0.35, 0.16); bell(a, out, 91, 0.08, 0.5, 0.14);
    return;
  }
  if (kind === 'catch') { // быстрое «тинь-тинь-тинь» вверх по до-мажорному аккорду с искоркой
    [[79, 0], [84, 0.055], [88, 0.11]].forEach(([n, t]) => bell(a, out, n, t, 0.22, 0.15));
    note(a, out, { n: 91, t: 0.165, d: 0.4, vol: 0.13, type: 'triangle' });
    bell(a, out, 96, 0.2, 0.35, 0.06);
    return;
  }
  if (kind === 'coin') { // «дзинь» монетки: два коротких колокольчика вверх
    bell(a, out, 88, 0, 0.12, 0.16); bell(a, out, 95, 0.06, 0.3, 0.14); bell(a, out, 100, 0.06, 0.25, 0.05);
    return;
  }
  if (kind === 'step') { // шаг тропы пройден: быстрый пробег вверх и аккорд с искрами
    [[72, 0], [76, 0.07], [79, 0.14], [84, 0.21]].forEach(([n, t]) => brass(a, out, n, t, 0.14, 0.26));
    [76, 79, 84].forEach(n => brass(a, out, n, 0.32, 0.7, 0.18));
    [91, 96, 100, 103].forEach((n, i) => bell(a, out, n, 0.34 + i * 0.06, 0.5, 0.08));
    return;
  }
  if (kind === 'chest' || kind === 'gold') { // скрип крышки → глиссандо из колокольчиков → торжественный аккорд
    const g = kind === 'gold';
    for (let i = 0; i < (g ? 12 : 8); i++) bell(a, out, 72 + i * 2 + (i % 2), i * 0.045, 0.35, 0.1);
    const t = g ? 0.6 : 0.42;
    brass(a, out, 67, t, 0.12); brass(a, out, 67, t + 0.13, 0.12); brass(a, out, 72, t + 0.26, 0.2);
    [72, 76, 79, 84].forEach(n => brass(a, out, n, t + 0.5, g ? 1.4 : 1, 0.18));
    brass(a, out, 48, t + 0.5, g ? 1.3 : 0.9, 0.2);
    if (g) { brass(a, out, 55, t + 0.5, 1.3, 0.14); [79, 84, 88, 91].forEach(n => brass(a, out, n, t + 1.05, 1, 0.12)); }
    [96, 100, 103, 108, 103, 108].forEach((n, i) => bell(a, out, n, t + 0.55 + i * 0.08, 0.6, 0.07));
    return;
  }
  if (kind === 'done') { // соль-до-ми-соль → аккорд до мажор
    [[67, 0], [72, 0.09], [76, 0.18]].forEach(([n, t]) => brass(a, out, n, t, 0.16));
    [72, 76, 79].forEach(n => brass(a, out, n, 0.28, 0.75, 0.2));
    brass(a, out, 48, 0.28, 0.7, 0.18);
    bell(a, out, 96, 0.3, 0.6); bell(a, out, 91, 0.42, 0.5, 0.08);
    return;
  }
  // big: восходящий ход, «та-та-там» и широкий аккорд с искрами
  [[60, 0], [64, 0.1], [67, 0.2], [72, 0.3]].forEach(([n, t]) => brass(a, out, n, t, 0.15));
  brass(a, out, 72, 0.45, 0.12); brass(a, out, 72, 0.58, 0.12);
  [72, 76, 79, 84].forEach(n => brass(a, out, n, 0.72, 1.2, 0.18));
  brass(a, out, 48, 0.72, 1.1, 0.2); brass(a, out, 55, 0.72, 1.1, 0.12);
  [96, 100, 103, 108].forEach((n, i) => bell(a, out, n, 0.76 + i * 0.07, 0.6, 0.07));
}

// Песенка ёжика Кирпи — своя мелодия (≈3 с), до мажор, бодрый шаг 150 ударов в минуту.
// Голос — треугольник с вибрато через мягкий фильтр, внизу — щипковый бас.
// Возвращает длительность в секундах; при выключенном звуке молчит и возвращает её же,
// чтобы анимация «пения» шла одинаково.
const E = 0.2; // восьмая
export const SONG = [ // [MIDI-нота, длительность в восьмых]
  [67, 1], [72, 1], [76, 2], [74, 1], [72, 1], [76, 2],
  [79, 1], [77, 1], [76, 1], [74, 1], [72, 2], [74, 1], [71, 1],
  [72, 4]
];
const BASS = [[48, 0], [55, 2], [48, 4], [55, 6], [53, 8], [57, 10], [55, 12], [43, 14], [48, 16]];
export const songLength = () => SONG.reduce((t, [, d]) => t + d * E, 0) + 0.3;

function voice(a, out, n, t, d) {
  const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
  const lfo = a.createOscillator(), depth = a.createGain();
  o.type = 'triangle'; o.frequency.value = hz(n);
  f.type = 'lowpass'; f.frequency.value = 2400; f.Q.value = 2;
  lfo.frequency.value = 5.5; depth.gain.value = d > 0.3 ? 14 : 5; // вибрато в центах, на долгих нотах сильнее
  lfo.connect(depth).connect(o.detune);
  const t0 = a.currentTime + t, end = t0 + d * 0.92;
  o.frequency.setValueAtTime(hz(n) * 0.97, t0); // лёгкий «подъезд» к ноте, как у голоса
  o.frequency.exponentialRampToValueAtTime(hz(n), t0 + 0.04);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.36, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.24, t0 + Math.min(0.1, d * 0.5));
  g.gain.setValueAtTime(0.24, Math.max(t0 + 0.1, end - 0.06));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  o.connect(f).connect(g).connect(out);
  o.start(t0); lfo.start(t0); o.stop(end + 0.05); lfo.stop(end + 0.05);
}

export function sing(a) {
  const len = songLength();
  if (!soundOn() || typeof document === 'undefined') return len;
  a = a || audio();
  if (!a) return len;
  if (a.state === 'suspended') a.resume?.().catch(() => {});
  const out = a.createGain();
  out.gain.value = 0.5;
  const comp = a.createDynamicsCompressor();
  out.connect(comp).connect(a.destination);
  let t = 0;
  for (const [n, d] of SONG) { voice(a, out, n, t, d * E); t += d * E; }
  for (const [n, at] of BASS) note(a, out, { n, t: at * E, d: at === 16 ? 0.8 : 0.3, vol: 0.22 });
  bell(a, out, 96, t - 0.7, 0.6, 0.06); bell(a, out, 100, t - 0.6, 0.6, 0.05);
  return len;
}
