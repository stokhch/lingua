// Арабское письмо для Лингвы: огласовки (харакаты), транслитерация и поиск словарной формы.
// Модуль без данных — его используют словарь (dictionary.js), lang.js и тесты.
//
// Слова в словаре хранятся с огласовками (كِتَاب), как в учебниках для начинающих. В обычных текстах
// огласовок нет (كتاب), поэтому для поиска и сравнения ответов огласовки снимаются, а формы алифа
// с хамзой (أ إ آ ٱ) и конечная ى сводятся к ا и ي.

// Огласовки, танвин, шадда, сукун, надстрочный алиф и татвиль (удлинитель линии)
const MARKS_RE = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
export const LETTERS = 'ء-غف-يً-ٰٟٱ';

export const lower = s => String(s ?? '').normalize('NFC');
// Без огласовок: كِتَابٌ → كتاب
export const bare = s => lower(s).replace(MARKS_RE, '');
// Для поиска: ещё и без различий в написании хамзы и конечной ى
export const plain = s => bare(s).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
// Для проверки ответа «почти верно»: ещё и ة = ه, ؤ ئ = ء
export const fold = s => plain(s).replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ء');

// ---------- транслитерация ----------
// Научная латиница с упрощениями, принятыми в учебниках: ʼ — хамза, ʻ — айн, ā ī ū — долгие гласные,
// точка под буквой — «твёрдые» (эмфатические) согласные. Пишем паузальную форму: без падежных окончаний.
const CONS = {
  'ء': 'ʼ', 'أ': 'ʼ', 'إ': 'ʼ', 'ؤ': 'ʼ', 'ئ': 'ʼ', 'آ': 'ʼā', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʻ', 'غ': 'gh',
  'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y'
};
const SUN = new Set([...'تثدذرزسشصضطظلن']);
const VOWEL = { 'َ': 'a', 'ُ': 'u', 'ِ': 'i' };
const TANWIN = { 'ً': 'an', 'ٌ': 'un', 'ٍ': 'in' };
const SHADDA = 'ّ', SUKUN = 'ْ', DAGGER = 'ٰ';
const isMark = ch => /[ً-ٰٟ]/.test(ch);

// Разбивает слово на буквы с их огласовками: [{ ch: 'ب', marks: 'َّ' }]
function clusters(w) {
  const out = [];
  for (const ch of lower(w).replace(/ـ/g, '')) {
    if (isMark(ch) && out.length) out[out.length - 1].marks += ch;
    else out.push({ ch, marks: '' });
  }
  return out;
}

function translitWord(w) {
  const cs = clusters(w);
  if (!cs.length) return '';
  let out = '', i = 0;
  // артикль ال: перед «солнечными» буквами л уподобляется: الشَّمْس → ash-shams, перед «лунными» — al-qamar
  if (cs.length > 2 && (cs[0].ch === 'ا' || cs[0].ch === 'ٱ') && cs[1].ch === 'ل') {
    const next = cs[2];
    if (SUN.has(next.ch) && next.ch !== 'ل' ? true : next.ch === 'ل' && next.marks.includes(SHADDA)) {
      out = 'a' + CONS[next.ch] + '-';
      next.marks = next.marks.replace(SHADDA, '');
    } else out = 'al-';
    i = 2;
  }
  for (; i < cs.length; i++) {
    const { ch, marks } = cs[i], nx = cs[i + 1], last = i === cs.length - 1;
    const v = [...marks].map(m => VOWEL[m]).find(Boolean) || '';
    const tan = [...marks].map(m => TANWIN[m]).find(Boolean) || '';
    const dbl = marks.includes(SHADDA);
    const dagger = marks.includes(DAGGER);
    // алиф: в начале слова — гласная (اِسْم → ism), после фатхи — долгое ā (уже учтено), иначе ā
    if (ch === 'ا' || ch === 'ٱ') {
      if (i === 0) { out += v || 'a'; continue; }
      if (out.endsWith('ā') || /an$/.test(out) || (last && out.endsWith('ū'))) continue; // алиф после танвина -ًا, после долгого ā и «алиф охраны» в ذَهَبُوا
      out += 'ā'; continue;
    }
    if (ch === 'ى') { if (!out.endsWith('ā')) out += 'ā'; continue; }
    if (ch === 'ة') { out += v || tan ? 't' + (v || tan) : (out.endsWith('a') ? '' : 'a'); continue; }
    if (ch === 'آ') { out += i === 0 ? 'ā' : 'ʼā'; continue; }
    if ((ch === 'أ' || ch === 'إ') && i === 0) { out += v || (ch === 'إ' ? 'i' : 'a'); continue; }
    // و и ي без своей огласовки после «своей» короткой гласной — долгие ū и ī
    if ((ch === 'و' || ch === 'ي') && !v && !tan && !dbl && !marks.includes(SUKUN) && i > 0) {
      const long = ch === 'و' ? 'u' : 'i';
      if (out.endsWith(long)) { out = out.slice(0, -1) + (long === 'u' ? 'ū' : 'ī'); continue; }
      if (!/[aiuāīū]$/.test(out) || (ch === 'و' && i === cs.length - 1 && out.endsWith('ū'))) { out += long === 'u' ? 'ū' : 'ī'; continue; }
    }
    // конечное -ِيّ (нисба): عَرَبِيّ → ʻarabī
    if (ch === 'ي' && dbl && last && out.endsWith('i')) { out = out.slice(0, -1) + 'ī'; continue; }
    const c = CONS[ch];
    if (!c) { out += ch; continue; }
    out += dbl ? c + c : c;
    if (dagger) out += 'ā';
    else if (v) {
      // фатха перед алифом или ى — долгое ā; дамма перед و — ū; касра перед ي — ī
      const nxm = nx?.marks || '';
      if (v === 'a' && nx && (nx.ch === 'ا' || nx.ch === 'ى') && !nxm) { out += 'ā'; i++; continue; }
      if (v === 'u' && nx?.ch === 'و' && !nxm) { out += 'ū'; i++; continue; }
      if (v === 'i' && nx?.ch === 'ي' && !nxm) { out += 'ī'; i++; continue; }
      out += v;
    } else if (tan) {
      out += tan === 'an' && nx?.ch === 'ا' ? 'an' : tan;
    }
  }
  // паузальная форма: краткая конечная гласная у существительных не произносится, у глаголов прошедшего времени — пишется (kataba)
  return out.replace(/^ʼ/, '');
}

export function translit(text) {
  return String(text ?? '').split(/(\s+|[،؛؟.!,:;()«»"—-])/).map(p => /[ء-ي]/.test(p) ? translitWord(p) : p === '،' ? ',' : p === '؟' ? '?' : p === '؛' ? ';' : p).join('');
}

// Транскрипция русскими буквами — для новичков, которым латиница с точками непривычна: كِتَاب → китаб, وَلَد → валяд.
// Строится из латинской транслитерации. Долгота гласных не показывается; ḥ, kh и h — все «х», ṣ ḍ ṭ ẓ — как обычные с д т з,
// q — «к», th — «с», dh — «з». Айн — ʻ, хамза в середине слова — ’ (как в уроках про буквы: [ра’с]).
const RU_PAIRS = [['sh', 'ш'], ['kh', 'х'], ['th', 'с'], ['dh', 'з'], ['gh', 'г']];
const RU_ONE = { b: 'б', t: 'т', j: 'дж', ḥ: 'х', d: 'д', r: 'р', z: 'з', s: 'с', ṣ: 'с', ḍ: 'д', ṭ: 'т', ẓ: 'з', f: 'ф', q: 'к', k: 'к', m: 'м', n: 'н', h: 'х', w: 'в', a: 'а', ā: 'а', i: 'и', ī: 'и', u: 'у', ū: 'у', 'ʼ': '’', 'ʻ': 'ʻ' };
const RU_SOFT = { a: 'я', ā: 'я', u: 'ю', ū: 'ю', i: 'и', ī: 'и' }; // ля, лю; йа → я, йу → ю
export function translitRu(text) {
  const lat = translit(text);
  let out = '';
  for (let i = 0; i < lat.length; i++) {
    const two = lat.slice(i, i + 2), pair = RU_PAIRS.find(([k]) => k === two);
    if (pair) { out += pair[1]; i++; continue; }
    const ch = lat[i], nx = lat[i + 1];
    if (ch === 'l') {
      if (nx && RU_SOFT[nx]) { out += 'л' + RU_SOFT[nx]; i++; } else out += nx === 'l' ? 'л' : 'ль';
      continue;
    }
    if (ch === 'y') {
      const afterCons = i > 0 && /[a-zḥṣḍṭẓ]/.test(lat[i - 1]) && !/[aiuāīūy]/.test(lat[i - 1]); // abyaḍ → абьяд
      if (nx && RU_SOFT[nx] && nx !== 'i' && nx !== 'ī') { out += (afterCons ? 'ь' : '') + RU_SOFT[nx]; i++; } else out += 'й';
      continue;
    }
    if (ch === 'w' && !(nx && RU_SOFT[nx]) && nx !== 'w') { out += 'у'; continue; } // yawm → яум, но walad → валяд
    out += RU_ONE[ch] ?? ch;
  }
  return out;
}

// Названия букв — их произносит озвучка, когда в уроке нажимают на отдельную букву
export const LETTER_NAMES = {
  'ا': 'أَلِف', 'ب': 'بَاء', 'ت': 'تَاء', 'ث': 'ثَاء', 'ج': 'جِيم', 'ح': 'حَاء', 'خ': 'خَاء', 'د': 'دَال', 'ذ': 'ذَال', 'ر': 'رَاء',
  'ز': 'زَاي', 'س': 'سِين', 'ش': 'شِين', 'ص': 'صَاد', 'ض': 'ضَاد', 'ط': 'طَاء', 'ظ': 'ظَاء', 'ع': 'عَيْن', 'غ': 'غَيْن', 'ف': 'فَاء',
  'ق': 'قَاف', 'ك': 'كَاف', 'ل': 'لَام', 'م': 'مِيم', 'ن': 'نُون', 'ه': 'هَاء', 'و': 'وَاو', 'ي': 'يَاء', 'ء': 'هَمْزَة'
};

// ---------- поиск словарной формы ----------
// Слова пишутся слитно с частицами и местоимениями: وَبِالْبَيْتِ = و + ب + ال + بيت, كِتَابُهُمْ = كتاب + هم.
// Перебираем, что можно отрезать спереди и сзади, и берём вариант, который короче всего отличается от исходного.
const PRE1 = ['و', 'ف'];
const PRE2 = ['ب', 'ل', 'ك', 'س'];
const PRON = ['هما', 'كما', 'هم', 'هن', 'كم', 'كن', 'نا', 'ها', 'ني', 'ه', 'ك', 'ي'];
const INFL = ['تما', 'تان', 'تين', 'ات', 'ون', 'ين', 'ان', 'وا', 'تم', 'تن', 'ة', 'ت', 'ن', 'ا'];
const PRESENT = ['ا', 'ت', 'ي', 'ن'];

function prefixVariants(p) {
  const out = [[p, 0]];
  const add = (s, n) => { if (s.length >= 2) out.push([s, n]); };
  for (const [s0, n0] of [[p, 0], ...PRE1.filter(x => p.startsWith(x)).map(x => [p.slice(1), 1])]) {
    if (n0) add(s0, n0);
    for (const x of PRE2) if (s0.startsWith(x)) {
      add(s0.slice(1), n0 + 1);
      if (x === 'ل' && s0.startsWith('لل')) add(s0.slice(2), n0 + 2), add('ال' + s0.slice(2), n0 + 1);
      if (s0.slice(1).startsWith('ال')) add(s0.slice(3), n0 + 3);
    }
    if (s0.startsWith('ال')) add(s0.slice(2), n0 + 2);
  }
  return out;
}

function suffixVariants(s) {
  const out = [[s, 0]];
  const add = (x, n) => { if (x.length >= 2) out.push([x, n]); };
  for (const p of PRON) if (s.endsWith(p)) {
    const st = s.slice(0, -p.length);
    add(st, p.length);
    for (const q of INFL) if (st.endsWith(q)) add(st.slice(0, -q.length), p.length + q.length);
  }
  for (const q of INFL) if (s.endsWith(q)) add(s.slice(0, -q.length), q.length);
  return out;
}

// index: Map plain → словарное слово; vocal: Map огласованное → словарное слово
// nouns: Map plain → существительное (после артикля ال слово — точно не глагол: الكُتُب — книги, а не «писал»)
export function makeLemma(index, vocal, nouns = new Map()) {
  const hit = s => {
    if (index.has(s)) return index.get(s);
    if (s.endsWith('ت') && index.has(s.slice(0, -1) + 'ة')) return index.get(s.slice(0, -1) + 'ة'); // مَدْرَسَتِي → مَدْرَسَة
    if (index.has(s + 'ة')) return index.get(s + 'ة'); // مُعَلِّمَات → مُعَلِّمَة
    if (s.endsWith('ي') && index.has(s.slice(0, -1) + 'ا')) return index.get(s.slice(0, -1) + 'ا'); // دَعَيْ… → دَعَا
    if (/[ئؤ]$/.test(s) && index.has(s.slice(0, -1) + 'ء')) return index.get(s.slice(0, -1) + 'ء'); // أَصْدِقَائِي → أَصْدِقَاء
    if (/[ئؤء]$/.test(s) && index.has(s.slice(0, -1) + 'ا')) return index.get(s.slice(0, -1) + 'ا'); // يَقْرَؤُونَ → يَقْرَأُ
    if (s.length >= 3 && index.has(s + 'ي')) return index.get(s + 'ي'); // يُغَنُّونَ → يُغَنِّي
    return '';
  };
  // глагол: приставка настоящего времени (يَكْتُبُ, نَكْتُبُ), производные породы (يَسْتَخْدِمُ → اِسْتَخْدَمَ)
  const verb = s => {
    let r = hit(s);
    if (r) return r;
    if (s.length >= 3 && PRESENT.includes(s[0])) {
      const st = s.slice(1);
      if ((r = index.get('ي' + st))) return r;
      if ((r = hit(st))) return r;
      if ((r = index.get('ا' + st))) return r;
    }
    // полые глаголы в прошедшем: قُلْتُ → قل → قال, نِمْتُ → نام
    if (s.length === 2 && (r = index.get(s[0] + 'ا' + s[1]))) return r;
    return '';
  };
  return function lemma(raw) {
    const w = lower(raw).replace(/^[^ء-ي]+|[^ء-يً-ٰٟ]+$/g, '');
    if (!w) return '';
    // огласованное слово различает омографы (دِين — религия, دَيْن — долг): пробуем его и без падежной гласной и союза وَ/فَ
    const noCase = x => x.replace(/[\u064B-\u0650]$/, '');
    for (const v of [w, noCase(w), w.replace(/^[وف]\u064E/, ''), noCase(w.replace(/^[وف]\u064E/, ''))]) if (vocal.has(v)) return vocal.get(v);
    const p = plain(w);
    if (index.has(p)) return index.get(p);
    let best = '', cost = Infinity; // приставка настоящего времени (verb) в «стоимость» не входит
    for (const [s1, n1] of prefixVariants(p)) for (const [s2, n2] of suffixVariants(s1)) {
      const n = n1 + n2;
      if (n >= cost) continue;
      const art = /(ال|لل)$/.test(p.slice(0, p.length - s1.length));
      const r = (art && nouns.get(s2)) || verb(s2);
      if (r) { best = r; cost = n; }
    }
    return best || w;
  };
}
