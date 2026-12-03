// «Тропа»: курс языка в виде сказочной дорожки через джунгли с шагами и сундуками.
import { store } from '../store.js';
import { esc, $, $$, icon, plural, toast, modal, mascot, setMascotWear } from '../ui.js';
import * as G from '../game.js';
import { L, LANGS, switchLang } from '../lang.js';
import { buildTrail, chunkWords, migrateChests, TRACKS, availableTracks, pickTrack, trackOf } from '../trail.js';
import { GIFTS, giftById, giftIcon, pickGift, wearSvg, BONUS_XP, STEP_COINS, CHEST_COINS, GOLD_COINS, GIFT_PRICE, CHEAP_PRICE, giftPrice } from '../gifts.js';
import { giftOfferCard, bindGiftOffer } from '../gift-offer.js';
import { starShower, coinBurst, COIN } from '../fx.js';
import { fanfare } from '../sfx.js';
import { cheer } from '../cheer.js';
import { hasPlacement, levelUpBanner, bindLevelUp } from './placement.js';
import { sat } from '../pimfx.js';
import { APPLE_PRICE, canBuyApple, apple } from '../pim.js';
import { ensureDefs, chestSvg, bigItem, smallItem, use, stream, rnd } from '../trail-art.js';

const ROW = 112, HEAD = 190, PAD = 30;
const TYPE_IC = { words: 'cards', text: 'read', lesson: 'grammar' };
const TYPE_NAME = { words: 'Слова', text: 'Текст', lesson: 'Грамматика' };

export function viewToggle(active) {
  return `<div class="seg view-seg" role="tablist" aria-label="Вид прогресса">
    <a role="tab" href="#progress" aria-selected="${active === 'stats'}">${icon('chart')} Статистика</a>
    <a role="tab" href="#path" aria-selected="${active === 'path'}">${icon('star')} Тропа</a></div>`;
}

function ring(p) {
  const R = 44, C = 2 * Math.PI * R;
  return `<svg class="node-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" class="nr-bg"/><circle cx="50" cy="50" r="${R}" class="nr-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}"/></svg>`;
}

export function renderPath(main) {
  const s = store.state;
  s.chests ||= {};
  s.gifts ||= {};
  s.trailDone ||= {};
  s.trailSeen ||= {};
  ensureDefs();
  const draw = () => {
    const lang = L();
    const placed = s.placement?.[lang.id] || null, chosen = s.trailTrack?.[lang.id] || null;
    const track = pickTrack(lang, placed, chosen), tracks = availableTracks(lang);
    const mine = trackOf(placed?.level), T = TRACKS.find(t => t.id === track);
    const mig = migrateChests(lang, s.chests);
    if (mig) { s.chests = mig; store.save(); }
    const tr = buildTrail(lang, { words: s.words, readTexts: s.readTexts, grammar: s.grammar }, s.chests, track);
    const pim = sat();
    main.innerHTML = `${levelUpBanner()}
    <section class="band path-head">
      <div class="sec-head"><h1>Тропа${T ? ` ${T.label}` : ''} <span class="muted small-h">· ${esc(lang.name)}</span></h1>${viewToggle('path')}</div>
      <p class="lead">У каждого уровня своя сказочная дорожка через джунгли: наборы слов, тексты и уроки только этого уровня. Проходите шаги, а примерно через каждые три шага ждёт сундук: яблоки и монетки для Кирпи и подарок, который можно на него надеть. Каждый третий сундук — золотой.</p>
      ${tracks.length > 1 ? `<div class="track-pick" role="tablist" aria-label="Тропа по уровню">${tracks.map(id => { const t = TRACKS.find(x => x.id === id); return `<button role="tab" class="chip ${id === track ? 'on' : ''}" aria-selected="${id === track}" data-track="${id}"><b>${t.label}</b> ${t.name}${id === mine ? ' · ваш уровень' : ''}</button>`; }).join('')}</div>` : ''}
      ${!placed && hasPlacement() ? `<p class="muted track-tip">Уровень пока не определён, поэтому открыта тропа для начинающих. <a href="#test">Пройдите тест или выберите уровень</a>, и Лингва откроет тропу вашего уровня.</p>` : mine && T && track !== mine && tracks.includes(mine) ? `<p class="muted track-tip">Ваш уровень ${esc(placed.level)}, а сейчас открыта тропа ${T.label}. <button class="link" data-track="${mine}">Вернуться к своей тропе</button></p>` : ''}
      <div class="path-stats">
        <div><b>${tr.done}<small>/${tr.total}</small></b><span>шагов пройдено</span><i class="bar"><i style="width:${tr.total ? (tr.done / tr.total) * 100 : 0}%"></i></i></div>
        <div><b>${tr.chestsOpened}<small>/${tr.chests}</small></b><span>сундуков открыто${tr.chestsReady ? ` · <em>${tr.chestsReady} ждёт!</em>` : ''}</span></div>
        <div class="langs">${Object.values(LANGS).map(l => `<button class="chip ${l.id === lang.id ? 'on' : ''}" data-l="${l.id}">${l.code}</button>`).join('')}</div>
        <div><b>${GIFTS.filter(g => s.gifts[g.id]).length}<small>/${GIFTS.length}</small></b><span><button class="link" id="gifts-open">подарков Кирпи</button> · ${COIN} ${s.coins || 0}</span></div>
      </div>
      ${nextChestBar(tr.nextChest)}
      ${giftOfferCard()}
      ${tr.current ? `<button class="btn" id="to-current">${icon('star')} К текущему шагу</button>` : ''}
    </section>
    <section class="band trail-band"><div class="trail" id="trail"></div></section>`;

    const box = $('#trail');
    const layout = () => {
      const W = box.clientWidth, amp = Math.min(130, W / 2 - 70), narrow = W < 520;
      let y = PAD, i = 0, html = '', pts = [], curPt = null;
      const back = [], scene = [], streams = [];
      for (const ch of tr.chapters) {
        // голова главы: ручей (кроме первой), горы и табличка
        if (ch.n > 1) streams.push(y + 34);
        back.push(`<use href="#ta-mountains" x="-10" y="${y + 62}" width="${W + 20}" height="${narrow ? 90 : 110}"/>`);
        html += `<div class="sign" style="top:${y + 92}px"><span>Глава ${ch.n}</span><b>${esc(ch.title)}</b></div>`;
        y += HEAD;
        for (const it of ch.items) {
          const o = Math.sin(i * 0.9) * amp, x = Math.round(W / 2 + o), cy = y + ROW / 2;
          pts.push([x, cy, it.type === 'chest' ? (it.opened || it.ready) : it.done]);
          if (it.type === 'chest') {
            const st = it.opened ? 'open' : it.ready ? 'ready' : 'locked';
            html += `<button class="chest ${st}${it.gold ? ' gold' : ''}" style="left:${x}px;top:${cy}px" data-chest="${it.id}" aria-label="${it.gold ? 'Золотой сундук' : 'Сундук'}: ${st === 'open' ? 'открыт' : st === 'ready' ? 'можно открыть' : 'закрыт'}">${chestSvg(st, 96)}</button>`;
          } else {
            const st = it.done ? 'done' : it.current ? 'current' : it.progress > 0 ? 'started' : 'todo';
            if (it.current) curPt = [x, cy];
            html += `<button class="node ${st} t-${it.type}" style="left:${x}px;top:${cy}px" data-node="${esc(it.id)}">
              ${st === 'current' || st === 'started' ? ring(it.progress) : ''}<span class="disc">${icon(it.done ? 'check' : TYPE_IC[it.type])}</span>
              <span class="lbl">${esc(it.title)}</span>${it.current ? '<span class="start">Начать</span>' : ''}</button>`;
          }
          // пейзаж: большое дерево на свободной стороне, цветы и грибы — на другой
          const far = o > 0 ? [0, x - 85] : [x + 85, W], near = o > 0 ? [x + 85, W] : [0, x - 85];
          const fw = far[1] - far[0], nw = near[1] - near[0];
          if (fw >= 60 && !it.current) {
            const w = Math.min(narrow ? 78 : 118, fw * 0.8);
            if (i % 2) scene.push(smallItem(i + 7, (far[0] + far[1]) / 2 + (rnd(i + 9) - 0.5) * Math.max(0, fw - 60) * 0.6, cy + 30, Math.min(narrow ? 46 : 60, fw * 0.7)));
            else scene.push(bigItem(i, (far[0] + far[1]) / 2 + (rnd(i + 3) - 0.5) * Math.max(0, fw - w) * 0.6, cy + 34, w));
          }
          if (nw >= 50 && !it.current) scene.push(smallItem(i, (near[0] + near[1]) / 2 + (rnd(i + 5) - 0.5) * Math.max(0, nw - 60) * 0.5, cy + 30, Math.min(narrow ? 44 : 58, nw * 0.7)));
          if (rnd(i + 11) > 0.45) scene.push(use('ta-grass', 40, 24, x + (rnd(i + 13) > 0.5 ? 46 : -46), cy + 44, 28));
          y += ROW; i++;
        }
      }
      y += PAD;
      // тропа: плавная кривая через центры шагов; пройденная часть — золотая
      const seg = (a, b) => `C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
      let d = pts.length ? `M${pts[0][0]} ${pts[0][1]}` : '', dDone = d;
      let doneUntil = pts.findIndex(p => !p[2]); if (doneUntil < 0) doneUntil = pts.length - 1;
      for (let k = 1; k < pts.length; k++) { d += seg(pts[k - 1], pts[k]); if (k <= doneUntil) dDone += seg(pts[k - 1], pts[k]); }
      // мостики там, где ручей пересекает тропу
      const xAtY = sy => {
        const k = pts.findIndex(p => p[1] > sy); if (k < 1) return W / 2;
        const [a, b] = [pts[k - 1], pts[k]], m = (a[1] + b[1]) / 2;
        let lo = 0, hi = 1;
        for (let n = 0; n < 24; n++) { const t = (lo + hi) / 2, u = 1 - t, yy = u * u * u * a[1] + 3 * u * t * (u + t) * m + t * t * t * b[1]; yy < sy ? (lo = t) : (hi = t); }
        const t = lo, u = 1 - t; return u * u * u * a[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * b[0];
      };
      const bridges = streams.map(sy => use('ta-bridge', 60, 56, xAtY(sy), sy + 30, 60)).join('');
      // бабочки
      const flies = narrow ? [] : streams.map((sy, k) => `<g class="fly f${k % 3}" style="transform-origin:${Math.round(W * (0.15 + rnd(k) * 0.7))}px ${sy + 70}px">${use(k % 2 ? 'ta-fly2' : 'ta-fly', 30, 24, Math.round(W * (0.15 + rnd(k) * 0.7)), sy + 82, 26)}</g>`).join('');
      const pimHtml = curPt ? `<div class="trail-pim" style="left:${curPt[0] + (curPt[0] > W / 2 ? -150 : 70)}px;top:${curPt[1] - 60}px">${mascot(pim.state === 'full' || pim.state === 'feast' ? 'happy' : 'calm', 76)}<span class="tp-bubble">${tr.chestsReady ? 'Там сундук! Открой его!' : 'Нам сюда!'}</span></div>` : '';
      box.style.height = y + 'px';
      box.innerHTML = `<svg class="trail-svg" width="${W}" height="${y}" aria-hidden="true">${back.join('')}${streams.map((sy, k) => stream(W, sy, k)).join('')}
        <path d="${d}" class="tr-edge"/><path d="${d}" class="tr-base"/><path d="${dDone}" class="tr-done"/>${bridges}${scene.join('')}${flies}</svg>${html}${pimHtml}`;
    };
    layout();
    let lastW = box.clientWidth;
    const ro = new ResizeObserver(() => { if (Math.abs(box.clientWidth - lastW) > 4) { lastW = box.clientWidth; layout(); } });
    ro.observe(box);
    cleanupRo = () => ro.disconnect();

    const toCurrent = (smooth = true) => $('.node.current', box)?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
    $('#to-current') && ($('#to-current').onclick = () => toCurrent());
    $('#gifts-open').onclick = () => giftsModal();
    bindGiftOffer(main, () => { cleanupRo(); toCurrentFn = draw(); });
    celebrateSteps(lang, track, tr);
    bindLevelUp(main, () => { cleanupRo(); toCurrentFn = draw(); });
    $$('[data-track]', main).forEach(b => b.onclick = () => {
      if (b.dataset.track === track) return;
      s.trailTrack = { ...(s.trailTrack || {}), [lang.id]: { track: b.dataset.track, at: Date.now() } };
      store.save(); cleanupRo(); toCurrentFn = draw(); setTimeout(() => toCurrentFn(false), 60);
    });
    $$('.langs .chip', main).forEach(b => b.onclick = () => { if (switchLang(b.dataset.l)) { toast(`Учим: ${L().acc}`); cleanupRo(); draw(); } });

    box.onclick = e => {
      const c = e.target.closest('[data-chest]');
      if (c) return openChest(c.dataset.chest, tr, c);
      const n = e.target.closest('[data-node]');
      if (n) nodeSheet(tr.chapters.flatMap(ch => ch.items).find(it => it.id === n.dataset.node));
    };
    return toCurrent;
  };

  let cleanupRo = () => {}, toCurrentFn = () => {};
  toCurrentFn = draw();
  setTimeout(() => toCurrentFn(false), 60);
  return () => cleanupRo();

  // Шаги, пройденные с прошлого визита на тропу: звёзды, монетки и фанфары.
  // При первом заходе на тропу (или после обновления) уже пройденные шаги просто запоминаются без наград.
  function celebrateSteps(lang, track, tr) {
    const key = `${lang.id}:${track}`, items = tr.chapters.flatMap(ch => ch.items);
    const done = items.filter(i => i.type !== 'chest' && i.done), mark = i => `${lang.id}|${i.id}`;
    const fresh = s.trailSeen[key] ? done.filter(i => !s.trailDone[mark(i)]) : [];
    done.forEach(i => (s.trailDone[mark(i)] = 1));
    const first = !s.trailSeen[key];
    s.trailSeen[key] = 1;
    if (!fresh.length) { if (first) store.save(); return; }
    const chapterDone = tr.chapters.some(ch => ch.items.some(i => fresh.includes(i)) && ch.items.every(i => i.type === 'chest' || i.done));
    G.addCoins(fresh.length * STEP_COINS);
    toast(`${fresh.length === 1 ? 'Шаг пройден' : `Пройдено шагов: ${fresh.length}`} · +${fresh.length * STEP_COINS} монеток`, 'xp');
    fanfare(chapterDone ? 'big' : 'step');
    setTimeout(() => {
      const els = fresh.slice(-3).map(i => $(`[data-node="${CSS.escape(i.id)}"]`, main)).filter(Boolean);
      els.at(-1)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(() => {
        els.forEach(el => starShower(el, { count: chapterDone ? 34 : 22, gold: chapterDone }));
        if (chapterDone) starShower(null, { count: 50, gold: true });
        if (els.length) coinBurst(els.at(-1), Math.min(10, fresh.length * STEP_COINS));
      }, 450);
    }, 120);
  }

  function openChest(id, tr, el) {
    const it = tr.chapters.flatMap(ch => ch.items).find(x => x.id === id);
    if (!it) return;
    if (it.opened) return toast('Этот сундук уже открыт');
    if (!it.ready) return toast(`Сундук заперт: пройдите ещё ${it.need} ${plural(it.need, 'шаг', 'шага', 'шагов')} до него`);
    s.chests[id] = Date.now();
    // подарок: ещё не полученный (в золотом — редкий); если все собраны — горсть яблок сверху
    const gift = it.gift ? pickGift(s.gifts, id, it.gold) : null;
    const bonus = it.gift && !gift ? BONUS_XP : 0, coins = it.gift ? (it.gold ? GOLD_COINS : CHEST_COINS) : 0;
    if (gift) s.gifts[gift.id] = Date.now();
    el.classList.remove('ready'); el.classList.add('opening');
    el.innerHTML = chestSvg('open', 96);
    store.save();
    if (it.gift) fanfare(it.gold ? 'gold' : 'chest');
    setTimeout(() => {
      if (it.gift) { starShower(el, { count: it.gold ? 46 : 30, gold: it.gold }); if (it.gold) starShower(null, { count: 40, gold: true }); }
      if (coins) { G.addCoins(coins); coinBurst(el, Math.min(12, coins)); }
      if (it.xp + bonus) G.addXp(it.xp + bonus, it.gold ? 'золотой сундук открыт' : 'сундук открыт', 'none');
      const have = GIFTS.filter(g => s.gifts[g.id]).length;
      const next = tr.chapters.flatMap(ch => ch.items).find(x => x.type === 'chest' && x.id !== id && !x.opened && !x.ready) || null;
      modal(`<div class="chest-modal${it.gold ? ' gold' : ''}">${chestSvg('open', 150)}${it.gift ? `<p class="chest-cheer">${cheer('chest')}</p>` : ''}<h2>${it.gold ? 'Золотой сундук открыт!' : 'Сундук открыт!'}</h2>${it.xp
        ? `<p>Внутри ${it.gold ? 'двойная корзина' : 'корзина'} яблок: <b>+${it.xp + bonus} XP</b> и <b class="coin-num">${COIN} +${coins}</b> монеток. Кирпи уже уплетает яблоки за обе щеки.</p>
          ${gift ? `<div class="gift-new${gift.rare ? ' rare' : ''}">${giftIcon(gift.id, 96)}<div><span class="muted">${gift.rare ? 'Редкий подарок' : 'Подарок для Кирпи'}</span><b>${esc(gift.name)}</b><small class="muted">Собрано ${have} из ${GIFTS.length}</small></div></div>`
            : '<p class="muted">Все подарки уже собраны, поэтому в сундуке ещё горсть яблок сверху.</p>'}`
        : '<p>Этот участок вы прошли отметкой «Уже знаю», поэтому сундук пуст: яблоки, монетки и подарки дают только за слова, выученные в тренировках.</p>'}
        ${nextChestBar(next, true)}
        <div class="row-btns">${gift ? `<button class="btn" data-wear="${gift.id}">Надеть на Кирпи</button><button class="btn ghost" data-close>Дальше по тропе</button>` : '<button class="btn" data-close>Дальше по тропе</button>'}</div></div>`,
      (m, close) => { const w = $('[data-wear]', m); if (w) w.onclick = () => { close(); wear(w.dataset.wear); }; });
    }, 650);
  }

  // Шкала «до сундука»: сколько шагов осталось до ближайшего запертого сундука
  function nextChestBar(c, compact = false) {
    if (!c) return '';
    const done = c.steps - c.need;
    return `<div class="next-chest${c.gold ? ' gold' : ''}${compact ? ' compact' : ''}">${chestSvg('locked', compact ? 34 : 44)}
      <div><span>${c.gold ? 'До золотого сундука' : 'До следующего сундука'}: ещё ${c.need} ${plural(c.need, 'шаг', 'шага', 'шагов')}</span>
      <i class="pips">${Array.from({ length: c.steps }, (_, k) => `<i class="${k < done ? 'on' : ''}"></i>`).join('')}</i></div></div>`;
  }

  function wear(id) {
    s.kirpiWear = s.kirpiWear === id ? null : id;
    setMascotWear(wearSvg(s.kirpiWear));
    store.save();
    toast(s.kirpiWear ? `Кирпи надел: ${giftById(id).name}` : 'Кирпи снял подарок');
    cleanupRo(); toCurrentFn = draw();
  }

  // Коллекция подарков: полученные можно надеть, обычные — купить за монетки, редкие — только в золотых сундуках
  function giftsModal() {
    const coins = s.coins || 0;
    const cell = g => {
      const got = !!s.gifts[g.id], on = s.kirpiWear === g.id, buy = !got && !g.rare;
      const p = giftPrice(g);
      const act = got ? `data-wear="${g.id}"` : buy ? `data-buy="${g.id}"${coins < p ? ' disabled' : ''}` : 'disabled';
      return `<button class="gift-cell${got ? '' : ' locked'}${on ? ' on' : ''}${g.rare ? ' rare' : ''}" ${act} aria-pressed="${on}">
        ${giftIcon(g.id, 56)}<span>${got ? esc(g.name) : g.rare ? 'Редкий: из золотого сундука' : `${esc(g.name)}`}</span>
        ${on ? '<em>надето</em>' : buy ? `<em class="price">${COIN} ${p}</em>` : ''}</button>`;
    };
    const have = GIFTS.filter(g => s.gifts[g.id]).length;
    modal(`<div class="gifts-modal"><div class="gm-head">${mascot('happy', 96)}<div><h2>Лавка Кирпи</h2>
      <p class="muted">Собрано ${have} из ${GIFTS.length} · у вас ${COIN} <b>${coins}</b> монеток. Нажмите на подарок, чтобы надеть его или снять. Подарочки попроще стоят ${CHEAP_PRICE} монеток, обычные подарки — ${GIFT_PRICE}, а редкие лежат только в золотых сундуках.</p></div></div>
      <div class="apple-shop">${apple(1, 40)}<div><b>Яблоко для Кирпи</b><span class="muted">${canBuyApple(coins, sat()) ? `Сразу в миску, за ${COIN} ${APPLE_PRICE}` : sat().xp >= sat().goal ? 'Миска сегодня уже полная' : `Стоит ${COIN} ${APPLE_PRICE} монеток`}</span></div>
        <button class="btn small" data-apple${canBuyApple(coins, sat()) ? '' : ' disabled'}>Купить</button></div>
      <div class="gift-grid">${GIFTS.map(cell).join('')}</div><button class="btn" data-close>Готово</button></div>`,
      (m, close) => {
        $$('[data-wear]', m).forEach(b => b.onclick = () => { close(); wear(b.dataset.wear); giftsModal(); });
        $('[data-apple]', m).onclick = e => {
          if (!G.buyApple()) return toast(`Нужно ${APPLE_PRICE} монеток`);
          fanfare('step'); starShower(e.currentTarget, { count: 16 });
          toast('Кирпи хрумкает яблоко. Спасибо!', 'xp');
          close(); cleanupRo(); toCurrentFn = draw(); giftsModal();
        };
        $$('[data-buy]', m).forEach(b => b.onclick = () => {
          const g = giftById(b.dataset.buy);
          if (!G.spendCoins(giftPrice(g))) return toast(`Нужно ${giftPrice(g)} монеток`);
          s.gifts[g.id] = Date.now(); delete s.giftOfferSkip; store.save();
          fanfare('chest'); starShower(b, { count: 28, gold: true });
          toast(`Куплено: ${g.name}`, 'xp');
          close(); wear(g.id); giftsModal();
        });
      });
  }

  function nodeSheet(it) {
    if (!it) return;
    const lang = L();
    if (it.type === 'words') {
      const ws = chunkWords(lang, it.key);
      const st = w => { const x = s.words[w]; return !x ? '' : x.srs ? 'learned' : Object.keys(x.trained || {}).length ? 'learning' : 'new'; };
      modal(`<div class="node-sheet"><span class="kind">${icon('cards')} ${TYPE_NAME.words}</span><h2>${esc(it.title)}</h2>
        <p class="muted">Изучено ${it.learned} из ${it.size} · в словаре ${it.have}. Шаг пройден, когда изучено ${Math.ceil(it.size * 0.8)} слов.</p>
        <i class="bar"><i style="width:${it.progress * 100}%"></i></i>
        <ul class="chunk-words">${ws.map(w => `<li class="${st(w)}"><b>${esc(w)}</b><span>${esc(lang.DICT.get(w) || '')}</span></li>`).join('')}</ul>
        <div class="row gap"><button class="btn" id="learn">${icon('train')} ${it.done ? 'Повторить' : it.have < it.size ? 'Учить эти слова' : 'Тренировать'}</button><a class="btn ghost" href="#set-${esc(it.set)}" data-close>Весь набор</a></div></div>`,
      (el, close) => { $('#learn', el).onclick = () => {
        let n = 0; for (const w of ws) if (G.addWord(w, lang.DICT.get(w) || '', '', lang.SET_INFO[it.set]?.title || 'тропа')) n++;
        G.setFocus('trail:' + it.key);
        if (n) toast(`Добавлено ${n} ${plural(n, 'слово', 'слова', 'слов')} — тренируем только этот шаг`);
        close();
        const hasNew = ws.some(w => s.words[w] && !s.words[w].srs);
        location.hash = hasNew ? 'train-storm' : G.dueWords().length ? 'train-cards' : 'train';
      }; });
    } else if (it.type === 'text') {
      modal(`<div class="node-sheet"><span class="kind">${icon('read')} ${TYPE_NAME.text}${it.level ? ' · ' + esc(it.level) : ''}</span><h2>${esc(it.title)}</h2><p class="muted">${it.done ? 'Прочитан. Можно перечитать и добавить новые слова.' : 'Прочитайте текст до конца: незнакомые слова переводятся по клику.'}</p><div class="row gap"><a class="btn" href="#read-${esc(it.ref)}" data-close>${icon('read')} ${it.done ? 'Перечитать' : 'Читать'}</a></div></div>`);
    } else {
      modal(`<div class="node-sheet"><span class="kind">${icon('grammar')} ${TYPE_NAME.lesson}</span><h2>${esc(it.title)}</h2><p class="muted">${it.done ? 'Урок пройден.' : it.progress ? 'Урок начат, но ещё не пройден.' : 'Теория и упражнения с проверкой.'}</p><div class="row gap"><a class="btn" href="#lesson-${esc(it.ref)}" data-close>${icon('grammar')} ${it.done ? 'Повторить урок' : 'К уроку'}</a></div></div>`);
    }
  }
}
