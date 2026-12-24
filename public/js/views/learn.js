// Тексты с переводом по клику и грамматические курсы.
import { store } from '../store.js';
import { esc, $, $$, icon, toast, youtubePlayer } from '../ui.js';
import * as G from '../game.js';
import { speak, autoSpeak, hush } from '../speech.js';
import { cheer } from '../cheer.js';
import { listenBtn, bindListen } from '../listen-ex.js';
import { translateWord, translateSentence } from '../translate.js';
import { examRow } from './exam.js';
import { L, lower, splitRe, keysBar, fold, translitHtml, dirAttr } from '../lang.js';
import { KINDS, SHELVES, youtubeId } from '../materials.js';
import { openMaterialEditor, deleteMaterial } from './materials.js';
import { allTexts, sightTexts, getLv, levelChips, bindLevelChips } from './library.js';
import { textArt } from '../text-art.js';
import { loadQuiz, TEXT_XP } from '../text-quiz.js';
import { listenFirstHtml, bindListenFirst, bindQuiz } from './text-quiz.js';
import { LANDMARK_PHOTOS } from '../data/landmark-photos.js';
import { landmarkPhotoCredit } from '../landmark-photo-credit.js';
import { unmarkedWords } from '../text-known.js';
import { textTerms, termLookup } from '../text-terms.js';
import { songListen } from '../data/hit-links.js';
import * as D from '../grammar-drill.js';
import { grammarCards, grammarState } from './grammar-train.js';
import { grammarByLevel, lessonLevel, trackOf } from '../trail.js';
import { myLevel } from './placement.js';
import { citizenshipOf, grammarCourses, isCitizenshipCourse } from '../citizenship.js';

// Словоформы из упражнений → уроки (для подсказок в текстах), строится один раз на язык
const ruleCache = {};
const rules = () => (ruleCache[L().id] ||= D.ruleIndex(L().ALL_LESSONS, L().letters, L().lower));
const lessonById = id => L().ALL_LESSONS.find(l => l.id === id);

let lessonKey = null;

export { renderTexts } from './library.js';

export function renderReader(main, id) {
  const { lemma } = L();
  const t = allTexts().find(x => x.id === id) || sightTexts().find(x => x.id === id); if (!t) { location.hash = 'texts'; return; }
  if (!store.state.readTexts[t.id] && !store.state.openedTexts?.[t.id]) { (store.state.openedTexts ||= {})[t.id] = Date.now(); store.save(); }
  const vid = youtubeId(t.video) || t.yt;
  const listen = songListen(t);
  const src = /^https?:[/][/]/.test(t.source || '') ? t.source : '';
  const photo = t.sight && LANDMARK_PHOTOS[t.id];
  const wordRe = splitRe();
  const backHref = t.sight ? '#texts' : `#shelf-${t.shelf}`;
  // Текст прочитан: отметка и кнопка «Закрыть» — назад к списку текстов
  const readRow = `<div class="read-row"><p class="muted">${icon('check')} Текст прочитан</p><a class="btn ghost" id="close-text" href="${backHref}">${icon('x')} Закрыть</a></div>`;
  const paras = t.body.split(/\n\s*\n/);
  const tokenized = paras.map((p, pi) => {
    // делим на предложения, затем на слова, сохраняя пунктуацию
    return `<p data-p="${pi}">` + p.split(/(?<=[.!?؟])\s+/).map(sent => `<span class="sent">` +
      sent.split(wordRe).map((part, k) => k % 2 ? `<span class="tk" data-w="${esc(part)}">${esc(part)}</span>` : esc(part)).join('') + '</span>').join(' ') +
      ` <button class="icon-btn say-p" data-p="${pi}" aria-label="Прослушать абзац">${icon('sound')}</button></p>`;
  }).join('');
  main.innerHTML = `
  <section class="band reader-wrap">
    <a class="back" href="${backHref}">${icon('back')} ${esc(t.sight ? 'Библиотека' : SHELVES.find(x => x.id === t.shelf)?.title || 'Все материалы')}</a>
    <article class="reader">
      <div class="meta"><span class="lv">${t.level}</span> ${t.kind && t.kind !== 'text' ? `${KINDS[t.kind]} · ` : ''}${esc(t.topic || '')}${t.own ? ` · <button class="link" id="edit-mat">изменить</button> · <button class="link danger" id="del-mat">удалить</button>` : ''}</div>
      ${textArt(t)}
      ${photo ? `<figure class="landmark-photo" hidden>
        <img alt="${esc(t.ru)}" width="${photo.width}" height="${photo.height}" decoding="async">
        <figcaption class="muted">${landmarkPhotoCredit(photo, 'уменьшено для Лингвы')}</figcaption>
      </figure>` : ''}
      <h1 dir="auto">${esc(t.title)}</h1>
      ${t.titleRu ? `<p class="title-ru">${esc(t.titleRu)}</p>` : ''}
      ${listenFirstHtml(t)}
      <div id="text-open">
      ${t.note ? `<p class="text-note">${esc(t.note)}${t.link ? ` <a href="${esc(t.link.href)}" target="_blank" rel="noopener">${esc(t.link.label)}</a>` : ''}</p>` : ''}
      ${t.lesson && lessonById(t.lesson) ? `<p class="text-note"><b>Задания к тексту:</b> <a href="#lesson-${esc(t.lesson)}">${esc(lessonById(t.lesson).title)}</a></p>` : ''}
      ${listen ? `<p class="text-note listen"><b>Слушать:</b> <a href="${esc(listen.href)}" target="_blank" rel="noopener">${icon('sound')} ${esc(listen.label)} ↗</a></p>` : ''}
      ${t.summary ? `<p class="text-note"><b>О чём ${t.kind === 'song' ? 'песня' : t.kind === 'poem' ? 'стихотворение' : 'текст'}:</b> ${esc(t.summary)}</p>` : ''}
      ${t.translation ? `<details class="text-note"><summary><b>Перевод</b></summary><p style="white-space:pre-line;margin:8px 0 0">${esc(t.translation)}</p></details>` : ''}
      ${t.explain?.length ? `<details class="text-note"${t.explainOpen ? ' open' : ''}><summary><b>Пояснения</b> · ${t.explain.length}</summary><ul style="margin:8px 0 0;padding-left:18px">${t.explain.map(([w, e]) => `<li><b>${esc(w)}</b> — ${esc(e)}</li>`).join('')}</ul></details>` : ''}
      ${t.sight && t.words?.length ? `<details class="text-note"><summary><b>Слова</b> · ${t.words.length}</summary><ul style="margin:8px 0 0;padding-left:18px">${t.words.map(([w, e]) => `<li><b>${esc(w)}</b> — ${esc(e)}</li>`).join('')}</ul></details>` : ''}
      ${t.sight ? `<p class="text-note"><b>Подробнее:</b> ${t.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.title)}</a>`).join(' · ')}</p>` : ''}
      ${!t.sight && t.links?.length ? `<p class="text-note"><b>Полный текст и запись:</b> ${t.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener nofollow">${esc(l.label)}</a>`).join(' · ')}</p>` : ''}
      ${t.set && L().SET_INFO[t.set] ? `<p class="text-note"><b>Слова из ${t.kind === 'song' ? 'песни' : 'текста'}:</b> <a href="#set-${esc(t.set)}">набор «${esc(L().SET_INFO[t.set].title)}» · ${L().SETS[t.set]?.length || 0} слов</a></p>` : ''}
      ${youtubePlayer(vid, t.title)}
      ${src ? `<p class="muted small">Источник: <a href="${esc(src)}" target="_blank" rel="noopener nofollow">${esc(src.replace(/^https?:[/][/](www[.])?/, '').slice(0, 60))}</a></p>` : ''}
      <div class="legend"><span class="mine">в словаре</span><span class="known">изучено</span><span>нажмите на слово — перевод слова и всего предложения</span></div>
      ${grammarInText(t.body)}
      <div class="body" id="body"${dirAttr()}>${tokenized}</div>
      </div>
      <section class="text-quiz" id="quiz" hidden></section>
      <div class="done-row">${store.state.readTexts[t.id] ? readRow : `<button class="btn big" id="done">Я прочитал(а) текст · +${TEXT_XP} XP</button>`}</div>
    </article>
  </section>`;
  if (photo) {
    const figure = $('.landmark-photo', main);
    const illustration = $('.text-art.banner', main);
    const image = $('img', figure);
    image.addEventListener('load', () => {
      illustration?.remove();
      figure.hidden = false;
    }, { once: true });
    image.src = `./img/landmarks/${t.id}.webp`;
  }
  const body = $('#body');
  const paint = () => $$('.tk', body).forEach(el => {
    const w = G.getWord(lemma(el.dataset.w));
    el.classList.toggle('mine', !!w && !w.srs);
    el.classList.toggle('known', !!(w?.srs || w?.known));
  });
  paint();

  const terms = textTerms(t, L()); // значения слов в контексте текста: в IT-тексте stream — «поток», а не «ручей»
  const arabicSightGloss = t.sight && L().id === 'ar' ? t.gloss : null;
  const looked = new Set(); // слова, которые открывали при чтении — их «знаю» не предлагаем
  let pop;
  const closePop = () => { pop?.remove(); pop = null; $$('.tk.sel', body).forEach(x => x.classList.remove('sel')); };
  body.onclick = async e => {
    const sp = e.target.closest('.say-p');
    if (sp) return speak(paras[sp.dataset.p], store.state.rate);
    const tk = e.target.closest('.tk'); if (!tk) return;
    closePop();
    tk.classList.add('sel');
    const ctx = tk.closest('.sent').textContent.trim();
    const raw = tk.dataset.w;
    looked.add(lower(raw)); looked.add(lower(lemma(raw)));
    autoSpeak(raw, store.state.rate);
    pop = document.createElement('div');
    pop.className = 'pop';
    pop.innerHTML = `<div class="pop-head"><button class="icon-btn say">${icon('sound')}</button><b>${esc(lower(raw))}</b><button class="icon-btn close" aria-label="Закрыть">${icon('x')}</button></div><div class="pop-body muted">Ищем перевод…</div>`;
    document.body.append(pop);
    const r = tk.getBoundingClientRect();
    const place = () => {
      const w = pop.offsetWidth;
      pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
    };
    place();
    $('.close', pop).onclick = closePop;
    $('.say', pop).onclick = () => speak(raw, store.state.rate);
    const myPop = pop;
    const gloss = arabicSightGloss?.[lower(raw)];
    const hit = gloss ? { word: lemma(raw), translation: gloss } : termLookup(raw, terms, L());
    const res = hit ? { ...hit, source: 'dict' } : await translateWord(raw);
    if (pop !== myPop) return;
    // у текстов о достопримечательностях есть свой список слов — он выручает, если слова нет во встроенном словаре
    if (!res.translation && t.gloss?.[lower(raw)]) Object.assign(res, { word: res.word || lower(raw), translation: t.gloss[lower(raw)], source: 'dict' });
    if (res.word) looked.add(lower(res.word));
    const have = G.getWord(res.word);
    $('.pop-head b', pop).textContent = res.word;
    if ((L().translit || L().translitRu) && res.word) $('.pop-head b', pop).insertAdjacentHTML('afterend', translitHtml(res.word));
    $('.pop-body', pop).classList.remove('muted');
    $('.pop-body', pop).innerHTML = have
      ? `<p class="tr">${esc(have.t)}</p><p class="muted">${icon('check')} Уже в словаре · ${G.STATUS_LABEL[G.wordStatus(have)]}</p>${have.known ? '<button type="button" class="btn small ghost unknow-have">Вернуть в изучение</button>' : '<button type="button" class="btn small ghost know-have">Я это уже знаю</button>'}`
      : `${res.translation ? `<p class="tr">${esc(res.translation)}</p>` : `<p class="muted">${res.unavailable ? 'Онлайн-перевод сейчас недоступен (закончился дневной лимит бесплатного сервиса или нет связи). Впишите свой перевод или попробуйте позже:' : 'Перевода нет во встроенном словаре — впишите свой:'}</p>`}
         <form class="pop-add"><input name="t" value="${esc(res.translation)}" aria-label="Перевод" ${res.translation ? 'hidden' : 'required'}><button class="btn small">${icon('plus')} В словарь</button><button type="button" class="btn small ghost know" title="Добавить в словарь сразу изученным">Уже знаю</button>${res.translation ? '<button type="button" class="link edit">изменить</button>' : ''}</form>
         ${res.source === 'online' ? '<p class="muted small">Машинный перевод</p>' : ''}`;
    const rl = ruleLink(raw);
    if (rl) $('.pop-body', pop).insertAdjacentHTML('beforeend', rl);
    const sb = document.createElement('div');
    sb.className = 'pop-sent';
    sb.innerHTML = `<button class="link" type="button">Перевести всё предложение</button>`;
    pop.append(sb);
    $('button', sb).onclick = async () => {
      sb.innerHTML = '<p class="muted small">Переводим…</p>';
      const tr = await translateSentence(ctx);
      if (pop !== myPop) return;
      sb.innerHTML = tr ? `<p class="sent-tr">${esc(tr)}</p><p class="muted small">Машинный перевод предложения</p>` : `<p class="muted small">${store.serverAvailable ? 'Не удалось перевести — попробуйте позже.' : 'Перевод предложений работает, когда сайт открыт через сервер Лингвы.'}</p>`;
      place();
    };
    place();
    const form = $('.pop-add', pop);
    $('.know-have', pop) && ($('.know-have', pop).onclick = () => { if (G.markKnown(res.word)) { toast(`«${res.word}» — знаю, убрано из тренировок`, 'learned'); paint(); closePop(); } });
    $('.unknow-have', pop) && ($('.unknow-have', pop).onclick = () => { if (G.unmarkKnown(res.word)) { toast(`«${res.word}» снова в тренировках`); paint(); closePop(); } });
    if (form) {
      $('.know', form).onclick = () => { if (!form.t.value.trim()) { form.t.hidden = false; form.t.focus(); return; } if (G.markKnown(res.word, form.t.value, ctx, t.title)) { toast(`«${res.word}» добавлено как известное`, 'learned'); paint(); closePop(); } };
      $('.edit', form) && ($('.edit', form).onclick = () => { form.t.hidden = false; form.t.focus(); });
      form.onsubmit = ev => {
        ev.preventDefault();
        if (G.addWord(res.word, form.t.value, ctx, t.title)) { G.addXp(1); toast(`«${res.word}» добавлено в словарь`); paint(); closePop(); }
      };
    }
  };
  $('#edit-mat') && ($('#edit-mat').onclick = () => openMaterialEditor(store.state.materials[t.id], () => renderReader(main, t.id)));
  $('#del-mat') && ($('#del-mat').onclick = () => deleteMaterial(t.id, () => { location.hash = 'texts'; }));
  const outside = e => { if (pop && !e.composedPath().includes(pop) && !e.target.closest('.tk')) closePop(); };
  document.addEventListener('click', outside);
  let quiz = null;
  $('#done') && ($('#done').onclick = () => {
    store.state.readTexts[t.id] = Date.now(); G.addXp(quiz?.xp ?? TEXT_XP, 'текст прочитан');
    $('.done-row').innerHTML = readRow;
    offerKnown($('.done-row'), t, looked, paint, terms);
  });
  const listening = bindListenFirst(main, t, closePop);
  let left = false;
  loadQuiz(L().id, t).then(items => { if (!left && items) quiz = bindQuiz(main, items, listening, `${L().id}:${t.id}`); });
  return () => { left = true; closePop(); if (listening.used) hush(); document.removeEventListener('click', outside); };
}

// После чтения: слова текста, которых нет в словаре, — предложить отметить «знаю» (один раз на текст).
// Все отмечены сразу: ученик снимает галочку с незнакомых, а слова, которые он открывал при чтении, не показываем.
function offerKnown(box, t, looked, paint, terms = []) {
  const asked = (store.state.knownAsked ||= {});
  if (asked[t.id]) return;
  const list = unmarkedWords(t.body, L(), store.state.words, looked, terms);
  if (!list.length) return;
  asked[t.id] = Date.now(); store.save();
  const off = new Set();
  const el = document.createElement('div');
  el.className = 'know-offer';
  el.innerHTML = `<p><b>Остальные слова текста уже знаете?</b> Их нет в словаре: ${list.length} ${plural(list.length)}. Снимите отметку с незнакомых — остальные добавим как «знаю», в тренировки они не попадут.</p>
    <div class="ko-words"${dirAttr()}>${list.map((x, i) => `<button type="button" class="ko-w on" data-i="${i}" title="${esc(x.t)}" aria-pressed="true">${esc(x.w)}</button>`).join('')}</div>
    <div class="row gap"><button type="button" class="btn small ko-yes">${icon('check')} Знаю отмеченные · <span>${list.length}</span></button><button type="button" class="btn small ghost ko-no">Не сейчас</button></div>`;
  box.append(el);
  const count = () => { $('.ko-yes span', el).textContent = list.length - off.size; $('.ko-yes', el).disabled = off.size === list.length; };
  $('.ko-words', el).onclick = e => {
    const b = e.target.closest('.ko-w'); if (!b) return;
    const i = +b.dataset.i, on = off.has(i);
    on ? off.delete(i) : off.add(i);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    count();
  };
  $('.ko-no', el).onclick = () => el.remove();
  $('.ko-yes', el).onclick = () => {
    const n = list.filter((x, i) => !off.has(i) && G.markKnown(x.w, x.t, '', t.title)).length;
    el.remove(); paint();
    if (n) toast(`${n} ${plural(n)} — «знаю», в тренировки не попадут`, 'learned');
  };
}
const plural = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'слово' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'слова' : 'слов'; };

// Правила из уроков, которые встречаются в тексте
function grammarInText(body) {
  const found = D.rulesInText(body, rules(), L().tokenRe, L().lower).map(r => ({ ...r, l: lessonById(r.id) })).filter(r => r.l);
  if (!found.length) return '';
  const g = store.state.grammar;
  return `<div class="g-in-text"><span class="muted small">${icon('grammar')} Грамматика в тексте:</span>${found.map(r => `<a class="g-chip ${g[r.id]?.passed ? 'passed' : ''}" href="#lesson-${r.id}" title="Примеры: ${esc(r.words.join(', '))}"><b>${esc(r.l.title)}</b> <span>${esc(r.words.slice(0, 3).join(', '))}</span></a>`).join('')}</div>`;
}
// Ссылка на правило для слова в окне перевода
function ruleLink(word) {
  const id = rules().get(lower(word))?.[0], l = id && lessonById(id);
  return l ? `<p class="pop-rule">${icon('grammar')} Правило: <a href="#lesson-${l.id}">${esc(l.title)}</a></p>` : '';
}

// ---------- Грамматика ----------
// Фильтр по уровню общий с текстами: выбранная тропа (A0–A1, A2, B1, B2–C1) запоминается для каждого языка.
// Курсы идут от простого к сложному; без фильтра пройденные целиком курсы — в конце.
export function renderGrammar(main) {
  const draw = () => {
    const { COURSES, ALL_LESSONS } = L(), { g } = grammarState(), lv = getLv();
    const mine = trackOf(myLevel());
    const list = grammarByLevel(grammarCourses(L().id, COURSES), g, lv);
    const cz = citizenshipOf(L().id);
    main.innerHTML = `
  <section class="band">
    <h1>Грамматика</h1>
    <p class="lead">${L().name}: короткие уроки: объяснение по-русски и упражнения с проверкой. Урок засчитывается, если верно выполнено не меньше 70% заданий. В конце каждого курса — итоговый тест с оценкой и сертификатом.</p>
    <h2 class="sub">Практика</h2>
    <p class="muted">Пройденные уроки возвращаются на повторение через день, три дня, неделю, месяц — как изученные слова. Задания берутся из упражнений уроков.</p>
    ${grammarCards()}
    <h2 class="sub">Уроки</h2>
    ${cz ? `<a class="action cz-link" href="#citizenship">${icon('flag')}<div><b>Гражданство</b><span>Курсы, пробные тесты и тексты к экзамену на гражданство — в отдельном разделе</span></div></a>` : ''}
    ${levelChips(ALL_LESSONS.filter(l => !isCitizenshipCourse(L().id, l.course)), lv)}
    <div class="courses">${list.map(({ course: c, lessons }) => courseCard(c, lessons, g, mine)).join('') || '<div class="empty"><p>Уроков этого уровня пока нет — выберите другой уровень.</p></div>'}</div>
  </section>`;
    bindLevelChips(draw);
  };
  draw();
}

// Карточка курса со списком уроков и итоговым тестом (грамматика и раздел «Гражданство»)
export function courseCard(c, lessons, g, mine) {
  const now = Date.now(), due = l => g[l.id]?.srs && g[l.id].srs.due <= now;
  const done = lessons.filter(l => g[l.id]?.passed).length;
  const forYou = mine && trackOf(c.level) === mine && done < lessons.length;
  return `<div class="course lv-${c.level}"><div class="course-head"><span class="lv">${c.level}</span><h2>${esc(c.title)}</h2>${forYou ? '<em class="for-you">ваш уровень</em>' : ''}<span class="muted">${done} из ${lessons.length}${lessons.length < c.lessons.length ? ` · в курсе ${c.lessons.length}` : ''}</span></div>
        <i class="bar"><i style="width:${(done / lessons.length) * 100}%"></i></i>
        <ol class="lessons">${lessons.map(l => { const own = lessonLevel(l, c) !== c.level ? lessonLevel(l, c) : ''; return `<li><a href="#lesson-${l.id}" class="${g[l.id]?.passed ? 'passed' : ''}">${g[l.id]?.passed ? icon('check') : '<i class="dot"></i>'}<span>${esc(l.title)}</span>${own ? `<small class="lv-tag" title="Уровень урока">${own}</small>` : ''}${due(l) ? `<em class="due" title="Правило пора повторить">↻</em>` : ''}${g[l.id] ? `<em>${g[l.id].best}%</em>` : ''}</a></li>`; }).join('')}</ol>${examRow(c)}</div>`;
}

// Озвучка в теории урока и в заданиях: буквы и слова на изучаемом языке становятся кнопками с динамиком.
// Озвучка по нажатию есть у языков с названиями букв (L().letterNames): арабский, греческий, немецкий.
// У остальных в <b> бывает и русский текст той же азбуки, поэтому там не включаем.
const canSay = () => !!(L().tts && L().letters && L().letterNames);
// Что произнести для текста на изучаемом языке: отдельные буквы («ب», «ـبـ», «Α α», «ب ت ث») — их названиями,
// слово или слог — как написано. Текст без букв языка (русский, транскрипция «[китаб]») — null.
export function sayText(raw) {
  if (!canSay()) return null;
  const { letters, letterNames: names } = L();
  const run = String(raw).match(new RegExp(`[${letters}ـ][${letters}\\s,ـ]*`, 'g'));
  if (!run) return null;
  const text = run.join(' ').replace(/[\s,]+$/, '').trim();
  const parts = text.replace(/[ً-ْـ]/g, '').split(/[\s,]+/).filter(Boolean);
  if (parts.length && parts.every(p => p.length === 1 && names[p])) return [...new Set(parts.map(p => names[p]))].join(', ');
  return text.replace(/ـ/g, '');
}
// В тексте вопроса (уже экранированном) слова и буквы изучаемого языка становятся кнопками с озвучкой
function sayableHtml(html) {
  if (!canSay()) return html;
  return html.replace(new RegExp(`[${L().letters}ـ]+`, 'g'), m => {
    const say = sayText(m);
    return say ? `<span class="say-it" role="button" tabindex="0" title="Прослушать" data-say="${esc(say)}">${m}</span>` : m;
  });
}
function bindSay(box) {
  const go = e => { const el = e.target.closest('.say-it'); if (el) { e.preventDefault(); speak(el.dataset.say, store.state.rate); } };
  box.addEventListener('click', go);
  box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.say-it')) go(e); });
}
function sayTheory(box) {
  if (!box || !canSay()) return;
  const own = new RegExp(`^[${L().letters}\\s,ـ]+$`);
  const els = $$('b, i', box).filter(el => !el.children.length && own.test(el.textContent.trim()));
  if (!els.length) return;
  for (const el of els) {
    el.dataset.say = sayText(el.textContent.trim()) || el.textContent.trim();
    el.classList.add('say-it'); el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.title = 'Прослушать';
  }
  box.insertAdjacentHTML('afterbegin', `<p class="say-hint muted small">${icon('sound')} Нажмите на букву или слово, чтобы услышать, как оно звучит.</p>`);
  bindSay(box);
}

const norm = s => lower(s).replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();

export function renderLesson(main, id) {
  const { ALL_LESSONS } = L();
  const lesson = ALL_LESSONS.find(l => l.id === id); if (!lesson) { location.hash = 'grammar'; return; }
  const cz = isCitizenshipCourse(L().id, lesson.course), back = cz ? '#citizenship' : '#grammar';
  const order = grammarByLevel(L().COURSES.filter(c => isCitizenshipCourse(L().id, c.id) === cz)).flatMap(x => x.lessons.map(l => l.id));
  const nextL = ALL_LESSONS.find(l => l.id === order[order.indexOf(lesson.id) + 1]); // следующий — от простого к сложному
  main.innerHTML = `
  <section class="band narrow">
    <a class="back" href="${back}">${icon('back')} ${cz ? 'Гражданство' : 'Все уроки'}</a>
    <h1>${esc(lesson.title)}</h1>
    <div class="theory">${lesson.theory}</div>
    <div class="row gap"><button class="btn big" id="go">Перейти к упражнениям</button>${store.state.grammar[lesson.id] ? `<a class="btn ghost" href="#gtrain-mix.${lesson.id}">Тренировать правило</a>` : ''}</div>
    <div id="ex"></div>
  </section>`;
  $('#go').onclick = () => { $('#go').parentElement.remove(); run(); };
  sayTheory($('.theory', main));

  function run() {
    let i = 0, right = 0;
    const box = $('#ex');
    const known = G.knownForTraining();
    const step = () => {
      if (i >= lesson.exercises.length) return done();
      const ex = D.hideKnownChoices(lesson.exercises[i], known, lower);
      const options = ex.type === 'choice' ? [...ex.options] : [];
      for (let k = options.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [options[k], options[j]] = [options[j], options[k]];
      }
      const q = sayableHtml(esc(ex.q)).replace('___', '<span class="gap-fill">___</span>');
      box.innerHTML = `<div class="exercise"><div class="ex-top"><span class="muted">Задание ${i + 1} из ${lesson.exercises.length}</span></div>${ex.audio ? listenBtn() : ''}<p class="q">${q}</p>
        ${ex.type === 'choice' ? `<div class="opts row-opts">${options.map((o, k) => { const say = sayText(o); return `<button class="opt" data-v="${esc(o)}"${say ? ` data-say="${esc(say)}"` : ''}><i>${k + 1}</i>${esc(o)}</button>`; }).join('')}</div>`
          : `<form class="type-form"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ответ"><button class="btn">Проверить</button></form>${keysBar()}`}
        <div id="fb"></div></div>`;
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      bindListen(box, ex);
      const q1 = $('.q', box); if (q1) bindSay(q1);
      const check = val => {
        const answers = ex.a.split('/').map(norm);
        const exact = answers.includes(norm(val));
        // без ударений / диакритики — засчитываем, но показываем правильное написание
        const close = !exact && ex.type !== 'choice' && answers.some(a => fold(a) === fold(norm(val)));
        const ok = exact || close;
        if (ok) right++;
        G.recordAnswer(ok);
        // варианты с буквами и словами языка остаются нажимаемыми, чтобы послушать ещё раз
        $$('.opt', box).forEach(b => { if (b.dataset.say) { b.classList.add('answered'); } else b.disabled = true; if (norm(b.dataset.v) === norm(ex.a)) b.classList.add('right'); else if (b.dataset.v === val) b.classList.add('wrong'); });
        $('#ans') && ($('#ans').disabled = true);
        const gap = $('.gap-fill', box); // в вопросе без пропуска «___» подставлять нечего
        if (gap) { gap.textContent = ex.a.split('/')[0]; gap.classList.add(ok ? 'ok' : 'bad'); }
        $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'x')}<div>${close ? `Засчитано! Пишется так: <b>${esc(ex.a.split('/')[0])}</b>` : ok ? cheer('correct') : `Правильный ответ: <b>${esc(ex.a.split('/')[0])}</b>`}</div><button class="btn" id="next">Дальше</button></div>`;
        $('#next').focus();
        $('#next').onclick = () => { i++; step(); };
      };
      // нажали на вариант с буквой или словом — произносим его; после ответа такие варианты только звучат
      if (ex.type === 'choice') $('.opts', box).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; if (b.dataset.say) speak(b.dataset.say, store.state.rate); if (!b.classList.contains('answered')) check(b.dataset.v); };
      else { $('#ans').focus(); $('.type-form', box).onsubmit = e => { e.preventDefault(); if ($('#ans').value.trim() && !$('#ans').disabled) check($('#ans').value); }; }
    };
    const done = () => {
      const pct = Math.round((right / lesson.exercises.length) * 100);
      const prev = store.state.grammar[lesson.id];
      const passed = pct >= 70;
      store.state.grammar[lesson.id] = { ...prev, best: Math.max(pct, prev?.best || 0), passed: passed || !!prev?.passed, at: Date.now() };
      D.lessonDone(store.state.grammar, lesson.id, right, lesson.exercises.length);
      if (right) {
        G.planTick('grammar');
        G.addXp(right + (passed && !prev?.passed ? 15 : 0), passed && !prev?.passed ? 'урок пройден' : 'упражнения', passed ? 'done' : 'none');
      } else store.save();
      box.innerHTML = `<div class="exercise result"><h2>${passed ? 'Урок пройден' : 'Почти получилось'}</h2><p class="lead">${right} из ${lesson.exercises.length} верно (${pct}%)</p>
        <div class="row gap"><button class="btn ${passed ? 'ghost' : ''}" id="retry">Пройти ещё раз</button>${nextL ? `<a class="btn ${passed ? '' : 'ghost'}" href="#lesson-${nextL.id}">Следующий урок</a>` : ''}<a class="btn ghost" href="#gtrain-mix.${lesson.id}">Закрепить в тренировке</a><a class="btn ghost" href="${back}">К списку</a></div>${passed && !prev?.passed ? '<p class="muted small">Правило вернётся на повторение завтра — в «Тренировках» и на главной.</p>' : ''}</div>`;
      $('#retry').onclick = () => run();
    };
    step();
    document.removeEventListener('keydown', lessonKey);
    const onKey = lessonKey = e => {
      if (!box.isConnected) return document.removeEventListener('keydown', onKey);
      if (e.target.matches('input')) return;
      const n = Number(e.key); const opts = $$('.opt:not([disabled]):not(.answered)', box);
      if (n >= 1 && n <= opts.length) opts[n - 1].click();
    };
    document.addEventListener('keydown', onKey);
  }
}
