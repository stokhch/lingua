// Лингвабит — соседний сайт того же автора: компьютерные технологии, как иностранный язык.
// В окне выбора языка он стоит последним под обозначением «01» и открывается в новой вкладке:
// изучаемый язык и прогресс в Лингве при этом не меняются.
export const LINGVABIT_URL = 'https://lingvabit.onrender.com/';

// «Флаг» Лингвабита: жучок Бит на бирюзовом фоне, того же размера, что и флаги языков
const BIT_FLAG = `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#0f8f7a"/>
  <g fill="none" stroke="#16302c" stroke-width="1.2" stroke-linecap="round"><path d="M13 6 11 3M17 6l2-3M9.5 11H7M20.5 11H23M10 14.5 8 16M20 14.5l2 1.5"/></g>
  <circle cx="11" cy="3" r="1.3" fill="#ffc94a"/><circle cx="19" cy="3" r="1.3" fill="#ffc94a"/>
  <ellipse cx="15" cy="11.5" rx="5.8" ry="6" fill="#3cc7a8" stroke="#16302c"/>
  <circle cx="13" cy="10" r="1" fill="#16302c"/><circle cx="17" cy="10" r="1" fill="#16302c"/><path d="M13 13q2 2 4 0" fill="none" stroke="#16302c" stroke-linecap="round"/></svg>`;

/** Карточка-ссылка для окна выбора языка */
export const lingvabitCard = () =>
  `<a class="lang-opt" href="${LINGVABIT_URL}" target="_blank" rel="noopener" title="Другой сайт — откроется в новой вкладке"><span class="lang-top"><span class="flags">${BIT_FLAG}</span><span class="code">01</span></span><b>Лингвабит</b><span class="muted">Python, Git, SQL, ИИ&nbsp;↗</span></a>`;
