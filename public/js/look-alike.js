// Похожие варианты-обманки и «задания посложнее» — без DOM, чтобы покрыть тестами.
// Обманка похожа на правильный ответ по смыслу (та же тема набора, та же часть речи, близкий перевод)
// и по форме (похожее написание и длина), но не может оказаться вторым верным ответом (синонимом).
import { similarity, speechNorm } from './drill-check.js';
import { sameGroup, nearSame, politeKind } from './meaning-groups.js';

// Грубая часть речи по русскому переводу: глагол, прилагательное или прочее.
// Существительные и числительные с «глагольным» концом (мечеть, ночь, шесть) и с концом прилагательного
// (здание, животное, гостиная) — прочее; «сливочное масло» — тоже: это название предмета.
const NOT_VERB = /(ость|ости|дцать|десять|мять|чать)$|^(пять|шесть|девять|четверть|часть|власть|месть|смерть|кость|гость|кисть|шерсть|сеть|соцсеть|мечеть|кровать|мать|память|тетрадь|ночь|полночь|дочь|мелочь|речь|печь|помочь|почти|сети|соцсети|дети|гости|кости|части|новости|нефть|скатерть|прочь|коготь|ноготь|локоть|копоть|прихоть|кстати|известь|зависть|весть|область|страсть|честь|грусть|плеть|треть|пусть|горечь|эти)$/;
const VERB = /^(помочь|печь|молчать|кричать|звучать|стучать|скучать|начать|мчать|рычать|мычать|торчать|получать|отвечать|встречать|замечать|включать|выключать|изучать|обучать|поручать|вручать|печатать|мять|помять|различать|назначать|означать|обозначать|заключать|исключать|подключать|кончать|качать|скачать|приручать|размять|смять)$/;
const NOT_ADJ = /([^кгхжшщч]ие|[аое]рий|огий)$|^(животное|насекомое|мороженое|прошлое|будущее|ванная|гостиная|столовая|кондитерская|парикмахерская|примерочная|детская|прихожая|вселенная|переменная|колыбельная|прачечная|мастерская|чаевые|наличные|данные|служащий|ученый|взрослый|рабочий|герой|покой|строй|прибой|перебой)$/;
const PREP = /^(в|во|с|со|к|на|от|по|из|без|для|до|о|за)$/;
export function ruKind(t) {
  const words = String(t || '').toLowerCase().replace(/ё/g, 'е').split(/[;,(/]/)[0].trim().split(/\s+/), first = words[0] || '';
  if (/(ть|ться|ти|тись|чь|чься)$/.test(first) && (VERB.test(first) || !NOT_VERB.test(first))) return 'verb';
  if (/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(first) && first.length > 3 && !NOT_ADJ.test(first) && (words.length === 1 || PREP.test(words[1]))) return 'adj';
  return 'other';
}

// Значения перевода: «идти; ходить (пешком)» → ['идти', 'ходить']
export const meanings = t => String(t || '').toLowerCase().replace(/ё/g, 'е').replace(/\([^)]*\)/g, '')
  .split(/[;,/]/).map(x => x.trim()).filter(Boolean);
// Два перевода делят значение — такую обманку тоже можно счесть верной
export const sameMeaning = (a, b) => { const A = new Set(meanings(a)); return meanings(b).some(m => A.has(m)); };

// Разобранный перевод: значения, часть речи, смысловая группа, вид записи. Для словаря в тысячи слов считаем один раз.
const infos = new Map();
const info = t => {
  let v = infos.get(t);
  if (!v) {
    if (infos.size > 20000) infos.clear();
    const all = meanings(t);
    infos.set(t, v = { all, first: all[0] || '', kind: ruKind(t), group: ruGroup(all[0] || ''), polite: politeKind(all), name: /^[А-ЯЁ]/.test(t), form: /\((от|прош\. от|разг\. вместо|нар\. вместо) |^-/.test(t), phrase: (all[0] || '').includes(' ') });
  }
  return v;
};

const forms = new Map();
const form = s => { let v = forms.get(s); if (v === undefined) { if (forms.size > 20000) forms.clear(); forms.set(s, v = speechNorm(s)); } return v; };

// Темы слова: в каких наборах оно стоит и на каком месте. Общие наборы («core», «start», связки) и наборы песен,
// сказок и текстов — не темы. Небольшой набор (до 60 слов) — тема точнее. Соседи по набору ещё ближе:
// «север, юг, восток, запад» стоят подряд. В наборах с UNSORTED слова идут не по смыслу, соседство там случайно.
const BROAD = new Set(['core', 'start', 'connectors', 'abstract']);
const UNSORTED = new Set(['verbs2', 'adjectives2', 'abstract']);
const notTheme = id => BROAD.has(id) || /^(song|tales|text|book|hits?)[_-]|_(song|tales)$|^tales/.test(id);
export function setIndex(SETS = {}) {
  const m = new Map();
  for (const [id, words] of Object.entries(SETS)) {
    if (notTheme(id)) continue;
    const small = words.length <= 60, sorted = !UNSORTED.has(id);
    words.forEach((w, at) => (m.get(w) || m.set(w, new Map()).get(w)).set(id, { id, small, sorted, at }));
  }
  return m;
}

// Смысловые группы по русскому переводу — для всех языков: цвета, дни, месяцы, числа, родня, времена года…
const RU_GROUPS = [
  /^(красн|бел|ч[её]рн|син|голуб|зел[её]н|ж[её]лт|сер|коричнев|розов|оранжев|фиолетов|рыж|бордов)(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/, // «белка», «бельё», «сердитый» и «Сербия» — не цвета
  /^(понедельник|вторник|среда|четверг|пятница|суббота|воскресенье)$/,
  /^(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)[ья]?$/,
  /^(зима|весна|лето|осень)$/,
  /^(утро|день|вечер|ночь|полдень|полночь|сегодня|завтра|вчера|послезавтра|позавчера)$/,
  /^(ноль|один|два|три|четыре|пять|шесть|семь|восемь|девять|десять|[а-я]+надцать|двадцать|тридцать|сорок|пятьдесят|шестьдесят|семьдесят|восемьдесят|девяносто|сто|двести|триста|четыреста|пятьсот|шестьсот|семьсот|восемьсот|девятьсот|тысяча|миллион|первый|второй|третий|четв[её]ртый|пятый)$/,
  /^(мама|мать|папа|отец|брат|сестра|сын|дочь|бабушка|дедушка|дядя|т[её]тя|муж|жена|ребенок|реб[её]нок|дети|внук|внучка|родители|родитель|семья|двоюродн[а-я]+|племянни[кц][а-я]*)$/,
  /^(голова|рука|нога|глаз|ухо|нос|рот|зуб|волосы|лицо|шея|спина|живот|сердце|палец|плечо|колено|губа|язык)$/
];
const ruGroup = m => RU_GROUPS.findIndex(re => re.test(m));

// Насколько кандидат p похож на слово word: чем больше, тем лучше обманка.
// field — что видит ученик: среди переводов ('t') важнее смысл, среди слов ('w') — ещё и написание.
export function likeness(word, p, sets, field = 'w') {
  const a = form(word.w), b = form(p.w), A = info(word.t), B = info(p.t);
  const la = [...a].length, lb = [...b].length;
  let sc = (field === 't' ? 2 : Math.min(la, lb) <= 3 ? 2.5 : 4) * similarity(a, b); // написание (у коротких слов похожесть случайна)
  sc += 2 * similarity(A.first, B.first); // перевод: «бежать» — «лежать», «красный» — «красивый»
  if (A.kind === B.kind) sc += A.kind === 'other' ? 1.5 : 2.5; // та же часть речи
  else sc -= 2.5; // глагол среди существительных сразу выдаёт себя
  if (A.group >= 0 && B.group === A.group) sc += 6; // цвет к цвету, день недели к дню недели
  else if (sameGroup(A.all, B.all)) sc += 4; // «смелый» — «ленивый», «видеть» — «слышать»
  // к вежливой фразе — только вежливые фразы, лучше того же вида: пожелание к пожеланию
  if (A.polite >= 0 && B.polite >= 0) sc += A.polite === B.polite ? 7 : 5;
  else if (A.polite >= 0 || B.polite >= 0) sc -= 5;
  const sa = sets?.get(word.w), sb = sets?.get(p.w);
  if (sa && sb) { // та же тема: еда, животные, погода…; в небольшом наборе и по соседству — ещё ближе по смыслу
    let best = 0;
    for (const [id, tag] of sb) {
      const own = sa.get(id);
      if (own) best = Math.max(best, (tag.small ? 3.5 : 2.5) + (tag.sorted ? 3 * Math.max(0, 1 - Math.abs(tag.at - own.at) / 10) : 0));
    }
    sc += best;
  }
  if (word.w.includes(' ') === p.w.includes(' ')) sc += 1;
  // запись перевода тоже подсказывает: имя среди обычных слов, форма «(от …)», словосочетание среди одиночных слов
  if (A.name !== B.name) sc -= 2;
  if (A.form !== B.form) sc -= 3;
  if (field === 't' && A.phrase !== B.phrase) sc -= 0.7;
  sc -= Math.min(2, Math.abs(la - lb) / 4) * (field === 't' ? 0.3 : 1);
  if (p.own) sc += 0.5; // свои слова — заодно повторение
  return sc;
}

// n похожих обманок из pool ({ w, t, own }). field — что показываем в вариантах: 'w' или 't'.
// hard — самые похожие (почти без случайности); иначе берём из похожих со случайным разбросом.
export function lookAlike(word, pool, { n = 3, field = 't', hard = false, sets, rnd = Math.random, skip } = {}) {
  const seen = new Set([form(word[field])]), cands = [];
  for (const p of pool) {
    if (!p.w || !p.t || p.w === word.w || skip?.has(p.w)) continue;
    if (sameMeaning(word.t, p.t) || nearSame(info(word.t).all, info(p.t).all)) continue; // синоним — второй верный ответ
    const v = form(p[field]);
    if (!v || seen.has(v)) continue;
    seen.add(v);
    cands.push({ p, sc: likeness(word, p, sets, field) + rnd() * (hard ? 0.3 : 1) });
  }
  cands.sort((a, b) => b.sc - a.sc);
  // Две обманки с одним значением — «делать» и «делать (вспомогательный глагол)» — вместе только если других нет
  const out = [], spare = [];
  for (const { p } of cands) {
    if (out.length === n) break;
    (out.some(o => sameMeaning(o.t, p.t)) ? spare : out).push(p);
  }
  return [...out, ...spare].slice(0, n);
}

// ---------- задания посложнее ----------
export const HARD_SHARE = 0.2;
// Не усложняем повторение по расписанию, знакомство со словом, конструктор фраз, повтор после ошибки и произношение фраз.
export const canBeHard = s => !['review', 'intro', 'phrase'].includes(s.q) && !s.again && !(s.q === 'speak' && s.word?.phrase);
// Сколько заданий из total сделать сложнее: около 20%, хотя бы одно в тренировке от трёх заданий
export const hardCount = (total, eligible, share = HARD_SHARE) => Math.min(eligible, total >= 3 ? Math.max(1, Math.round(total * share)) : 0);

// Отмечает около 20% шагов { word, q } как сложные: step.hard и step.word.hard
export function markHard(steps, { share = HARD_SHARE, can = canBeHard, rnd = Math.random } = {}) {
  const idx = steps.map((s, k) => (can(s) ? k : -1)).filter(k => k >= 0);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  for (const k of idx.slice(0, hardCount(steps.length, idx.length, share))) {
    steps[k] = { ...steps[k], hard: true, ...(steps[k].word ? { word: { ...steps[k].word, hard: true } } : {}) };
  }
  return steps;
}

// Лишние буквы для конструктора слов: из похожих слов, которых нет в самом слове
export function decoyLetters(target, words, n = 3, rnd = Math.random) {
  const have = new Set([...target.toLowerCase()]);
  const pool = [...new Set(words.flatMap(w => [...w.toLowerCase()]).filter(ch => /\p{L}/u.test(ch) && !have.has(ch)))];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}
