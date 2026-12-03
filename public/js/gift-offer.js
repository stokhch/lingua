// «Кирпи мечтает о подарке»: карточка-предложение потратить накопленные монетки (от 10) на подарок.
// Показывается на главной и на тропе; покупка сразу надевает подарок на Кирпи.
import { store } from './store.js';
import { esc, $, toast, mascot, setMascotWear } from './ui.js';
import { giftOffer, giftIcon, giftPrice, wearSvg } from './gifts.js';
import { COIN, starShower } from './fx.js';
import { fanfare } from './sfx.js';
import * as G from './game.js';

export function giftOfferCard() {
  const s = store.state, g = giftOffer(s);
  if (!g) return '';
  const p = giftPrice(g);
  return `<section class="band gift-offer" data-offer="${g.id}">
    <div class="go-pic">${mascot('happy', 72)}</div>
    <div class="go-text"><b>Накопилось ${COIN} ${s.coins} монеток!</b>
      <span>Порадуйте Кирпи подарочком: <b>${esc(g.name)}</b> за ${COIN} ${p}.</span></div>
    ${giftIcon(g.id, 64, 'go-gift')}
    <div class="row-btns"><button class="btn" data-offer-buy>Купить и надеть</button><button class="btn ghost" data-offer-skip>Потом</button></div>
  </section>`;
}

// onDone — перерисовать страницу после покупки
export function bindGiftOffer(root, onDone = () => {}) {
  const card = $('.gift-offer', root);
  if (!card) return;
  const s = store.state;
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
    fanfare('chest'); starShower(e.currentTarget, { count: 28, gold: true });
    toast(`Подарок для Кирпи: ${g.name}. Уже надел!`, 'xp');
    onDone();
  };
  $('[data-offer-skip]', card).onclick = () => {
    s.giftOfferSkip = s.coins || 0;
    store.save();
    card.remove();
  };
}
