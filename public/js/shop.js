// Лавка Кирпи: одно окно, которое открывается отовсюду — монетка в шапке, кнопка на главной и на тропе.
// Подарки разложены по полкам: что можно купить прямо сейчас (кнопка «Купить за N»), на что пока копим,
// что уже есть (надеть / снять; вещи сочетаются, если не мешают друг другу) и легендарные из золотых сундуков. На каждой карточке — редкость скина. Купленный подарок Кирпи сразу надевает,
// а окно остаётся открытым и показывает, что получилось.
import { store } from './store.js';
import { esc, $, $$, toast, modal, mascot, plural, setMascotWear } from './ui.js';
import { giftById, giftIcon, giftPrice, wearSvg, wornIds, toggleWear, removedText, shopShelves, purchaseGift, rarityTag, rarityProgress, NEW_YEAR_END, STEP_COINS, CHEST_COINS } from './gifts.js';
import { APPLE_PRICE, canBuyApple, apple, satiety, pimLog } from './pim.js';
import { COIN, starShower, ring, praise } from './fx.js';
import { fanfare } from './sfx.js';
import * as G from './game.js';

const coinsWord = n => plural(n, 'монетка', 'монетки', 'монеток');
const sat = s => satiety(pimLog(s.xpLog, s.applesBought, s.goal), s.goal);
const newYearLastDay = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow',
}).format(NEW_YEAR_END - 1);

let opened = null; // одно окно лавки за раз

// onChange — перерисовать страницу под окном после покупки или переодевания
export function openShop({ onChange = () => {}, note = '' } = {}) {
  opened?.();
  const s = store.state;
  s.gifts ||= {};
  const worn = wornIds(s.kirpiWear);
  const sh = shopShelves(s), pim = sat(s), canApple = canBuyApple(sh.coins, pim);
  const card = (g, kind, cls = kind) => {
    const p = giftPrice(g), on = worn.includes(g.id);
    const need = p > sh.coins;
    const btn = kind === 'now' || kind === 'season' || kind === 'premium' ? `<button class="btn small" data-buy="${g.id}"${need ? ' disabled' : ''}>Купить за ${COIN} ${p}</button>${need ? `<span class="need">Ещё ${COIN} ${p - sh.coins}</span>` : ''}`
      : kind === 'later' ? `<span class="need">Ещё ${COIN} ${p - sh.coins}</span>`
      : kind === 'mine' ? `<button class="btn small ${on ? '' : 'ghost'}" data-wear="${g.id}">${on ? 'Снять' : 'Надеть'}</button>`
      : `<span class="need">${g.rare && g.chestOnly ? 'Из золотого сундука' : 'Из сундука Тропы'}</span>`;
    const art = g.newYear
      ? `<div class="shop-outfit" data-look="${g.id}" aria-hidden="true">${mascot('happy', 108, { outfit: wearSvg(g.id), showProp: false })}</div>`
      : giftIcon(g.id, 60);
    return `<div class="shop-card ${cls}${on ? ' on' : ''}">${art}${rarityTag(g)}<b>${esc(g.name)}</b>${on ? '<em>надето</em>' : ''}${btn}</div>`;
  };
  const shelf = (title, list, kind, hint = '') => list.length
    ? `<h3>${title}</h3>${hint ? `<p class="muted shop-hint">${hint}</p>` : ''}<div class="shop-grid">${list.map(g => card(g, kind)).join('')}</div>` : '';
  const cheapest = sh.later[0];
  // Новогодняя коллекция целиком в своём разделе: в праздник — вверху лавки, потом купленное — рядом с «Подарками Кирпи»
  const nyHave = sh.newYear.filter(g => s.gifts[g.id]).length, nyLeft = sh.newYear.length - nyHave;
  const newYear = sh.newYear.length ? `<section class="shop-new-year" aria-labelledby="shop-new-year-title">
      <div class="ny-head"><h3 id="shop-new-year-title">Новогодняя коллекция</h3>${sh.newYearOpen ? `<span class="ny-count">Собрано ${nyHave} из ${sh.newYear.length}</span>` : ''}</div>
      <p class="shop-hint">${!sh.newYearOpen ? 'Наряды с праздника остались у Кирпи.' : nyLeft ? `Наряды можно купить по ${newYearLastDay} включительно (МСК). Покупки остаются у Кирпи после праздника.` : 'Вся коллекция собрана! Наряды останутся у Кирпи и после праздника.'}</p>
      <div class="shop-grid">${sh.newYear.map(g => s.gifts[g.id] ? card(g, 'mine', 'season') : card(g, 'season')).join('')}</div>
    </section>` : '';
  opened = modal(`<div class="shop">
    <div class="shop-head">${mascot('happy', 92)}<div>
      <h2>Лавка Кирпи</h2>
      <p class="shop-coins">У вас ${COIN} <b>${sh.coins}</b> ${coinsWord(sh.coins)}</p>
      <p class="muted">Выберите подарок и нажмите <b>«Купить»</b>: монетки спишутся, а Кирпи сразу наденет обновку.</p>
    </div></div>
    ${note ? `<div class="shop-note" role="status">${note}</div>` : ''}
    <p class="rarity-row" aria-label="Собрано скинов по редкости">${rarityProgress(s.gifts).map(r => `<span class="rarity ${r.id}">${r.many} ${r.have}/${r.total}</span>`).join('')}</p>
    ${sh.newYearOpen ? newYear : ''}
    <div class="apple-shop">${apple(1, 40)}<div><b>Яблоко для Кирпи</b><span class="muted">${canApple ? 'Сразу в миску, если Кирпи голоден' : pim.xp >= pim.goal ? 'Миска сегодня уже полная' : `Нужно ${APPLE_PRICE} ${coinsWord(APPLE_PRICE)}`}</span></div>
      <button class="btn small" data-apple${canApple ? '' : ' disabled'}>Купить за ${COIN} ${APPLE_PRICE}</button></div>
    ${sh.premium.length ? `<section class="shop-premium" aria-labelledby="shop-premium-title">
      <h3 id="shop-premium-title">Особые подарки</h3>
      <div class="shop-grid">${sh.premium.map(g => card(g, 'premium')).join('')}</div>
    </section>` : ''}
    ${sh.now.length ? shelf('Можно купить сейчас', sh.now, 'now')
      : (sh.newYearOpen && nyLeft) || (!cheapest && sh.premium.length) ? '' : `<p class="shop-empty">${cheapest ? `На подарок пока не хватает: самый недорогой стоит ${COIN} ${giftPrice(cheapest)}, нужно ещё ${giftPrice(cheapest) - sh.coins} ${coinsWord(giftPrice(cheapest) - sh.coins)}.` : 'Все подарки из лавки уже у Кирпи!'}</p>`}
    ${shelf('Копим монетки', sh.later, 'later')}
    ${shelf('Подарки Кирпи', sh.mine, 'mine', 'Вещи можно сочетать: шапку, очки, украшение на шею и наряд. Если вещь мешает другой, та снимется сама.')}
    ${sh.newYearOpen ? '' : newYear}
    ${shelf('Только из сундуков', sh.chest, 'trail-only')}
    ${shelf('Легендарные', sh.rare, 'rare', 'В основном выпадают из золотых сундуков Тропы.')}
    <p class="muted shop-hint">Где взять монетки: +${STEP_COINS} за каждый шаг тропы, +${CHEST_COINS} и больше за сундук, +1–3 за тренировку.</p>
    <div class="row-btns"><a class="btn ghost" href="#path" data-close>На тропу</a><button class="btn" data-close>Готово</button></div>
  </div>`, (m, close) => {
    const reopen = note => { close(); onChange(); openShop({ onChange, note }); };
    $$('[data-buy]', m).forEach(b => b.onclick = () => {
      const g = giftById(b.dataset.buy);
      const before = wornIds(s.kirpiWear);
      const result = purchaseGift(s, b.dataset.buy);
      if (result === 'unavailable') {
        toast(g?.newYear ? 'Новогодняя коллекция сейчас недоступна.' : 'Подарок сейчас недоступен.');
        return reopen();
      }
      if (result === 'owned') return reopen();
      if (result === 'funds') return toast(`Нужно ${giftPrice(g)} ${coinsWord(giftPrice(g))}`);
      setMascotWear(wearSvg(s.kirpiWear)); store.save();
      const removed = before.filter(id => !s.kirpiWear.includes(id));
      fanfare('chest'); ring(b, { size: 200 }); starShower(b, { count: 28, gold: true }); praise('Куплено!', { tier: 'small' });
      toast(`Куплено: ${g.name}`, 'xp');
      reopen(`${giftIcon(g.id, 44)}<span>Куплено! Кирпи уже надел <b>«${esc(g.name)}»</b>.${esc(removedText(removed))} Снять или надеть другой подарок можно ниже, ${g.newYear ? 'в разделе «Новогодняя коллекция»' : 'на полке «Подарки Кирпи»'}.</span>`);
    });
    $$('[data-wear]', m).forEach(b => b.onclick = () => {
      const g = giftById(b.dataset.wear);
      const { worn, on, removed } = toggleWear(s.kirpiWear, g.id);
      s.kirpiWear = worn;
      setMascotWear(wearSvg(s.kirpiWear)); store.save();
      reopen(on ? `${giftIcon(g.id, 44)}<span>Кирпи надел <b>«${esc(g.name)}»</b>.${esc(removedText(removed))}</span>` : `<span>Кирпи снял <b>«${esc(g.name)}»</b>.</span>`);
    });
    $('[data-apple]', m).onclick = e => {
      if (!G.buyApple()) return toast(`Нужно ${APPLE_PRICE} ${coinsWord(APPLE_PRICE)}`);
      fanfare('step'); starShower(e.currentTarget, { count: 16 });
      reopen(`${apple(1, 36)}<span>Кирпи хрумкает яблоко. Спасибо!</span>`);
    };
  });
  return opened;
}
