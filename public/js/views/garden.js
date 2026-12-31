// Страница «Сад слов» (#garden). Загружается, только когда её открывают; правила роста — в garden.js.
import { store } from '../store.js';
import { esc, $, icon, mascot, modal, plural } from '../ui.js';
import * as G from '../game.js';
import { L, dirAttr } from '../lang.js';
import { speak, canSpeak } from '../speech.js';
import { garden, gardenSummary, STAGES } from '../garden.js';
import { gardenDefs, plantSvg, FLOWERS } from '../garden-art.js';
import { viewToggle } from './path.js';

const PAGE = 60; // растений за раз: в большом словаре их тысячи
const FILTERS = [['all', 'Все', () => true], ['thirsty', 'Просят воды', p => p.thirsty], ['flower', 'Цветы', p => p.flower], ['rare', 'Редкие', p => p.rare]];
const RARE = { gold: 'золотой цветок', rainbow: 'радужный цветок' };
const plantsWord = n => plural(n, 'растение', 'растения', 'растений');

const CSS = `<style>
.gd-top{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:24px;background:linear-gradient(180deg,light-dark(#d5effb,#17394a),light-dark(#e6f5d2,#1e4528))}
.gd-top .mascot{flex:none;width:112px;height:112px}.gd-top p{margin:0 0 12px}.gd-top b.gd-say{display:block;font-size:20px;margin-bottom:4px}
.gd-sum{display:flex;flex-wrap:wrap;gap:6px 18px;margin:16px 0;font-weight:700}
.gd-filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.gd-bed{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;padding:14px 10px;border-radius:24px;border:1px solid var(--line);background:light-dark(#cfe8ac,#1c4026)}
.gd-cell{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:6px 4px;border:0;border-radius:14px;background:none;color:var(--ink);font:700 14px Nunito,system-ui,sans-serif;cursor:pointer}
.gd-cell:hover,.gd-cell:focus-visible{background:light-dark(#ffffff80,#ffffff14)}
.gd-cell span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gd-plant{width:66px;height:90px}.gd-body{transform-origin:50% 90%}
.gd-dry .gd-body{transform:rotate(9deg) scaleY(.92);filter:saturate(.55)}
.gd-more{display:block;margin:16px auto 0}
.gd-card{display:grid;justify-items:center;gap:8px;text-align:center}.gd-card .gd-plant{width:120px;height:164px}
@media (max-width:480px){.gd-top{padding:14px;gap:12px}.gd-top .mascot{width:76px;height:76px}.gd-bed{grid-template-columns:repeat(auto-fill,minmax(74px,1fr));padding:10px 6px}}
</style>`;

// Когда полив: тот же день, что предложит тренировка
function waterNote(p, now = Date.now()) {
  if (p.thirsty) return 'Просит воды: повторите слово, и растение снова будет расти.';
  const days = Math.round((new Date(p.due).setHours(12, 0, 0, 0) - new Date(now).setHours(12, 0, 0, 0)) / 86400000);
  return days <= 0 ? 'Скоро попросит воды.' : days === 1 ? 'Полив завтра.' : `Полив через ${days} ${plural(days, 'день', 'дня', 'дней')}.`;
}
const plantName = p => p.flower ? `${FLOWERS[p.kind].name}${p.rare ? `, ${RARE[p.rare]}` : ''}` : STAGES[p.stage].name;

function openPlant(p) {
  const next = STAGES[p.stage + 1];
  modal(`<div class="gd-card">${plantSvg(p)}<h2${dirAttr()}>${esc(p.w)}</h2><p>${esc(p.t)}</p>
    <p><b>${plantName(p)}</b></p><p class="muted">${waterNote(p)}${next ? ` Дальше: ${next.name.toLowerCase()}.` : ''}</p>
    <div class="row gap">${canSpeak() ? `<button class="btn ghost" data-say>${icon('sound')} Послушать</button>` : ''}${p.thirsty ? '<a class="btn" href="#train-tw" data-close>Полить</a>' : '<button class="btn" data-close>Закрыть</button>'}</div></div>`,
  box => { const say = $('[data-say]', box); if (say) say.onclick = () => speak(p.w, store.state.rate); });
}

export function renderGarden(main) {
  const lang = L(), plants = garden(G.allWords(), lang.id, new Set(G.dueWords().map(w => w.w)));
  const sum = gardenSummary(plants), seeds = G.counts().learning;
  let filter = 'all', shown = PAGE;

  const say = !sum.total ? 'Здесь будет наш сад!' : sum.thirsty ? 'Нам нужна вода!' : 'Все политы, спасибо!';
  const text = !sum.total
    ? `Выучите слово в тренировках, и на грядке появится росток.${seeds ? ` Уже изучается: ${seeds} ${plural(seeds, 'слово', 'слова', 'слов')}.` : ''}`
    : sum.thirsty ? `${sum.thirsty} ${plantsWord(sum.thirsty)} ${plural(sum.thirsty, 'просит', 'просят', 'просят')} полива. Полить — значит повторить слово.`
      : 'Растения растут сами, даже когда вас нет. Новые ростки появятся, когда вы выучите ещё слова.';

  main.innerHTML = `${CSS}${gardenDefs()}<section class="band">
    <div class="sec-head"><h1>Сад слов <span class="muted small-h">· ${esc(lang.name)}</span></h1>${viewToggle('garden')}</div>
    <div class="gd-top">${mascot(sum.thirsty ? 'calm' : 'happy', 112)}<div><b class="gd-say">${say}</b><p>${text}</p>
      <a class="btn" href="${sum.thirsty ? '#train-tw' : '#train'}">${sum.thirsty ? 'Полить сад' : 'Учить новые слова'}</a></div></div>
    ${sum.total ? `<div class="gd-sum"><span>${sum.total} ${plantsWord(sum.total)}</span><span>Расцвело: ${sum.flowers}</span><span>Золотых: ${sum.gold}</span><span>Радужных: ${sum.rainbow}</span></div>
    <div class="gd-filters">${FILTERS.map(([id, title]) => `<button class="chip" data-f="${id}">${title}</button>`).join('')}</div>
    <div id="gd-beds"></div>` : ''}
    <p class="muted small">Цветок раскрывается, когда слово держится в памяти около двух недель. Изредка он оказывается золотым или радужным. Без полива растения не гибнут, а забытое слово снова становится ростком.</p>
  </section>`;
  if (!sum.total) return;

  const beds = $('#gd-beds', main);
  const paint = () => {
    const list = plants.filter(FILTERS.find(f => f[0] === filter)[2]);
    main.querySelectorAll('[data-f]').forEach(b => { b.classList.toggle('on', b.dataset.f === filter); b.setAttribute('aria-pressed', String(b.dataset.f === filter)); });
    beds.innerHTML = list.length
      ? `<div class="gd-bed">${list.slice(0, shown).map(p => `<button class="gd-cell${p.thirsty ? ' gd-dry' : ''}" data-i="${plants.indexOf(p)}" aria-label="${esc(`${p.w}: ${plantName(p)}${p.thirsty ? ', просит воды' : ''}`)}">${plantSvg(p)}<span${dirAttr()}>${esc(p.w)}</span></button>`).join('')}</div>
        ${list.length > shown ? `<button class="btn ghost gd-more" data-more>Показать ещё ${Math.min(PAGE, list.length - shown)}</button>` : ''}`
      : '<p class="empty">Таких растений пока нет.</p>';
  };
  main.querySelector('.gd-filters').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; shown = PAGE; paint(); } };
  beds.onclick = e => {
    if (e.target.closest('[data-more]')) { shown += PAGE; return paint(); }
    const cell = e.target.closest('[data-i]');
    if (cell) openPlant(plants[Number(cell.dataset.i)]);
  };
  paint();
}
