// Библиотека материалов: полки (тексты для чтения, диалоги, разговорник, сказки, мудрость, культура, песни, мои),
// поиск по всем материалам и страница полки с фильтрами по уровню, формату, теме и статусу.
// Фильтр по уровню — по тропам (A0–A1, A2, B1, B2–C1), общий для главной страницы и полок, свой у каждого языка.
import { store } from '../store.js';
import { esc, $, $$, icon, plural, youtubePlayer } from '../ui.js';
import { L } from '../lang.js';
import { myLevel } from './placement.js';
import { levelRank } from '../placement.js';
import { KINDS, SHELVES, shelfOf, formatOf, wordTotal, newWordCount } from '../materials.js';
import { openMaterialEditor } from './materials.js';
import { textArt } from '../text-art.js';
import { LANDMARK_PHOTOS } from '../data/landmark-photos.js';
import { landmarkPhotoCredit } from '../landmark-photo-credit.js';
import { VIDEO_KINDS, VIDEO_GROUPS } from '../data/video-kinds.js';
import { hitLinks } from '../data/hit-links.js';
import { TRACKS, trackOf } from '../trail.js';
import { knowsWholeText } from '../game.js';

const ROW = 8; // карточек в ряду полки на главной странице библиотеки
// Полки, которые на главной странице показываются целиком, без кнопки «Все N»
const FULL_SHELVES = new Set(['songs', 'textbooks']);
// В ряду полки: до ROW непрочитанных, а прочитанные не прячутся — идут следом серыми карточками
const rowOf = sh => {
  const all = byRelevance(sh.items);
  if (FULL_SHELVES.has(sh.id)) return all;
  const done = t => textStatus(t.id) === 'done';
  return [...all.filter(t => !done(t)).slice(0, ROW), ...all.filter(done)];
};
const F = { kind: 'all', status: 'all', topic: 'all', sort: 'level', known: false };
// Тексты, где ученик заведомо знает все слова, на полках не показываем: под фильтрами — кнопка «Показать»
const knownNote = (n, shown) => n ? `<p class="muted known-hidden">${shown ? `Показаны и тексты, где вы знаете все слова: ${n}.` : `Скрыто ${n} ${plural(n, 'текст', 'текста', 'текстов')}, где вы знаете все слова.`} <button type="button" class="linklike" id="known-toggle">${shown ? 'Скрыть их' : 'Показать'}</button></p>` : '';

// ---------- фильтр по уровню (тропе) ----------
const LV_KEY = 'lingva.textLevel';
const lvSel = (() => { try { return JSON.parse(localStorage.getItem(LV_KEY)) || {}; } catch { return {}; } })();
export const getLv = () => lvSel[L().id] || 'all';
const setLv = v => { lvSel[L().id] = v; try { localStorage.setItem(LV_KEY, JSON.stringify(lvSel)); } catch { /* приватный режим */ } };
export const inLevel = (sel, level) => sel === 'all' || trackOf(level) === sel;
// Ряд кнопок «Все уровни · A0–A1 · A2 · B1 · B2–C1» с числом материалов; тропа ученика помечена «ваш»
export const levelChips = (items, sel) => {
  const mine = trackOf(myLevel());
  const tracks = TRACKS.filter(t => t.id === sel || items.some(x => trackOf(x.level) === t.id));
  if (tracks.length < 2 && sel === 'all') return '';
  const n = id => items.filter(x => inLevel(id, x.level)).length;
  return `<div class="level-filter" role="group" aria-label="Уровень">
        <button class="chip${sel === 'all' ? ' on' : ''}" data-lv="all" aria-pressed="${sel === 'all'}">Все <i>${items.length}</i></button>
        ${tracks.map(t => `<button class="chip${sel === t.id ? ' on' : ''}${t.id === mine ? ' mine' : ''}" data-lv="${t.id}" aria-pressed="${sel === t.id}"${t.id === mine ? ' title="Ваш уровень"' : ''}>${esc(t.label)}${t.id === mine ? ' <small>ваш</small>' : ''} <i>${n(t.id)}</i></button>`).join('')}
      </div>`;
};
export const bindLevelChips = draw => $$('[data-lv]').forEach(b => b.onclick = () => { setLv(b.dataset.lv); const y = scrollY; draw(); scrollTo(0, y); });
const queries = {}; // поиск запоминается для каждого языка отдельно

// Все тексты текущего языка: встроенная библиотека + свои материалы ученика (с полкой и форматом)
export const allTexts = () => [
  ...L().TEXTS.map(t => ({ ...t })),
  ...Object.values(store.state.materials || {}).map(m => ({ ...m, own: true }))
].map(t => ({ ...t, kind: formatOf(t), shelf: shelfOf(t) }));
export const textStatus = id => store.state.readTexts[id] ? 'done' : store.state.openedTexts?.[id] ? 'reading' : 'new';

// Полезные внешние ресурсы по языку (если они заданы в данных языка)
const resourcesHtml = lang => `
    <section class="band resources" id="resources">
      <h2>Полезные ресурсы</h2>
      <p class="muted">Внешние сайты для изучающих ${esc(lang.acc)}: уроки, словари, книги, новости.</p>
      ${lang.RESOURCES.map(g => `<h3>${esc(g.group)}</h3><ul class="res-list">${g.items.map(r => `<li><a href="${esc(r.href)}" target="_blank" rel="noopener">${esc(r.title)}</a><span>${esc(r.desc)}</span></li>`).join('')}</ul>`).join('')}
    </section>`;

// Видеоматериалы: фильмы и мультфильмы с озвучкой на изучаемом языке (если они заданы в данных языка)
const videoKind = {}; // выбранный фильтр по типу, для каждого языка отдельно
const videoCard = v => `<a class="video-card vk-${v.kind} lv-${v.level}" href="${esc(v.href)}" target="_blank" rel="noopener">
      <span class="video-poster" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
      <span class="video-meta"><span class="lv">${esc(v.level)}</span><span class="video-kind">${esc(VIDEO_KINDS[v.kind] || v.kind)}</span></span>
      <b>${esc(v.title)}</b>${v.ru ? `<span class="video-ru">${esc(v.ru)}</span>` : ''}
      <p>${esc(v.desc)}</p>
      <span class="video-foot">${v.studio ? `Озвучка: ${esc(v.studio)}` : esc(v.where || 'Смотреть')} ↗</span>
    </a>`;
const videosHtml = (lang, lv = 'all') => {
  const videos = lang.VIDEOS.filter(v => inLevel(lv, v.level));
  if (!videos.length) return '';
  const sel = videoKind[lang.id] || 'all';
  const kinds = Object.keys(VIDEO_KINDS).filter(k => videos.some(v => v.kind === k));
  const list = videos.filter(v => sel === 'all' || v.kind === sel);
  const count = k => videos.filter(v => v.kind === k).length;
  return `
    <section class="band videos" id="videos">
      <h2>Видеоматериалы</h2>
      <p class="muted">${esc(lang.VIDEO_INTRO || `Фильмы, сериалы и мультфильмы на ${lang.prep}.`)} Ссылки открываются на внешних сайтах.</p>
      <div class="video-filter" role="group" aria-label="Тип видео">
        <button class="chip${sel === 'all' ? ' on' : ''}" data-vk="all" aria-pressed="${sel === 'all'}">Все <i>${videos.length}</i></button>
        ${kinds.map(k => `<button class="chip${sel === k ? ' on' : ''}" data-vk="${k}" aria-pressed="${sel === k}">${esc(VIDEO_GROUPS[k])} <i>${count(k)}</i></button>`).join('')}
      </div>
      <div class="video-grid">${list.map(videoCard).join('')}</div>
      ${lang.VIDEO_CATALOGS?.length ? `<h3>Где найти ещё</h3><ul class="res-list">${lang.VIDEO_CATALOGS.map(r => `<li><a href="${esc(r.href)}" target="_blank" rel="noopener">${esc(r.title)}</a><span>${esc(r.desc)}</span></li>`).join('')}</ul>` : ''}
    </section>`;
};

// Популярные песни: карточки с годом, исполнителем, коротким рассказом, разбором фраз с переводом и ссылками.
// Песни защищены авторским правом — текст целиком не показываем, только одну-две строки и ссылки на запись.
const hitCard = (h, lang) => `<article class="hit-card lv-${h.level}" id="hit-${esc(h.id)}">
      <span class="hit-meta"><span class="lv">${esc(h.level)}</span>${h.year ? `<span class="hit-year">${h.year}</span>` : ''}</span>
      <b lang="${lang.id}">${esc(h.title)}</b>
      <span class="hit-artist" lang="${lang.id}">${esc(h.artist)}</span>
      <span class="video-ru">${esc(h.ru)}</span>
      <p>${esc(h.desc)}</p>
      <details class="hit-phrases"><summary>Фразы с переводом <i>${h.phrases.length}</i></summary>
        <ul>${h.phrases.map(f => `<li><q lang="${lang.id}">${esc(f.text)}</q><span class="hit-tr">${esc(f.tr)}</span>${f.note ? `<small>${esc(f.note)}</small>` : ''}</li>`).join('')}</ul>
      </details>
      ${h.yt ? `<details class="hit-video" name="hit-videos" data-yt="${esc(h.yt)}" data-title="${esc(`${h.artist} — ${h.title}`)}"><summary>${h.audio ? 'Слушать запись' : 'Смотреть клип'}</summary><div class="hit-player"></div></details>` : ''}
      <span class="hit-links">${hitLinks(h, lang).map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>`).join('')}</span>
    </article>`;
const hitsHtml = (lang, lv = 'all') => {
  const hits = lang.HITS.filter(h => inLevel(lv, h.level));
  const groups = (lang.HIT_GROUPS || []).map(g => ({ ...g, hits: g.hits.filter(h => inLevel(lv, h.level)) })).filter(g => g.hits.length);
  if (!hits.length && !groups.length) return '';
  return `
    <section class="band hits" id="hits">
      <h2>Популярные песни</h2>
      <p class="muted">${esc(lang.HITS_INTRO || '')} Тексты песен защищены авторским правом, поэтому здесь — только разбор названия и пары строк, а целиком песню слушайте по ссылкам.</p>
      ${hits.length ? `<div class="hit-grid">${hits.map(h => hitCard(h, lang)).join('')}</div>` : ''}
      ${groups.map(g => `<h3 id="hits-${esc(g.id)}">${esc(g.title)}</h3>
      <p class="muted">${esc(g.intro)}</p>
      <div class="hit-grid">${g.hits.map(h => hitCard(h, lang)).join('')}</div>`).join('')}
    </section>`;
};

// Литература: самые известные произведения языка — цитата в оригинале, перевод, пояснения и ссылки
const bookCard = (b, lang) => `<article class="book-card">
      <span class="book-meta"><span class="book-genre">${esc(b.genre)}</span><span>${esc(b.year)}</span></span>
      <b lang="${lang}">${esc(b.title)}</b>${b.ru && b.ru !== b.title ? `<span class="book-ru">${esc(b.ru)}</span>` : ''}
      <span class="book-author">${esc(b.author)}</span>
      <p>${esc(b.desc)}</p>
      <blockquote><q lang="${lang}">${esc(b.quote)}</q><span>${esc(b.quoteRu)}</span></blockquote>
      <p class="book-note">${esc(b.note)}</p>
      ${b.words?.length ? `<dl class="book-words">${b.words.map(([w, t]) => `<div><dt lang="${lang}">${esc(w)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>` : ''}
      ${b.read ? `<a class="book-read" href="${esc(b.read.href)}" target="_blank" rel="noopener">${icon('read')}${esc(b.read.title)} ↗</a>` : ''}
      ${b.more?.length ? `<details class="book-more"><summary>Ещё цитаты с разбором <i>${b.more.length}</i></summary>${b.more.map(m => `<blockquote><q lang="${lang}">${esc(m.q)}</q><span>${esc(m.ru)}</span><small>${esc(m.note)}</small></blockquote>`).join('')}</details>` : ''}
      <span class="book-links">${b.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>`).join('')}</span>
    </article>`;
const booksHtml = lang => `
    <section class="band books" id="books">
      <h2>Литература</h2>
      <p class="muted">${esc(lang.BOOKS_INTRO || `Известные произведения на ${lang.prep}.`)} Ссылки открываются на внешних сайтах.</p>
      <div class="book-grid">${lang.BOOKS.map(b => bookCard(b, lang.id)).join('')}</div>
    </section>`;

// Достопримечательности: самые известные места края, где говорят на языке. Карточка — короткий рассказ, слова и ссылки,
// а сам текст (10+ предложений) открывается в читалке с переводом по клику, переводом целиком и пояснениями.
// В читалку тексты попадают через sightTexts(): у них своя «полка» landmarks, на полках библиотеки они не показываются.
export const sightTexts = () => (L().LANDMARKS || []).map(s => ({ ...s, titleRu: s.ru === s.title ? '' : s.ru, topic: s.region, shelf: 'landmarks', kind: 'text', sight: true, art: s.id, gloss: Object.fromEntries((s.words || []).map(([w, t]) => [L().lower(w), t])) }));
function sightPicture(s) {
  const illustration = textArt({ art: s.id }, 'card');
  const photo = LANDMARK_PHOTOS[s.id];
  if (!photo) return illustration;
  return `<a class="sight-media" href="#read-${esc(s.id)}" aria-label="${esc(`Открыть текст «${s.ru || s.title}»`)}">
    ${illustration}
    <img class="sight-thumbnail" src="img/landmarks/thumbs/${esc(s.id)}.webp" alt="${esc(s.ru || s.title)}" width="480" height="210" loading="lazy" decoding="async">
  </a>
  <p class="sight-photo-credit muted" hidden>${landmarkPhotoCredit(photo, 'кадрировано')}</p>`;
}

const sightCard = (s, lang) => `<article class="book-card sight-card lv-${s.level}" id="sight-${esc(s.id)}">
      ${sightPicture(s)}
      <span class="book-meta"><span class="book-genre">${esc(s.region)}</span><span class="lv">${esc(s.level)}</span></span>
      <b lang="${lang}" dir="auto">${esc(s.title)}</b>${s.ru && s.ru !== s.title ? `<span class="book-ru">${esc(s.ru)}</span>` : ''}
      <p>${esc(s.desc)}</p>
      <blockquote><q lang="${lang}" dir="auto">${esc(s.body.split(/(?<=[.!?])\s+/)[0])}</q><span>${esc(s.translation.split(/(?<=[.!?])\s+/)[0])}</span></blockquote>
      ${s.words?.length ? `<dl class="book-words">${s.words.slice(0, 6).map(([w, t]) => `<div><dt lang="${lang}" dir="auto">${esc(w)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>` : ''}
      <a class="btn small sight-read" href="#read-${esc(s.id)}">${icon('read')} Читать с переводом по клику · ${s.body.split(/(?<=[.!?])\s+/).length} предл.</a>
      <span class="book-links">${s.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>`).join('')}</span>
    </article>`;
const sightsHtml = (lang, lv = 'all') => {
  const list = lang.LANDMARKS.filter(s => inLevel(lv, s.level));
  return list.length ? `
    <section class="band books sights" id="sights">
      <h2>Достопримечательности</h2>
      <p class="muted">${esc(lang.LANDMARKS_INTRO || '')} Откройте карточку — текст читается с переводом по клику, перевод целиком и пояснения раскрываются над текстом.</p>
      <div class="book-grid">${list.map(s => sightCard(s, lang.id)).join('')}</div>
    </section>` : '';
};

function statsFor(list) {
  const s = store.state, { lemma, tokenRe } = L();
  const has = k => !!s.words[k];
  return new Map(list.map(t => [t.id, { n: wordTotal(t.body, tokenRe), fresh: newWordCount(t.body, tokenRe, lemma, has) }]));
}

function card(t, st) {
  const status = textStatus(t.id), words = st.n;
  return `<a class="text-card lv-${t.level}${status === 'done' ? ' done' : ''}" href="#read-${t.id}"${status === 'done' ? ' title="Прочитано — можно перечитать"' : ''}>${textArt(t, 'thumb')}<span class="lv">${t.level}</span><b>${esc(t.title)}</b>${t.titleRu ? `<small class="title-ru">${esc(t.titleRu)}</small>` : ''}<span>${t.kind !== 'text' ? `${KINDS[t.kind] || ''} · ` : ''}${esc(t.topic || 'Без темы')} · ${words} слов · ~${Math.max(1, Math.round(words / 120))} мин</span><span class="fresh">${st.fresh ? `новых для вас слов: ${st.fresh}` : 'все слова уже в словаре'}</span>${status === 'done' ? `<em>${icon('check')} прочитано</em>` : status === 'reading' ? '<em class="reading">читаю</em>' : t.level === myLevel() ? '<em class="for-you">ваш уровень</em>' : ''}${t.own ? '<i class="own-tag">моё</i>' : ''}<p>${esc(t.body.slice(0, 110))}…</p></a>`;
}

// Порядок на полке по умолчанию. Без фильтра по уровню — сначала тексты ниже уровнем (A0 → C1), прочитанные в конце.
// С выбранным уровнем — сначала начатые и не прочитанные, ближе к уровню ученика, затем проще.
export function byRelevance(list, lv = getLv(), mineLevel = myLevel()) {
  const done = t => textStatus(t.id) === 'done' ? 1 : 0;
  const lvd = (a, b) => levelRank(a.level) - levelRank(b.level);
  if (lv === 'all') return [...list].sort((a, b) => done(a) - done(b) || lvd(a, b));
  const mine = mineLevel ? levelRank(mineLevel) : null;
  const st = t => ({ reading: 0, new: 1, done: 2 })[textStatus(t.id)];
  return [...list].sort((a, b) => st(a) - st(b)
    || (mine === null ? 0 : Math.abs(levelRank(a.level) - mine) - Math.abs(levelRank(b.level) - mine))
    || lvd(a, b));
}

const addMaterial = () => openMaterialEditor(null, m => { location.hash = 'read-' + m.id; });

// ---------- главная страница библиотеки: полки ----------
export function renderTexts(main) {
  const draw = () => {
    const every = allTexts(), lv = getLv();
    const known = new Set(every.filter(knowsWholeText).map(t => t.id));
    const shown = every.filter(t => F.known || !known.has(t.id)), all = shown.filter(t => inLevel(lv, t.level));
    const query = queries[L().id] || '';
    const q = query.trim().toLowerCase();
    const shelves = SHELVES.map(sh => ({ ...sh, items: all.filter(t => t.shelf === sh.id) })).filter(sh => sh.items.length || (sh.id === 'own' && lv === 'all'));
    const found = q ? all.filter(t => [t.title, t.titleRu, t.topic, t.body].some(x => String(x || '').toLowerCase().includes(q))) : null;
    const stats = statsFor(found || shelves.flatMap(rowOf));
    const done = every.filter(t => textStatus(t.id) === 'done').length;
    const lang = L(), hits = lv === 'all' ? lang.HITS : lang.HITS?.filter(h => inLevel(lv, h.level));
    const hitGroups = (lang.HIT_GROUPS || []).map(g => ({ ...g, hits: g.hits.filter(h => inLevel(lv, h.level)) })).filter(g => g.hits.length);
    const sights = lang.LANDMARKS?.filter(s => inLevel(lv, s.level)), videos = lang.VIDEOS?.filter(v => inLevel(lv, v.level));
    main.innerHTML = `
    <section class="band lib-head">
      <div class="toolbar"><h1>Тексты и материалы</h1><button class="btn" id="add-mat">${icon('plus')} Свой материал</button></div>
      <p class="lead">${L().name}: ${every.length} ${plural(every.length, 'материал', 'материала', 'материалов')}, прочитано ${done}. Нажимайте на незнакомые слова — появится перевод, а слово можно сразу отправить в словарь вместе с предложением. На других сайтах слова поможет собирать <a href="#extension">расширение для браузера</a>.</p>
      <label class="search lib-search">${icon('search')}<input id="lib-q" placeholder="Поиск по названию, теме и тексту" value="${esc(query)}" aria-label="Поиск по материалам"></label>
      ${levelChips(shown, lv)}
      ${knownNote(known.size, F.known)}
      <nav class="shelf-chips" aria-label="Полки">${shelves.map(sh => `<a class="chip" href="#shelf-${sh.id}">${icon(sh.icon)}${esc(sh.title)} <i>${sh.items.length}</i></a>`).join('')}<a class="chip" href="#shelf-all">Все материалы <i>${all.length}</i></a>${hits?.length ? `<button class="chip" id="to-hits">Популярные песни <i>${hits.length}</i></button>` : ''}${hitGroups.map(g => `<button class="chip to-hit-group" data-g="${esc(g.id)}">${esc(g.title)} <i>${g.hits.length}</i></button>`).join('')}${L().BOOKS ? `<button class="chip" id="to-books">Литература <i>${L().BOOKS.length}</i></button>` : ''}${sights?.length ? `<button class="chip" id="to-sights">Достопримечательности <i>${sights.length}</i></button>` : ''}${videos?.length ? `<button class="chip" id="to-videos">Видеоматериалы <i>${videos.length}</i></button>` : ''}${L().RESOURCES ? `<button class="chip" id="to-resources">Полезные ресурсы <i>${L().RESOURCES.length}</i></button>` : ''}</nav>
    </section>
    ${found ? `<section class="band"><h2>Найдено: ${found.length}</h2><div class="texts">${byRelevance(found).map(t => card(t, stats.get(t.id))).join('') || '<div class="empty"><p>Ничего не найдено.</p></div>'}</div></section>`
      : shelves.map(sh => {
        const items = rowOf(sh);
        const read = sh.items.filter(t => textStatus(t.id) === 'done').length;
        return `<section class="band shelf" id="sh-${sh.id}">
          <div class="shelf-head">${icon(sh.icon)}<div><h2><a href="#shelf-${sh.id}">${esc(sh.title)}</a></h2><p class="muted">${esc(sh.desc)}${sh.items.length ? ` · прочитано ${read} из ${sh.items.length}` : ''}</p></div>${items.length < sh.items.length ? `<a class="btn ghost small" href="#shelf-${sh.id}">Все ${sh.items.length} ${icon('back', 'flip')}</a>` : ''}</div>
          <div class="shelf-row">${items.map(t => card(t, stats.get(t.id))).join('')}${sh.id === 'own' ? `<button class="text-card add-card" id="add-own">${icon('plus')}<b>Добавить свой материал</b><span>Текст статьи, песню, субтитры или видео с YouTube</span></button>` : ''}</div>
        </section>`;
      }).join('')}
    ${!found && !shelves.length ? `<section class="band"><div class="empty"><p>Материалов этого уровня пока нет — выберите другой уровень.</p></div></section>` : ''}
    ${!found && L().HITS ? hitsHtml(L(), lv) : ''}
    ${!found && L().BOOKS ? booksHtml(L()) : ''}
    ${!found && L().LANDMARKS ? sightsHtml(L(), lv) : ''}
    ${!found && L().VIDEOS ? videosHtml(L(), lv) : ''}
    ${L().RESOURCES ? resourcesHtml(L()) : ''}`;
    $('#add-mat').onclick = addMaterial;
    $('#to-resources') && ($('#to-resources').onclick = () => $('#resources')?.scrollIntoView({ behavior: 'smooth' }));
    $('#to-videos') && ($('#to-videos').onclick = () => $('#videos')?.scrollIntoView({ behavior: 'smooth' }));
    $('#to-books') && ($('#to-books').onclick = () => $('#books')?.scrollIntoView({ behavior: 'smooth' }));
    $('#to-sights') && ($('#to-sights').onclick = () => $('#sights')?.scrollIntoView({ behavior: 'smooth' }));
    $$('.sight-thumbnail', main).forEach(image => {
      const link = image.parentElement;
      const show = () => {
        link.classList.add('has-photo');
        link.nextElementSibling.hidden = false;
      };
      if (image.complete && image.naturalWidth) show();
      else image.addEventListener('load', show, { once: true });
    });
    $('#to-hits') && ($('#to-hits').onclick = () => $('#hits')?.scrollIntoView({ behavior: 'smooth' }));
    $$('.to-hit-group').forEach(b => { b.onclick = () => document.getElementById(`hits-${b.dataset.g}`)?.scrollIntoView({ behavior: 'smooth' }); });
    $$('.hit-video', main).forEach(details => {
      const player = $('.hit-player', details);
      details.ontoggle = () => { player.innerHTML = details.open ? youtubePlayer(details.dataset.yt, details.dataset.title) : ''; };
    });
    $$('[data-vk]').forEach(b => b.onclick = () => { videoKind[L().id] = b.dataset.vk; const y = scrollY; draw(); scrollTo(0, y); });
    $('#add-own') && ($('#add-own').onclick = addMaterial);
    bindLevelChips(draw);
    $('#known-toggle') && ($('#known-toggle').onclick = () => { F.known = !F.known; const y = scrollY; draw(); scrollTo(0, y); });
    const inp = $('#lib-q');
    inp.oninput = () => { queries[L().id] = inp.value; const pos = inp.selectionStart; draw(); const n = $('#lib-q'); n.focus(); n.setSelectionRange(pos, pos); };
  };
  draw();
}

// ---------- страница полки ----------
export function renderShelf(main, id) {
  const shelf = id === 'all' ? { id: 'all', title: 'Все материалы', desc: 'Все полки вместе', icon: 'read' } : SHELVES.find(s => s.id === id);
  if (!shelf) { location.hash = 'texts'; return; }
  const draw = () => {
    const all = allTexts().filter(t => id === 'all' || t.shelf === id), lv = getLv();
    const topics = [...new Set(all.map(t => t.topic).filter(Boolean))].sort();
    const kinds = [...new Set(all.map(t => t.kind))];
    for (const [k, vals] of [['topic', topics], ['kind', kinds]]) if (F[k] !== 'all' && !vals.includes(F[k])) F[k] = 'all';
    const stats = statsFor(all);
    const share = t => stats.get(t.id).fresh / Math.max(1, stats.get(t.id).n);
    const sorters = {
      level: (a, b) => levelRank(a.level) - levelRank(b.level),
      fresh: (a, b) => share(a) - share(b),
      recent: (a, b) => (b.added || 0) - (a.added || 0),
      short: (a, b) => stats.get(a.id).n - stats.get(b.id).n
    };
    const known = new Set(all.filter(knowsWholeText).map(t => t.id));
    const shown = all.filter(t => F.known || !known.has(t.id));
    const list = shown.filter(t => inLevel(lv, t.level) && (F.kind === 'all' || t.kind === F.kind)
      && (F.topic === 'all' || t.topic === F.topic) && (F.status === 'all' || textStatus(t.id) === F.status)).sort(sorters[F.sort] || sorters.level);
    const sel = (key, opts) => opts.length > 2 || key === 'status' || key === 'sort' ? `<select data-f="${key}" aria-label="Фильтр">${opts.map(([v, t]) => `<option value="${esc(v)}" ${F[key] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : '';
    const read = all.filter(t => textStatus(t.id) === 'done').length;
    main.innerHTML = `
    <section class="band">
      <a class="back" href="#texts">${icon('back')} Все полки</a>
      <div class="toolbar"><h1>${esc(shelf.title)}</h1>${id === 'own' ? `<button class="btn" id="add-mat">${icon('plus')} Свой материал</button>` : ''}</div>
      <p class="lead">${esc(shelf.desc)} · ${all.length} ${plural(all.length, 'материал', 'материала', 'материалов')}, прочитано ${read}</p>
      ${all.length ? `<i class="bar shelf-bar"><i style="width:${Math.round((read / all.length) * 100)}%"></i></i>` : ''}
      ${levelChips(shown, lv)}
      <div class="filters">
        ${sel('kind', [['all', 'Любой формат'], ...kinds.map(k => [k, KINDS[k] || k])])}
        ${sel('topic', [['all', 'Все темы'], ...topics.map(t => [t, t])])}
        ${sel('status', [['all', 'Любой статус'], ['new', 'Не начаты'], ['reading', 'Читаю'], ['done', 'Прочитаны']])}
        ${sel('sort', [['level', 'Сначала проще'], ['fresh', 'Меньше новых слов'], ['short', 'Сначала короткие'], ['recent', 'Недавно добавленные']])}
      </div>
      ${knownNote(known.size, F.known)}
      <div class="texts">${list.map(t => card(t, stats.get(t.id))).join('') || `<div class="empty"><p>${id === 'own' && !all.length ? 'Своих материалов пока нет. Вставьте текст статьи, песни или субтитры — и читайте с переводом по клику.' : 'Ничего не найдено — попробуйте другие фильтры.'}</p>${id === 'own' && !all.length ? '<button class="btn" id="add-mat2">Добавить материал</button>' : ''}</div>`}</div>
    </section>`;
    $$('[data-f]').forEach(x => x.onchange = () => { F[x.dataset.f] = x.value; draw(); });
    $('#known-toggle') && ($('#known-toggle').onclick = () => { F.known = !F.known; draw(); });
    bindLevelChips(draw);
    $('#add-mat') && ($('#add-mat').onclick = addMaterial);
    $('#add-mat2') && ($('#add-mat2').onclick = addMaterial);
  };
  draw();
}
