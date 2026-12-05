// «Кирпи мечтает о подарке»: карточка-предложение потратить накопленные монетки (от 10) на подарок.
// Показывается на главной и на тропе; покупка сразу надевает подарок на Кирпи.
import { store } from './store.js';
import { esc, $, toast, mascot, plural, setMascotWear } from './ui.js';
import { giftOffer, giftIcon, giftPrice, wearSvg, CHEAP_PRICE } from './gifts.js';
import { COIN, starShower, ring, praise } from './fx.js';
import { fanfare } from './sfx.js';
import * as G from './game.js';

export function giftOfferCard(quiet = true) {
  const s = store.state, g = giftOffer(s), coins = s.coins || 0;
  // предложения нет — небольшой вход в лавку: сколько монеток и сколько ещё копить
  if (!g) {
    if (!quiet) return '';
    const left = CHEAP_PRICE - coins;
    return `<section class="band gift-offer quiet">${COIN}<div class="go-text"><b>Лавка Кирпи · у вас ${coins} ${plural(coins, 'монетка', 'монетки', 'монеток')}</b>
      <span>${left > 0 ? `До первого подарочка ещё ${left} ${plural(left, 'монетка', 'монетки', 'монеток')}: их дают за шаги тропы, сундуки и тренировки.` : 'Загляните: там подарки для Кирпи и яблоки.'}</span></div>
      <div class="row-btns"><button class="btn ghost" data-shop>Открыть лавку</button></div></section>`;
  }
  const p = giftPrice(g);
  return `<section class="band gift-offer" data-offer="${g.id}">
    <div class="go-pic">${mascot('happy', 72)}</div>
    <div class="go-text"><b>Накопилось ${COIN} ${s.coins} монеток!</b>
      <span>Порадуйте Кирпи подарочком: <b>${esc(g.name)}</b> за ${COIN} ${p}.</span></div>
    ${giftIcon(g.id, 64, 'go-gift')}
    <div class="row-btns"><button class="btn" data-offer-buy>Купить и надеть</button><button class="btn ghost" data-shop>Выбрать другой</button><button class="link" data-offer-skip>Потом</button></div>
  </section>`;
}

// onDone — перерисовать страницу после покупки; shop — открыть лавку
export function bindGiftOffer(root, onDone = () => {}, shop = () => {}) {
  const card = $('.gift-offer', root);
  if (!card) return;
  const s = store.state;
  const sb = $('[data-shop]', card);
  if (sb) sb.onclick = shop;
  if (!card.dataset.offer) return;
  $('[data-offer-buy]', card).onclick = e => {
    const g = giftOffer(s);
    if (!g || g.id !== card.dataset.offer) return onDone();
    if (!G.spendCoins(giftPrice(g))) return toast(`Нужно ${giftPrice(g)} монеток`);
    s.gifts ||= {};
    s.gifts[g.id] = Date.now();
    s.kirpiWear = g.id;
    delete s.giftOfferSkip;
    setMascotWear(wearSvg(g.id));
    store.save();
    fanfare('chest'); ring(e.currentTarget, { size: 200 }); starShower(e.currentTarget, { count: 28, gold: true }); praise('Подарок для Кирпи!', { tier: 'small' });
    toast(`Подарок для Кирпи: ${g.name}. Уже надел!`, 'xp');
    onDone();
  };
  $('[data-offer-skip]', card).onclick = () => {
    s.giftOfferSkip = s.coins || 0;
    store.save();
    card.remove();
  };
}
