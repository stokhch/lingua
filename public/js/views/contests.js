// «Конкурсы» (#contests): кто сколько слов выучил за сегодня и за 7 дней в каждом языке.
// Страница только для владельца сайта (LINGVA_OWNER на сервере), поэтому модуль загружается, лишь когда её открывают.
import { store } from '../store.js';
import { avatarHtml } from '../avatar.js';
import { viewToggle } from './path.js';
import { esc, $, plural } from '../ui.js';
import { LANGS } from '../lang.js';

const V = { sort: 1 }; // 0 — по словам за сегодня, 1 — за 7 дней
const words = n => `${n} ${plural(n, 'слово', 'слова', 'слов')}`;

export function renderContests(main) {
  const head = `<div class="sec-head"><h1>Конкурсы</h1>${viewToggle('contests')}</div>`;
  main.innerHTML = `<section class="band">${head}<p class="muted">Загрузка…</p></section>`;
  let alive = true, data = null;

  const load = async () => {
    try {
      await store.saveNow();
      const day = new Date(); day.setHours(0, 0, 0, 0);
      const week = new Date(day); week.setDate(week.getDate() - 6);
      data = await store.api('GET', `api/contests?day=${day.getTime()}&week=${week.getTime()}`);
      if (alive) draw();
    } catch (e) {
      if (!alive) return;
      main.innerHTML = `<section class="band">${head}<div class="empty"><p>${esc(e.message)}</p><button class="btn" id="retry">Повторить</button></div></section>`;
      $('#retry').onclick = load;
    }
  };

  const board = (title, rows) => {
    const list = [...rows]
      .sort((a, b) => b.n[V.sort] - a.n[V.sort] || b.n[1 - V.sort] - a.n[1 - V.sort] || a.name.localeCompare(b.name, 'ru'));
    const sum = i => rows.reduce((s, r) => s + r.n[i], 0);
    return `<section class="band contest"><h2>${esc(title)}</h2>
      <p class="muted">Сегодня ${words(sum(0))}, за 7 дней ${words(sum(1))}.</p>
      <table class="tbl"><thead><tr><th scope="col">Ученик</th><th scope="col">Сегодня</th><th scope="col">7 дней</th></tr></thead>
      <tbody>${list.map((r, i) => `<tr><td><span class="ct-who"><i>${i + 1}</i>${avatarHtml(r, 30)}<span>${esc(r.name)}${r.hidden ? ' <small class="muted">скрыт от других</small>' : ''}</span></span></td><td>${r.n[0]}</td><td>${r.n[1]}</td></tr>`).join('')}</tbody></table></section>`;
  };

  const draw = () => {
    const { people, total } = data, idle = total - people.length;
    const ids = Object.keys(LANGS).filter(id => people.some(p => p.langs[id]));
    const all = people.map(p => ({ ...p, n: Object.values(p.langs).reduce((s, n) => [s[0] + n[0], s[1] + n[1]], [0, 0]) }));
    main.innerHTML = `<section class="band">${head}
      <p class="lead">Кто сколько слов выучил сегодня и за последние 7 дней. Эту страницу видите только вы.</p>
      <p class="muted small">Считаются слова, выученные в тренировках. Отмеченные кнопкой «Знаю» не входят.${idle ? ` Без новых слов за 7 дней: ${idle} из ${total}.` : ''}</p>
      ${people.length ? `<div class="filters"><select id="ct-sort" aria-label="Порядок"><option value="1">Первые за 7 дней</option><option value="0">Первые за сегодня</option></select></div>`
        : '<div class="empty"><p>За последние 7 дней никто не выучил новых слов.</p></div>'}
    </section>
    ${ids.map(id => board(LANGS[id].name, people.filter(p => p.langs[id]).map(p => ({ ...p, n: p.langs[id] })))).join('')}
    ${ids.length > 1 ? board('Все языки вместе', all) : ''}`;
    const sel = $('#ct-sort');
    if (sel) { sel.value = V.sort; sel.onchange = () => { V.sort = Number(sel.value); draw(); $('#ct-sort').focus(); }; }
  };
  load();
  return () => { alive = false; };
}
