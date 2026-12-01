// Праздничные эффекты: дождь из звёзд и летящие монетки. Только DOM, без файлов.
// Уважает «уменьшить движение» в системе: тогда показывает короткую вспышку без полёта.
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.6 5.6 21.1 7 14 1.7 9l7.2-.9z" fill="currentColor" stroke="rgba(120,70,0,.55)" stroke-width="1.2" stroke-linejoin="round"/></svg>';
export const COIN = '<svg class="coin-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc928" stroke="#b07d00" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#e0a800" stroke-width="1.6"/><path d="M12 8.2l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#fff3b0"/></svg>';
const COLORS = ['#ffc928', '#ffd54f', '#ff8fb1', '#7cc4ff', '#9be27a', '#ffffff'];

const calm = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function layer() {
  let el = document.getElementById('fx-layer');
  if (!el) { el = document.createElement('div'); el.id = 'fx-layer'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); }
  return el;
}
const centerOf = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// Звёзды разлетаются из точки (элемента) и осыпаются вниз. Без точки — дождь сверху на весь экран.
export function starShower(from = null, { count = 26, gold = false } = {}) {
  if (typeof document === 'undefined') return;
  const box = layer(), W = innerWidth, H = innerHeight;
  const [ox, oy] = from ? centerOf(from) : [W / 2, -20];
  const n = calm() ? Math.min(8, count) : count;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'fx-star';
    s.innerHTML = STAR;
    const size = 12 + Math.random() * (gold ? 22 : 16);
    s.style.cssText = `width:${size}px;height:${size}px;color:${gold && i % 3 ? '#ffc928' : COLORS[i % COLORS.length]}`;
    box.append(s);
    const x0 = from ? ox : Math.random() * W, y0 = from ? oy : -30 - Math.random() * 80;
    const dx = from ? (Math.random() - 0.5) * 360 : (Math.random() - 0.5) * 120;
    const up = from ? -(80 + Math.random() * 180) : 0;
    const fall = from ? 160 + Math.random() * 260 : H * (0.6 + Math.random() * 0.5);
    const rot = (Math.random() - 0.5) * 720, dur = (calm() ? 500 : 1100 + Math.random() * 900);
    const frames = calm()
      ? [{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0 + dx * 0.2}px,${y0 + up * 0.2}px) scale(1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${x0 + dx * 0.25}px,${y0 + up * 0.25}px) scale(1)`, opacity: 0 }]
      : [
        { transform: `translate(${x0}px,${y0}px) scale(.3) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.6}px,${y0 + up}px) scale(1.1) rotate(${rot / 2}deg)`, opacity: 1, offset: from ? 0.35 : 0.1 },
        { transform: `translate(${x0 + dx}px,${y0 + up + fall}px) scale(.8) rotate(${rot}deg)`, opacity: 0 }
      ];
    const anim = s.animate(frames, { duration: dur, delay: Math.random() * (from ? 120 : 600), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
    anim.onfinish = () => s.remove();
  }
}

// Монетки летят от элемента к счётчику монет в шапке (или просто вверх, если его не видно)
export function coinBurst(from, n = 5) {
  if (typeof document === 'undefined' || !from) return;
  const box = layer(), [ox, oy] = centerOf(from);
  const hud = document.getElementById('hud-coins');
  const [tx, ty] = hud && hud.offsetParent ? centerOf(hud) : [ox, oy - 220];
  for (let i = 0; i < Math.min(n, 12); i++) {
    const c = document.createElement('i');
    c.className = 'fx-coin';
    c.innerHTML = COIN;
    box.append(c);
    const sx = ox + (Math.random() - 0.5) * 80, sy = oy + (Math.random() - 0.5) * 40;
    const anim = c.animate([
      { transform: `translate(${ox}px,${oy}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${sx}px,${sy - 60}px) scale(1.1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${tx}px,${ty}px) scale(.6)`, opacity: 0.9 }
    ], { duration: calm() ? 400 : 900, delay: i * 70, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
    anim.onfinish = () => {
      c.remove();
      if (hud) { hud.parentElement.classList.remove('bump'); void hud.offsetWidth; hud.parentElement.classList.add('bump'); }
    };
  }
}
