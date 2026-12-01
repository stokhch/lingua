// Раздел «Гражданство»: пробные тесты, курсы подготовки и тексты в формате экзамена — для языков,
// у которых есть такие материалы (немецкий, греческий). Что входит в раздел — в ../citizenship.js.
import { esc, icon } from '../ui.js';
import { L } from '../lang.js';
import { store } from '../store.js';
import { citizenshipOf, citizenshipTexts, mockTests } from '../citizenship.js';
import { allTexts } from './library.js';
import { courseCard } from './learn.js';
import { grammarState } from './grammar-train.js';
import { trackOf } from '../trail.js';
import { myLevel } from './placement.js';

export function renderCitizenship(main) {
  const cz = citizenshipOf(L().id);
  if (!cz) {
    main.innerHTML = `<section class="band narrow"><div class="empty"><h1>Гражданство</h1><p>Для языка «${esc(L().name)}» материалов к экзамену на гражданство пока нет. Они есть для немецкого (Германия, Австрия) и греческого.</p><a class="btn" href="#grammar">К грамматике</a></div></section>`;
    return;
  }
  const { COURSES } = L(), { g } = grammarState(), mine = trackOf(myLevel());
  const byId = id => COURSES.find(c => c.id === id);
  const mocks = mockTests(L().id, COURSES);
  const texts = citizenshipTexts(L().id, allTexts());
  const read = store.state.readTexts || {};
  main.innerHTML = `
  <section class="band">
    <h1>Гражданство</h1>
    <p class="lead">${esc(cz.lead)}</p>
    ${mocks.length ? `<h2 class="sub">Пробные тесты</h2>
    <div class="cz-mocks">${mocks.map(({ lesson: l, course: c }) => `<a class="action" href="#lesson-${l.id}">${icon('trophy')}<div><b>${esc(l.title)}</b><span>${esc(c.title)}${g[l.id] ? ` · лучший результат ${g[l.id].best}%` : ''}</span></div></a>`).join('')}</div>` : ''}
    ${cz.groups.map(gr => {
      const courses = gr.courses.map(byId).filter(Boolean);
      return courses.length ? `<h2 class="sub">${esc(gr.title)}</h2><p class="muted">${esc(gr.desc)}</p>
    <div class="courses">${courses.map(c => courseCard(c, c.lessons, g, mine)).join('')}</div>` : '';
    }).join('')}
    ${texts.length ? `<h2 class="sub">Тексты в формате экзамена</h2>
    <p class="muted">${texts.length} текстов B1 с переводом: письма, объявления, диалоги устной части. Задания к ним — в уроках курсов выше. Эти тексты есть и в библиотеке.</p>
    <ol class="lessons cz-texts">${texts.map(t => `<li><a href="#read-${esc(t.id)}" class="${read[t.id] ? 'passed' : ''}">${read[t.id] ? icon('check') : '<i class="dot"></i>'}<span>${esc(t.title)}</span>${t.titleRu ? `<small class="muted">${esc(t.titleRu)}</small>` : ''}</a></li>`).join('')}</ol>` : ''}
  </section>`;
}
