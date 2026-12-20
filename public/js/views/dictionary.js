// Личный словарь и тематические наборы слов.
import { store } from '../store.js';
import { esc, $, $$, icon, toast, plural } from '../ui.js';
import * as G from '../game.js';
import { completedPracticeModes, MODES_TO_MASTER } from '../word-practice.js';
import { speak } from '../speech.js';
import { L, lower, keysBar, translitHtml } from '../lang.js';
import { translateWord } from '../translate.js';
import { mySetsHtml, bindMySets, focusButton, bindFocusButton } from './mysets.js';

let filter = 'all', query = '';

export function renderDictionary(main) {
  const c = G.counts();
  main.innerHTML = `
  <section class="band">
    <div class="head-row"><h1>Мой словарь</h1><span class="muted">${L().name} · ${c.total} ${plural(c.total, 'слово', 'слова', 'слов')}</span></div>
    <form class="add-word" id="add" autocomplete="off">
      <input id="aw-word" placeholder="Новое слово, например: ${L().sample}" aria-label="Слово (${L().acc})" required autocapitalize="off">
      <input id="aw-tr" placeholder="Перевод" aria-label="Перевод" required>
      <button class="btn" type="submit">${icon('plus')} Добавить</button>
      ${keysBar()}<label class="aw-known"><input type="checkbox" id="aw-known"> Я уже знаю это слово — не учить заново</label><p class="hint" id="aw-hint"></p>
    </form>
    <div class="toolbar">
      <div class="chips" role="tablist">
        ${[['all', 'Все', c.total], ['new', 'Новые', c.new], ['learning', 'Изучаются', c.learning], ['mastery', 'На закреплении', c.mastery], ['learned', 'Изучены', c.learned], ['due', 'Повторить', c.due], ['known', 'Знаю', c.known]].map(([k, t, n]) => `<button class="chip ${filter === k ? 'on' : ''}" data-f="${k}">${t} <i>${n}</i></button>`).join('')}
      </div>
      <label class="search">${icon('search')}<input id="q" placeholder="Поиск" value="${esc(query)}" aria-label="Поиск по словарю"></label>
    </div>
    <p class="muted small known-tip">Слова, которые вы уже знаете, отмечайте кнопкой ${icon('check')}: они уйдут из тренировок и повторений. Передумали — нажмите ${icon('x')} у слова со статусом «Знаю», и оно вернётся в изучение. Целый набор можно отметить на странице <a href="#sets">набора</a> кнопкой «Знаю все» и так же снять отметку.</p>
    <ul class="words" id="list"></ul>
  </section>`;

  const list = $('#list');
  const draw = () => {
    const q = lower(query.trim());
    const words = G.allWords()
      .filter(w => filter === 'all' || G.wordStatus(w) === filter)
      .filter(w => !q || w.w.includes(q) || lower(w.t).includes(q))
      .sort((a, b) => b.added - a.added);
    if (!words.length) {
      list.innerHTML = `<li class="empty">${c.total ? 'Ничего не найдено.' : 'Словарь пуст. Добавьте слово выше, выберите <a href="#sets">набор</a> или нажимайте на слова в <a href="#texts">текстах</a>.'}</li>`;
      return;
    }
    list.innerHTML = words.map(w => {
      const st = G.wordStatus(w);
      const modes = w.srs ? MODES_TO_MASTER : Math.min(MODES_TO_MASTER, completedPracticeModes(w));
      const dots = Array.from({ length: MODES_TO_MASTER }, (_, i) => `<i class="${i < modes ? 'on' : ''}"></i>`).join('');
      const progress = st === 'learning' ? `${modes} из ${MODES_TO_MASTER} тренировок с двумя верными ответами` : G.STATUS_LABEL[st];
      return `<li class="word ${st}" data-w="${esc(w.w)}">
        <button class="icon-btn say" title="Произнести" aria-label="Произнести ${esc(w.w)}">${icon('sound')}</button>
        <div class="wt"><b>${esc(w.w)}</b>${translitHtml(w.w)}${w.t ? `<span>${esc(w.t)}</span>` : `<span class="no-tr muted">Перевод не найден — <button type="button" class="link set-tr">впишите свой</button></span>`}${w.ctx ? `<small>${esc(w.ctx)}</small>` : ''}</div>
        <div class="prog" title="${progress}"><span class="dots" role="img" aria-label="${progress}">${dots}</span><em>${G.STATUS_LABEL[st]}</em></div>
        ${w.known ? `<button class="icon-btn unknow" title="Вернуть в изучение" aria-label="Вернуть в изучение ${esc(w.w)}">${icon('x')}</button>` : `<button class="icon-btn know" title="Уже знаю — убрать из тренировок" aria-label="Уже знаю ${esc(w.w)}">${icon('check')}</button>`}
        <button class="icon-btn del" title="Удалить" aria-label="Удалить ${esc(w.w)}">${icon('trash')}</button>
      </li>`;
    }).join('');
  };
  draw();

  list.onclick = e => {
    const li = e.target.closest('[data-w]'); if (!li) return;
    if (e.target.closest('.say')) speak(li.dataset.w, store.state.rate);
    if (e.target.closest('.set-tr')) {
      const span = e.target.closest('.no-tr');
      span.innerHTML = `<form class="tr-fix row gap"><input name="t" required aria-label="Перевод ${esc(li.dataset.w)}" placeholder="Перевод"><button class="btn small">Сохранить</button></form>`;
      const f = $('form', span); f.t.focus();
      f.onsubmit = ev => { ev.preventDefault(); const t = f.t.value.trim(); if (t) { G.updateWord(li.dataset.w, { t }); draw(); } };
      return;
    }
    if (e.target.closest('.know') && G.markKnown(li.dataset.w)) { toast(`«${li.dataset.w}» — знаю, убрано из тренировок`, 'learned'); renderDictionary(main); return; }
    if (e.target.closest('.unknow') && G.unmarkKnown(li.dataset.w)) { toast(`«${li.dataset.w}» снова в тренировках`); renderDictionary(main); return; }
    if (e.target.closest('.del')) { const w = li.dataset.w; const saved = store.state.words[w]; G.removeWord(w); draw(); toastUndo(w, saved, draw); }
  };
  $$('.chip').forEach(b => b.onclick = () => { filter = b.dataset.f; $$('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#q').oninput = e => { query = e.target.value; draw(); };

  let t;
  $('#aw-word').oninput = e => {
    clearTimeout(t);
    const v = e.target.value.trim();
    t = setTimeout(async () => {
      if (!v) return ($('#aw-hint').textContent = '');
      const r = await translateWord(v);
      if (r.translation && !$('#aw-tr').value) $('#aw-tr').value = r.translation;
      $('#aw-hint').textContent = G.hasWord(r.word) ? 'Это слово уже есть в словаре.' : r.translation ? `Подсказка: ${r.translation}` : '';
    }, 300);
  };
  $('#add').onsubmit = e => {
    e.preventDefault();
    const w = $('#aw-word').value, tr = $('#aw-tr').value, known = $('#aw-known').checked;
    if (G.addWord(w, tr, '', 'вручную')) { if (known) G.markKnown(w); toast(known ? `«${w.trim()}» добавлено как известное` : `«${w.trim()}» добавлено`); e.target.reset(); $('#aw-hint').textContent = ''; renderDictionary(main); $('#aw-word').focus(); }
    else $('#aw-hint').textContent = G.hasWord(w) ? 'Это слово уже есть в словаре.' : 'Заполните слово и перевод.';
  };
}

function toastUndo(w, saved, redraw) {
  const el = document.createElement('div');
  el.className = 'undo';
  el.innerHTML = `<span>«${esc(w)}» удалено</span><button class="btn small">Вернуть</button>`;
  document.body.append(el);
  const timer = setTimeout(() => el.remove(), 5000);
  el.querySelector('button').onclick = () => { store.state.words[w] = saved; store.save(); clearTimeout(timer); el.remove(); redraw(); };
}

export function renderSets(main) {
  main.innerHTML = `
  <section class="band">
    <h1>Наборы слов</h1>
    <p class="lead">${L().name}: готовые подборки слов и ваши наборы. После добавления слов можно сразу начать тренировки по выбранному набору.</p>
    ${mySetsHtml()}
    <div class="sets">${Object.entries(L().SET_INFO).map(([id, s]) => {
      const words = L().SETS[id] || []; const have = words.filter(w => G.hasWord(w)).length;
      return `<a class="set-card ${id}" href="#set-${id}"><b>${s.title}</b><span>${s.desc}</span><i class="bar"><i style="width:${Math.round((have / words.length) * 100)}%"></i></i><em>${have} из ${words.length} в словаре</em></a>`;
    }).join('')}</div>
  </section>`;
  bindMySets();
}

export function renderSet(main, id) {
  const { SET_INFO, SETS, DICT } = L();
  const info = SET_INFO[id]; if (!info) { location.hash = 'sets'; return; }
  const words = SETS[id];
  const draw = () => {
    const toAdd = G.setWordsToAdd(words, DICT).size;
    const known = G.knownForTraining();
    const canTrain = words.some(w => G.getWord(w)?.t?.trim() && !known(w));
    const knownN = words.filter(G.isKnown).length, skipped = words.filter(known).length;
    const unknown = words.length - skipped;
    main.innerHTML = `
    <section class="band">
      <a class="back" href="#sets">${icon('back')} Все наборы</a>
      <div class="head-row"><h1>${info.title}</h1><div class="row gap">${unknown ? `<button class="btn ghost" id="know-all" title="Отметить все слова набора как известные и убрать их из тренировок">${icon('check')} Знаю все (${unknown})</button>` : ''}${knownN ? `<button class="btn ghost" id="unknow-all" title="Снять отметку «знаю» и вернуть слова набора в тренировки">${icon('x')} Снять «знаю» (${knownN})</button>` : ''}</div></div>
      <p class="muted small">Знакомые слова отмечайте кнопкой «Знаю»: они уйдут из тренировок и повторений. Нажмите на «знаю ×», чтобы снять отметку и вернуть слово в изучение.</p>
      <ul class="set-words">${words.map(w => `<li data-w="${esc(w)}" class="${G.hasWord(w) ? 'have' : ''}">
        <button class="icon-btn say" aria-label="Произнести">${icon('sound')}</button>
        <div><b>${esc(w)}</b>${translitHtml(w)}<span>${esc(DICT.get(w))}</span></div>
        ${G.isKnown(w) ? '<button class="btn small ghost known-mark unknow" title="Снять отметку и вернуть в тренировки">знаю ×</button>'
          : known(w) ? '<span title="Уже отмечена другая форма этого слова">Знаю (форма)</span>'
          : '<button class="btn small ghost know" title="Уже знаю это слово — убрать из тренировок">Знаю</button>'}
        <button class="icon-btn add" aria-label="${G.hasWord(w) || known(w) ? 'Уже в словаре' : 'Добавить'}" ${known(w) ? 'disabled' : ''}>${icon(G.hasWord(w) || known(w) ? 'check' : 'plus')}</button></li>`).join('')}</ul>
      <div class="set-footer">
        <button class="btn" id="add-all" type="button" ${toAdd ? '' : 'disabled'}>${icon('plus')} ${toAdd ? `Добавить все в тренировки (${toAdd})` : 'Новых слов для добавления нет'}</button>
        ${canTrain ? focusButton('set:' + id) : ''}
      </div>
    </section>`;
    bindFocusButton(main);
    $('#know-all') && ($('#know-all').onclick = () => { let n = 0; for (const w of words) if (!known(w) && G.markKnown(w, DICT.get(w), '', info.title)) n++; toast(`Отмечено «знаю»: ${n} ${plural(n, 'слово', 'слова', 'слов')}`, 'learned'); draw(); });
    $('#unknow-all') && ($('#unknow-all').onclick = () => { let n = 0; for (const w of words) if (G.unmarkKnown(w)) n++; toast(`Снова в тренировках: ${n} ${plural(n, 'слово', 'слова', 'слов')}`); draw(); });
    $('#add-all').onclick = () => {
      const n = G.addSetWords(words, DICT, info.title);
      if (!n) return draw();
      G.setFocus('set:' + id);
      toast(`Добавлено ${n} ${plural(n, 'слово', 'слова', 'слов')}${skipped ? `. Знакомых пропущено: ${skipped}` : ''}`);
      location.hash = 'train';
    };
    $('.set-words').onclick = e => {
      const li = e.target.closest('[data-w]'); if (!li) return;
      const w = li.dataset.w;
      if (e.target.closest('.say')) speak(w, store.state.rate);
      if (e.target.closest('.know') && G.markKnown(w, DICT.get(w), '', info.title)) { draw(); return; }
      if (e.target.closest('.unknow') && G.unmarkKnown(w)) { draw(); return; }
      if (e.target.closest('.add') && G.addSetWords([w], DICT, info.title)) draw();
    };
  };
  draw();
}
