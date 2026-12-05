// Праздничные эффекты: золотые звёзды, похвала крупными буквами, вспышка-солнце, кольцо,
// «+N XP» над ответом, звёзды летят в шкалу опыта, монетки — в счётчик монет. Только DOM, без файлов.
// Звезда = опыт (XP): тот же значок, что у шкалы опыта в шапке, поэтому звёзды улетают туда.
// Уважает «уменьшить движение» в системе: тогда короткая вспышка без полёта и без вращения.
const STAR_PATH = 'M12 1.2l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L12 17.7l-6.5 3.4 1.3-7.2L1.5 8.8l7.3-1z';
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}" fill="url(#fx-gold)" stroke="#a65a00" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.6 9.4l2.2-.3 1.2-2.6" fill="none" stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/></svg>`;
// искорка — четырёхлучевая, для блеска вокруг звёзд
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.8 7 4.2 10.4 12 12-7.8 1.6-11.2 5-12 12-.8-7-4.2-10.4-12-12C7.8 10.4 11.2 7 12 0z" fill="#fffbe6"/></svg>';
export const COIN = '<svg class="coin-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc928" stroke="#b07d00" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#e0a800" stroke-width="1.6"/><path d="M12 8.2l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#fff3b0"/></svg>';
const DEFS = '<svg class="fx-defs" width="0" height="0" aria-hidden="true"><defs><radialGradient id="fx-gold" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffbd0"/><stop offset=".45" stop-color="#ffd43b"/><stop offset="1" stop-color="#ff9800"/></radialGradient></defs></svg>';

// в тестах (Node) нет ни окна, ни анимаций — эффекты молча пропускаются
const live = () => typeof document !== 'undefined' && typeof innerWidth === 'number' && typeof Element !== 'undefined' && !!Element.prototype.animate;
const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
function layer() {
  let el = document.getElementById('fx-layer');
  if (!el) { el = document.createElement('div'); el.id = 'fx-layer'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = DEFS; document.body.append(el); }
  return el;
}
const centerOf = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const pointOf = from => Array.isArray(from) ? from : from ? centerOf(from) : [innerWidth / 2, innerHeight * 0.42];
const bump = el => { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
function piece(cls, html, size) {
  const s = document.createElement('i');
  s.className = cls; s.innerHTML = html;
  if (size) s.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px`;
  layer().append(s);
  return s;
}
const run = (el, frames, opt) => { const a = el.animate(frames, { fill: 'both', ...opt }); a.onfinish = () => el.remove(); return a; };

// Звёзды разлетаются из точки (элемента) и осыпаются вниз. Без точки — дождь сверху на весь экран.
// gold: — крупнее и больше «главных» звёзд, для больших побед.
export function starShower(from = null, { count = 26, gold = false } = {}) {
  if (!live()) return;
  const W = innerWidth, H = innerHeight, small = W < 600;
  const [ox, oy] = from ? pointOf(from) : [W / 2, -20];
  const n = calm() ? Math.min(8, count) : Math.round(count * (small ? 0.75 : 1));
  for (let i = 0; i < n; i++) {
    const hero = i % (gold ? 3 : 5) === 0; // каждая 3-я (5-я) звезда — крупная, чтобы форма читалась сразу
    const size = Math.round(hero ? rnd(34, gold ? 52 : 44) : rnd(18, gold ? 32 : 26));
    const s = piece('fx-star', STAR, size);
    const x0 = from ? ox : Math.random() * W, y0 = from ? oy : -40 - Math.random() * 80;
    const spread = small ? 220 : 380;
    const dx = from ? (Math.random() - 0.5) * spread : (Math.random() - 0.5) * 140;
    const up = from ? -rnd(90, small ? 200 : 260) : 0;
    const fall = from ? rnd(200, 380) : H * rnd(0.7, 1.1);
    const tilt = rnd(-35, 35), sway = rnd(-25, 25);
    if (calm()) {
      run(s, [
        { transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.25}px,${y0 + up * 0.25}px) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${x0 + dx * 0.25}px,${y0 + up * 0.25}px) scale(1)`, opacity: 0 }
      ], { duration: 900, delay: i * 30 });
      continue;
    }
    const dur = rnd(1700, 2500);
    run(s, from ? [
      { transform: `translate(${x0}px,${y0}px) scale(.2) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x0 + dx * 0.55}px,${y0 + up}px) scale(1.15) rotate(${tilt}deg)`, opacity: 1, offset: 0.28, easing: 'ease-in' },
      { transform: `translate(${x0 + dx * 0.8}px,${y0 + up + fall * 0.45}px) scale(1) rotate(${tilt + sway}deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${x0 + dx}px,${y0 + up + fall}px) scale(.85) rotate(${tilt}deg)`, opacity: 0 }
    ] : [
      { transform: `translate(${x0}px,${y0}px) scale(.8) rotate(${tilt}deg)`, opacity: 0 },
      { transform: `translate(${x0 + dx * 0.2}px,${y0 + fall * 0.15}px) scale(1) rotate(${tilt + sway}deg)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${x0 + dx * 0.7}px,${y0 + fall * 0.7}px) scale(1) rotate(${tilt - sway}deg)`, opacity: 1, offset: 0.75 },
      { transform: `translate(${x0 + dx}px,${y0 + fall}px) scale(.9) rotate(${tilt}deg)`, opacity: 0 }
    ], { duration: dur, delay: Math.random() * (from ? 140 : 700), easing: from ? 'cubic-bezier(.2,.8,.4,1)' : 'linear' });
  }
  sparkles(from ? [ox, oy] : null, Math.round(n / 3));
}

// Искорки: мигают вокруг точки (или по всему верху экрана)
export function sparkles(from = null, n = 8) {
  if (!live() || calm()) return;
  const W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const size = rnd(12, 24), s = piece('fx-spark', SPARK, size);
    const [x, y] = from ? [from[0] + rnd(-150, 150), from[1] + rnd(-140, 90)] : [rnd(0, W), rnd(0, H * 0.6)];
    run(s, [
      { transform: `translate(${x}px,${y}px) scale(0) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x}px,${y}px) scale(1.2) rotate(45deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${x}px,${y}px) scale(0) rotate(90deg)`, opacity: 0 }
    ], { duration: rnd(500, 800), delay: rnd(100, 900), easing: 'ease-out' });
  }
}

// Кольцо-волна из точки: «щёлк!» на верный ответ и при покупке
export function ring(from, { size = 140, color = '#ffd43b' } = {}) {
  if (!live()) return;
  const [x, y] = pointOf(from), r = piece('fx-ring', '', size);
  r.style.borderColor = color;
  run(r, [
    { transform: `translate(${x}px,${y}px) scale(.15)`, opacity: 0.95 },
    { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 0 }
  ], { duration: calm() ? 300 : 650, easing: 'cubic-bezier(.2,.7,.3,1)' });
}

// Вспышка-солнце: золотые лучи медленно поворачиваются за точкой — для больших побед
export function sunburst(from = null, { size } = {}) {
  if (!live()) return;
  const [x, y] = pointOf(from), d = size || Math.min(560, Math.max(innerWidth, innerHeight) * 0.8);
  const b = piece('fx-sun', '', d);
  run(b, calm() ? [
    { transform: `translate(${x}px,${y}px)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 0.8, offset: 0.3 }, { transform: `translate(${x}px,${y}px)`, opacity: 0 }
  ] : [
    { transform: `translate(${x}px,${y}px) scale(.3) rotate(0deg)`, opacity: 0 },
    { transform: `translate(${x}px,${y}px) scale(1) rotate(25deg)`, opacity: 0.95, offset: 0.2 },
    { transform: `translate(${x}px,${y}px) scale(1.08) rotate(70deg)`, opacity: 0.85, offset: 0.75 },
    { transform: `translate(${x}px,${y}px) scale(1.15) rotate(90deg)`, opacity: 0 }
  ], { duration: 2200, easing: 'ease-out' });
}

// Похвала крупными буквами посередине экрана: «Отлично!», «+10 XP».
// tier: small — коротко, medium — с подписью, big — дольше и крупнее. Несколько подряд — по очереди.
const queue = [];
let busy = false;
export function praise(text, { sub = '', tier = 'medium', at = null } = {}) {
  if (!live() || !text) return;
  queue.push({ text, sub, tier, at });
  if (!busy) nextPraise();
}
function nextPraise() {
  const p = queue.shift();
  if (!p) { busy = false; return; }
  busy = true;
  const el = document.createElement('div');
  el.className = `fx-praise ${p.tier}`;
  el.innerHTML = `<b></b>${p.sub ? '<span></span>' : ''}`;
  el.firstChild.textContent = p.text;
  if (p.sub) el.lastChild.textContent = p.sub;
  const [x, y] = p.at ? pointOf(p.at) : [innerWidth / 2, innerHeight * (innerWidth < 600 ? 0.38 : 0.36)];
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  layer().append(el);
  const hold = p.tier === 'big' ? 1900 : p.tier === 'medium' ? 1400 : 950;
  const a = el.animate(calm() ? [
    { opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }
  ] : [
    { transform: 'translate(-50%,-50%) scale(.2) rotate(-8deg)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(1.18) rotate(3deg)', opacity: 1, offset: 0.12 },
    { transform: 'translate(-50%,-50%) scale(.95) rotate(-1deg)', offset: 0.2 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1, offset: 0.8 },
    { transform: 'translate(-50%,-90%) scale(.9)', opacity: 0 }
  ], { duration: hold, easing: 'ease-out', fill: 'both' });
  a.onfinish = () => { el.remove(); setTimeout(nextPraise, 80); };
}

// «+N XP» всплывает над элементом и тает
export function floatText(from, text, { kind = 'xp' } = {}) {
  if (!live() || !from) return;
  const [x, y] = pointOf(from), el = document.createElement('div');
  el.className = `fx-float ${kind}`;
  el.textContent = text;
  layer().append(el);
  run(el, [
    { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.6)`, opacity: 0 },
    { transform: `translate(${x}px,${y - 30}px) translate(-50%,-50%) scale(1.15)`, opacity: 1, offset: 0.25 },
    { transform: `translate(${x}px,${y - 80}px) translate(-50%,-50%) scale(1)`, opacity: 0 }
  ], { duration: calm() ? 700 : 1100, easing: 'ease-out' });
}

// Звёзды летят от элемента в шкалу опыта в шапке; шкала «подпрыгивает», когда долетают
export function starsToXp(from, n = 3) {
  if (!live()) return;
  const bar = document.getElementById('hud-xpbar');
  const target = bar && bar.offsetParent ? (bar.querySelector('.ic') && bar.querySelector('.ic').offsetParent ? bar.querySelector('.ic') : bar) : null;
  if (!target || calm()) { bump(bar); return; }
  const [ox, oy] = pointOf(from), [tx, ty] = centerOf(target);
  for (let i = 0; i < Math.min(n, 8); i++) {
    const s = piece('fx-star', STAR, 26);
    const mx = ox + rnd(-90, 90), my = oy - rnd(40, 120);
    const a = s.animate([
      { transform: `translate(${ox}px,${oy}px) scale(.3)`, opacity: 0 },
      { transform: `translate(${mx}px,${my}px) scale(1.2) rotate(-20deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${tx}px,${ty}px) scale(.55) rotate(20deg)`, opacity: 0.95 }
    ], { duration: 900, delay: 120 + i * 90, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
    a.onfinish = () => { s.remove(); bump(bar); };
  }
}

// Готовые наборы для маленькой, средней и большой победы.
// small — кольцо и горсть звёзд; medium — + похвала; big — + солнце, дождь звёзд сверху и похвала крупнее.
export function celebrate({ from = null, tier = 'medium', text = '', sub = '', xp = 0 } = {}) {
  if (!live()) return;
  const at = from ? pointOf(from) : null;
  if (tier === 'big') {
    sunburst(at);
    starShower(at || [innerWidth / 2, innerHeight * 0.42], { count: 34, gold: true });
    setTimeout(() => starShower(null, { count: 36, gold: true }), 250);
  } else {
    ring(at || [innerWidth / 2, innerHeight * 0.42], { size: tier === 'medium' ? 220 : 150 });
    starShower(at || [innerWidth / 2, innerHeight * 0.42], { count: tier === 'medium' ? 24 : 14 });
  }
  if (text) praise(text, { sub, tier });
  if (xp) starsToXp(at || [innerWidth / 2, innerHeight * 0.42], Math.min(6, Math.ceil(xp / 2)));
}

// Похвала по итогам тренировки: чем точнее, тем праздничнее
export function trainingPraise(correct, total) {
  const r = total ? correct / total : 0, perfect = total >= 5 && correct === total;
  if (perfect) return { tier: 'big', text: 'Без единой ошибки!' };
  if (r >= 0.8) return { tier: 'medium', text: 'Отлично!' };
  if (r >= 0.5) return { tier: 'medium', text: 'Хорошо!' };
  return { tier: 'small', text: 'Тренировка завершена' };
}

// Серия верных ответов подряд: 3 — «Так держать!», 5 — «5 подряд!», 10 — «10 подряд! Огонь!»
export function comboPraise(streak) {
  if (streak === 3) return 'Так держать!';
  if (streak > 0 && streak % 5 === 0) return streak >= 10 ? `${streak} подряд! Огонь!` : `${streak} подряд!`;
  return '';
}

// Монетки летят от элемента к счётчику монет в шапке (или просто вверх, если его не видно)
export function coinBurst(from, n = 5) {
  if (!live() || !from) return;
  const [ox, oy] = pointOf(from);
  const hud = document.getElementById('hud-coins');
  const [tx, ty] = hud && hud.offsetParent ? centerOf(hud) : [ox, oy - 220];
  for (let i = 0; i < Math.min(n, 12); i++) {
    const c = piece('fx-coin', COIN);
    const sx = ox + (Math.random() - 0.5) * 80, sy = oy + (Math.random() - 0.5) * 40;
    const anim = c.animate([
      { transform: `translate(${ox}px,${oy}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${sx}px,${sy - 60}px) scale(1.2)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${tx}px,${ty}px) scale(.6)`, opacity: 0.9 }
    ], { duration: calm() ? 400 : 900, delay: i * 70, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
    anim.onfinish = () => { c.remove(); if (hud) bump(hud.parentElement); };
  }
}

// Верный ответ: кольцо и «+N XP» над галочкой, пара звёзд улетает в шкалу опыта;
// на серии подряд — похвала и горсть звёзд (см. comboPraise)
export function rightAnswer(from, { xp = 0, streak = 0 } = {}) {
  if (!live() || !from) return;
  ring(from, { size: 110 });
  if (xp) { floatText(from, `+${xp} XP`); starsToXp(from, 2); }
  const combo = comboPraise(streak);
  if (combo) { praise(combo, { tier: 'small' }); starShower(from, { count: streak >= 10 ? 24 : 14, gold: streak >= 10 }); }
}
