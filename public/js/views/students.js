// «Все ученики»: прогресс всех зарегистрированных пользователей — имя, звание, уровень, опыт, стрик и языки.
// E-mail не показывается; скрыть себя можно в профиле.
import { store } from '../store.js';
import { avatarHtml } from '../avatar.js';
import { esc, $, $$, icon, plural } from '../ui.js';
import * as G from '../game.js';
import { LANGS } from '../lang.js';
import { rankFor } from '../ranks.js';
import { reqButton, bindReqButtons } from '../friendreq.js';

const V = { sort: 'xp', period: 'week', lang: 'all', q: '' };
const SORTS = [['xp', 'Опыт'], ['known', 'Выучено слов'], ['words', 'Слов в словарях'], ['streak', 'Дней подряд']];
const PERIODS = [['day', 'За день'], ['week', 'За неделю'], ['month', 'За месяц'], ['all', 'За всё время']];
const AT = { day: 0, week: 1, month: 2 };
const langOf = (s, id) => s.langs.find(l => l.id === id);
// Занимался языком: есть слова, прочитанные тексты или уровень. Просто выбранный в шапке язык не считается.
export const studies = (s, id) => { const l = langOf(s, id); return !!l && !!(l.words || l.texts || l.level); };
// Показатель ученика по выбранному языку (или по всем) за период: опыт, выученные или добавленные слова
export function metric(s, { sort, period, lang }) {
  if (sort === 'streak') return s.streak;
  const one = lang !== 'all', i = AT[period];
  if (sort === 'xp' && !one) return i === undefined ? s.xp : s.x[i];
  const of = l => (sort === 'xp' ? l.x?.[i ?? 3] : i === undefined ? l[sort] : l[sort === 'known' ? 'k' : 'a']?.[i]) || 0;
  return one ? of(langOf(s, lang)) : s.langs.reduce((n, l) => n + of(l), 0);
}
// Список для выбранного языка: только кто им занимается, а порядок — по показателю
export function studentsView(all, v) {
  const text = v.q.trim().toLowerCase(), week = { sort: 'xp', period: 'week', lang: v.lang };
  return all.filter(s => (v.lang === 'all' || studies(s, v.lang)) && (!text || s.name.toLowerCase().includes(text)))
    .sort((a, b) => metric(b, v) - metric(a, v) || metric(b, week) - metric(a, week) || b.xp - a.xp);
}
const ago = d => { if (!d) return 'ещё не занимался(-ась)'; const days = Math.round((Date.parse(G.today()) - Date.parse(d)) / 86400000); return days <= 0 ? 'занимался(-ась) сегодня' : days === 1 ? 'вчера' : `${days} ${plural(days, 'день', 'дня', 'дней')} назад`; };

export function renderStudents(main) {
  const head = `<a class="back" href="#friends">${icon('back')} Друзья и дуэли</a><h1>Все ученики</h1>`;
  if (!store.serverAvailable) { main.innerHTML = `<section class="band">${head}<div class="empty"><p>Список учеников доступен, когда Лингва работает с сервером.</p></div></section>`; return; }
  main.innerHTML = `<section class="band">${head}<p class="muted">Загрузка…</p></section>`;
  let alive = true, data = null;
  const load = async () => {
    try { if (store.mode === 'server') await store.saveNow(); const day = new Date(); day.setHours(0, 0, 0, 0);
      data = await store.api('GET', `api/students?date=${G.today()}&day=${day.getTime()}`); if (alive) draw(); }
    catch (e) { if (alive) { main.innerHTML = `<section class="band">${head}<div class="empty"><p>${esc(e.message)}</p><button class="btn" id="retry">Повторить</button></div></section>`; $('#retry').onclick = load; } }
  };

  const draw = () => {
    const all = data.students, me = all.find(s => s.me);
    const langs = [...new Set(all.flatMap(s => s.langs.map(l => l.id).filter(id => studies(s, id))))].filter(id => LANGS[id]);
    if (V.lang !== 'all' && !langs.includes(V.lang)) V.lang = 'all';
    const one = V.lang !== 'all', name = one ? LANGS[V.lang].name : '';
    const list = studentsView(all, V), learners = one ? all.filter(s => studies(s, V.lang)).length : 0;
    const active = all.filter(s => s.week > 0).length;
    const words = n => `${n} ${plural(n, 'слово', 'слова', 'слов')}`;
    // В главном столбце — то, по чему отсортировано (на телефоне виден только он)
    const value = s => { const n = metric(s, V); return V.sort === 'xp' ? `${n} XP` : V.sort === 'streak' ? `${n} ${plural(n, 'день', 'дня', 'дней')}` : words(n); };
    const sortName = (v, t) => (v !== 'words' ? t : V.period !== 'all' ? 'Добавлено слов' : one ? 'Слов в словаре' : t);
    const what = `${sortName(...SORTS.find(([v]) => v === V.sort))}${V.sort === 'streak' ? '' : ' ' + PERIODS.find(([v]) => v === V.period)[1].toLowerCase()}`;
    const select = (v, label, list) => `<select data-v="${v}" aria-label="${label}">${list.map(([id, t]) => `<option value="${id}" ${V[v] === id ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    main.innerHTML = `
    <section class="band">
      ${head}
      <p class="lead">${data.total} ${plural(data.total, 'ученик', 'ученика', 'учеников')} в Лингве, на этой неделе ${plural(active, 'занимался', 'занимались', 'занимались')} ${active}. Видны только имена и учебные успехи — без e-mail.</p>
      ${store.mode === 'server' ? '<p class="muted small">Нажмите «В друзья», чтобы отправить запрос: дружба начнётся, когда ученик его примет.</p>' : ''}
      ${me?.hidden ? `<p class="note">Вы скрыты от других учеников: этот список видят без вас. <a href="#profile">Изменить в профиле</a></p>` : store.mode === 'server' ? `<p class="muted small">Не хотите быть в списке? Скройте себя в <a href="#profile">профиле</a>.</p>` : ''}
      <div class="filters">
        <label class="search">${icon('search')}<input id="st-q" placeholder="Поиск по имени" value="${esc(V.q)}" aria-label="Поиск по имени"></label>
        ${select('sort', 'Показатель', SORTS.map(([v, t]) => [v, sortName(v, t)]))}
        ${V.sort === 'streak' ? '' : select('period', 'Период', PERIODS)}
        ${langs.length > 1 ? select('lang', 'Язык', [['all', 'Все языки'], ...langs.map(id => [id, LANGS[id].name])]) : ''}
      </div>
      ${one ? `<p class="muted">${esc(name)}: ${learners} ${plural(learners, 'ученик', 'ученика', 'учеников')} из ${all.length}. ${V.sort === 'streak' ? 'Дни подряд — общие для всех языков.' : 'Числа — только по этому языку.'}</p>` : ''}
      ${list.length ? `<ol class="leaders students">${list.map((s, i) => `<li class="${s.me ? 'me' : ''}"><span class="pos">${i + 1}</span>
        <div class="fr-name fr-who">${avatarHtml(s, 36)}<div><b>${esc(s.name)}${s.me ? ' (вы)' : ''}</b><span>${esc(rankFor(s.level).title)} · ур. ${s.level} · ${ago(s.active)}</span>
          <span class="st-langs">${(one ? [langOf(s, V.lang)] : s.langs).map(l => `<i title="${esc(LANGS[l.id]?.name || l.id)}: ${l.words} ${plural(l.words, 'слово', 'слова', 'слов')}, выучено ${l.known}, текстов ${l.texts}">${esc(LANGS[l.id]?.code || l.id)}${l.level ? ' ' + esc(l.level) : ''} · ${l.words} ${plural(l.words, 'слово', 'слова', 'слов')}</i>`).join('')}</span>
          ${s.pid ? `<span class="st-act">${reqButton(s.rel, s.pid, s.name)}</span>` : ''}</div></div>
        <span title="Дней подряд (рекорд ${s.best})">${icon('fire')}${s.streak}</span>
        <span class="num" title="${what}${one && V.sort !== 'streak' ? `: ${esc(name)}` : ''}">${value(s)}</span>
        ${one ? `<span class="num total" title="Выучено слов: ${esc(name)}">${langOf(s, V.lang).known} выуч.</span>` : `<span class="num total" title="Опыт всего">${s.xp}</span>`}</li>`).join('')}</ol>`
        : '<div class="empty"><p>Никого не найдено.</p></div>'}
      ${data.total > all.length ? `<p class="muted small">Показаны первые ${all.length} по опыту за неделю.</p>` : ''}
    </section>`;
    bindReqButtons(main, (pid, rel) => { const s = all.find(x => x.pid === pid); if (s) { s.rel = rel; draw(); } });
    $$('[data-v]').forEach(x => x.onchange = () => { V[x.dataset.v] = x.value; draw(); $(`[data-v="${x.dataset.v}"]`)?.focus(); });
    const inp = $('#st-q');
    inp.oninput = () => { V.q = inp.value; const pos = inp.selectionStart; draw(); const n = $('#st-q'); n.focus(); n.setSelectionRange(pos, pos); };
  };
  load();
  return () => { alive = false; };
}
