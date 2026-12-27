// Изучаемые языки. Весь контент (словарь, наборы, тексты, грамматика, фразы) берётся из текущего языка,
import { cleanWordTranslation } from './word-translation.js';
// который хранится в store.state.lang. Личный словарь, прочитанные тексты и уроки у каждого языка свои;
// опыт, стрик и достижения — общие.
import { store } from './store.js';
import * as enDict from './data/dictionary.js';
import { IT_TERMS_MAP, IT_MARKERS, IT_MIN } from './data/en/it-terms.js';
import { TEXTS as enTexts } from './data/texts.js';
import { COURSES as enCourses, ALL_LESSONS as enLessons } from './data/grammar.js';
import { PHRASES as enPhrases } from './data/phrases.js';
import * as trDict from './data/tr/dictionary.js';
import { TEXTS as trTexts } from './data/tr/texts.js';
import { COURSES as trCourses, ALL_LESSONS as trLessons } from './data/tr/grammar.js';
import { PHRASES as trPhrases } from './data/tr/phrases.js';
import * as krcDict from './data/krc/dictionary.js';
import { isRetiredMedicalEntry } from './data/krc/retired-medical.js';
import { TEXTS as krcTexts } from './data/krc/texts.js';
import { COURSES as krcCourses, ALL_LESSONS as krcLessons } from './data/krc/grammar.js';
import { PHRASES as krcPhrases } from './data/krc/phrases.js';
import { RESOURCES as krcResources } from './data/krc/resources.js';
import * as krcVideos from './data/krc/videos.js';
import * as enVideos from './data/videos.js';
import * as trVideos from './data/tr/videos.js';
import * as deVideos from './data/de/videos.js';
import * as elVideos from './data/el/videos.js';
import * as enHits from './data/en/hits.js';
import * as trHits from './data/tr/hits.js';
import * as deHits from './data/de/hits.js';
import * as elHits from './data/el/hits.js';
import * as krcHits from './data/krc/hits.js';
import * as krcBooks from './data/krc/books.js';
import * as enBooks from './data/en/books.js';
import * as trBooks from './data/tr/books.js';
import * as deBooks from './data/de/books.js';
import * as elBooks from './data/el/books.js';
import * as arBooks from './data/ar/books.js';
import * as enSights from './data/en/landmarks.js';
import * as trSights from './data/tr/landmarks.js';
import * as deSights from './data/de/landmarks.js';
import * as elSights from './data/el/landmarks.js';
import * as arSights from './data/ar/landmarks.js';
import * as krcSights from './data/krc/landmarks.js';
import { krcToTurkish, krcToKazakh } from './data/krc/translit.js';
import * as elDict from './data/el/dictionary.js';
import { TEXTS as elTexts } from './data/el/texts.js';
import { COURSES as elCourses, ALL_LESSONS as elLessons } from './data/el/grammar.js';
import { PHRASES as elPhrases } from './data/el/phrases.js';
import * as deDict from './data/de/dictionary.js';
import { TEXTS as deTexts } from './data/de/texts.js';
import { COURSES as deCourses, ALL_LESSONS as deLessons } from './data/de/grammar.js';
import { PHRASES as dePhrases } from './data/de/phrases.js';
import * as arDict from './data/ar/dictionary.js';
import { TEXTS as arTexts } from './data/ar/texts.js';
import { COURSES as arCourses, ALL_LESSONS as arLessons } from './data/ar/grammar.js';
import { PHRASES as arPhrases } from './data/ar/phrases.js';
import { translitRu as deTranslitRu, LETTER_NAMES as DE_LETTER_NAMES } from './data/de/reading.js';
import { translitRu as elTranslitRu, LETTER_NAMES as EL_LETTER_NAMES } from './data/el/reading.js';
import { LETTERS as AR_LETTERS, translitRu as arTranslitRu, LETTER_NAMES as AR_LETTER_NAMES } from './data/ar/engine.js';

// Греческие буквы, включая буквы с ударением (тонос) и диерезисом
const EL_LETTERS = 'Α-ΩΆΈΉΊΌΎΏΪΫα-ωάέήίόύώϊϋΐΰ';

// Видеоматериалы языка: карточки, вступление и каталоги «где найти ещё»
const videos = m => ({ VIDEOS: m.VIDEOS, VIDEO_INTRO: m.VIDEO_INTRO, VIDEO_CATALOGS: m.VIDEO_CATALOGS });
// Популярные песни языка: карточки с фразами, переводом и ссылками
const hits = m => ({ HITS: m.HITS, HITS_INTRO: m.HITS_INTRO, HIT_GROUPS: m.HIT_GROUPS || [] });
// Литература языка: карточки известных произведений с цитатой, переводом и ссылками
const books = m => ({ BOOKS: m.BOOKS, BOOKS_INTRO: m.BOOKS_INTRO });
// Достопримечательности: карточки известных мест края языка, у каждой — текст для чтения с переводом по клику
const sights = m => ({ LANDMARKS: m.LANDMARKS, LANDMARKS_INTRO: m.LANDMARKS_INTRO });

// Немецкий пишется латиницей, поэтому чтение русскими буквами показываем только у слов начального уровня (наборы A0–A1):
// там оно помогает освоить правила, а в сложных словах (заимствования, ударение не на первом слоге) правила часто не работают.
const DE_A1_SETS = 'easy start numbers core verbs family food travel home time adjectives emotions body work nature greetings numbers2 calendar phrasebook wishes feelings everyday'.split(' ');
let deA1 = null;
const deBeginner = () => (deA1 ||= new Set(DE_A1_SETS.flatMap(id => deDict.SETS[id] || [])));

export const LANGS = {
  en: {
    id: 'en', code: 'EN', name: 'Английский', acc: 'английский', gen: 'английского', prep: 'английском', flag: '🇬🇧',
    tts: 'en-US', voiceRe: /^en/i, preferVoice: /en[-_]GB/i,
    letters: 'A-Za-z', tokenRe: /[A-Za-z’'-]+/g, extraKeys: [],
    sample: 'journey', sampleTr: 'apple;яблоко', firstSet: 'verbs',
    lower: s => s.toLowerCase(),
    DICT: enDict.DICT, SETS: enDict.SETS, SET_INFO: enDict.SET_INFO, lemma: enDict.lemma, lookup: enDict.lookup,
    // значения слов по темам: в IT-текстах stream — «поток», а не «ручей» (см. text-terms.js)
    TOPIC_TERMS: [{ topics: ['IT и команда'], terms: IT_TERMS_MAP, markers: IT_MARKERS, min: IT_MIN }],
    TEXTS: enTexts, COURSES: enCourses, ALL_LESSONS: enLessons, PHRASES: enPhrases,
    ...videos(enVideos),
    ...hits(enHits),
    ...books(enBooks),
    ...sights(enSights)
  },
  tr: {
    id: 'tr', code: 'TR', name: 'Турецкий', acc: 'турецкий', gen: 'турецкого', prep: 'турецком', flag: '🇹🇷',
    tts: 'tr-TR', voiceRe: /^tr/i, preferVoice: /tr[-_]TR/i,
    letters: 'A-Za-zÇçĞğİıÖöŞşÜüÂâÎîÛû', tokenRe: /[A-Za-zÇçĞğİıÖöŞşÜüÂâÎîÛû’'-]+/g, extraKeys: ['ç', 'ğ', 'ı', 'ö', 'ş', 'ü', 'â'],
    sample: 'yolculuk', sampleTr: 'elma;яблоко', firstSet: 'start',
    lower: trDict.lower,
    DICT: trDict.DICT, SETS: trDict.SETS, SET_INFO: trDict.SET_INFO, lemma: trDict.lemma, lookup: trDict.lookup,
    TEXTS: trTexts, COURSES: trCourses, ALL_LESSONS: trLessons, PHRASES: trPhrases,
    ...videos(trVideos),
    ...hits(trHits),
    ...books(trBooks),
    ...sights(trSights)
  },
  // Немецкий: латиница с умлаутами и ß. Существительные в словаре хранятся строчными (как все слова Лингвы),
  // а род показан в переводе: «haus — дом (das)». Ответ без умлаутов засчитывается с подсказкой (schon = schön).
  de: {
    id: 'de', code: 'DE', name: 'Немецкий', acc: 'немецкий', gen: 'немецкого', prep: 'немецком', flag: '🇩🇪',
    tts: 'de-DE', voiceRe: /^de/i, preferVoice: /de[-_]DE/i,
    nounCaps: true, letters: 'A-Za-zÄÖÜäöüßéÉ', tokenRe: /[A-Za-zÄÖÜäöüßéÉ’'-]+/g, extraKeys: ['ä', 'ö', 'ü', 'ß'],
    sample: 'Reise', sampleTr: 'Apfel;яблоко', firstSet: 'easy', START_TITLE: 'Буквы и звуки',
    lower: deDict.lower, translitRu: w => deBeginner().has(deDict.lower(w)) ? deTranslitRu(w) : '', letterNames: DE_LETTER_NAMES,
    DICT: deDict.DICT, SETS: deDict.SETS, SET_INFO: deDict.SET_INFO, lemma: deDict.lemma, lookup: deDict.lookup,
    TEXTS: deTexts, COURSES: deCourses, ALL_LESSONS: deLessons, PHRASES: dePhrases,
    ...videos(deVideos),
    ...hits(deHits),
    ...books(deBooks),
    ...sights(deSights)
  },
  // Новогреческий: своя азбука. На клавиатуре у ученика её обычно нет, поэтому панель — весь алфавит
  // и кнопка ударения «´» (ставит тонос на предыдущую гласную). Ответ без ударений засчитывается с подсказкой.
  el: {
    id: 'el', code: 'GR', name: 'Греческий', acc: 'греческий', gen: 'греческого', prep: 'греческом', flag: '🇬🇷',
    tts: 'el-GR', voiceRe: /^el/i, preferVoice: /el[-_]GR/i,
    letters: EL_LETTERS, tokenRe: new RegExp(`[${EL_LETTERS}’'-]+`, 'g'),
    extraKeys: [...'αβγδεζηθικλμνξοπρσςτυφχψω', '´'], fullKeys: true,
    sample: 'ταξίδι', sampleTr: 'μήλο;яблоко', firstSet: 'easy', START_TITLE: 'Буквы и звуки',
    lower: elDict.lower, plain: elDict.plain, translitRu: elTranslitRu, letterNames: EL_LETTER_NAMES,
    DICT: elDict.DICT, SETS: elDict.SETS, SET_INFO: elDict.SET_INFO, lemma: elDict.lemma, lookup: elDict.lookup,
    TEXTS: elTexts, COURSES: elCourses, ALL_LESSONS: elLessons, PHRASES: elPhrases,
    ...videos(elVideos),
    ...hits(elHits),
    ...books(elBooks),
    ...sights(elSights)
  },
  // Арабский (литературный, фусха): пишется справа налево (dir: 'rtl'). Слова в словаре — с огласовками,
  // у каждого есть транслитерация (translit). Панель — весь алфавит: арабской раскладки у ученика обычно нет.
  // Ответ без огласовок засчитывается; без различий в хамзе, ة/ه и ى/ي — засчитывается с подсказкой.
  ar: {
    id: 'ar', code: 'AR', name: 'Арабский', acc: 'арабский', gen: 'арабского', prep: 'арабском', flag: '🌴',
    tts: 'ar-SA', voiceRe: /^ar/i, START_TITLE: 'Буквы и звуки', preferVoice: /ar[-_](SA|EG|AE)/i, dir: 'rtl',
    letters: AR_LETTERS, tokenRe: new RegExp(`[${AR_LETTERS}’'-]+`, 'g'),
    extraKeys: [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', ...'ةىءأإآؤئ'], fullKeys: true,
    sample: 'رِحْلَة', sampleTr: 'تُفَّاحَة;яблоко', firstSet: 'easy',
    lower: arDict.lower, plain: arDict.bare, translit: arDict.translit, translitRu: arTranslitRu, letterNames: AR_LETTER_NAMES, coForm: arDict.bare, same: (a, b) => arDict.bare(a) === arDict.bare(b),
    DICT: arDict.DICT, SETS: arDict.SETS, SET_INFO: arDict.SET_INFO, lemma: arDict.lemma, lookup: arDict.lookup,
    TEXTS: arTexts, COURSES: arCourses, ALL_LESSONS: arLessons, PHRASES: arPhrases,
    ...books(arBooks),
    ...sights(arSights)
  },
  // Карачаево-балкарский: кириллица, своего голоса синтеза речи нет — читает казахский голос (близкий тюркский язык)
  // по переводу в казахскую кириллицу (къ → қ, ё → ө…); если казахского нет — турецкий (ttsFallback). Онлайн-переводчик его не знает.
  krc: {
    id: 'krc', code: 'КБ', name: 'Карачаево-балкарский', acc: 'карачаево-балкарский', gen: 'карачаево-балкарского', prep: 'карачаево-балкарском', flag: '🏔️',
    tts: 'kk-KZ', voice: 'kk', ttsText: krcToKazakh, ttsFallback: { tts: 'tr-TR', voice: 'tr', ttsText: krcToTurkish }, online: false,
    beta: 'Бета: материалы требуют проверки носителем языка',
    letters: 'А-Яа-яЁёЎў', tokenRe: /[А-Яа-яЁёЎў’'-]+/g, extraKeys: [],
    sample: 'джол', sampleTr: 'алма;яблоко', firstSet: 'core',
    lower: krcDict.lower,
    DICT: krcDict.DICT, SETS: krcDict.SETS, SET_INFO: krcDict.SET_INFO, lemma: krcDict.lemma, lookup: krcDict.lookup,
    TEXTS: krcTexts, COURSES: krcCourses, ALL_LESSONS: krcLessons, PHRASES: krcPhrases, RESOURCES: krcResources,
    ...videos(krcVideos),
    ...hits(krcHits),
    ...books(krcBooks),
    ...sights(krcSights)
  }
};

for (const { DICT } of Object.values(LANGS)) {
  for (const [word, translation] of DICT) {
    const cleaned = cleanWordTranslation(word, translation);
    if (cleaned !== translation) DICT.set(word, cleaned);
  }
}

export const LANG_IDS = Object.keys(LANGS);
export const L = () => LANGS[store.state?.lang] || LANGS.en;
export const lower = s => L().lower(String(s ?? ''));
// Регулярное выражение, которое делит текст на слова (с захватом — для split)
export const splitRe = () => new RegExp(`([${L().letters}’'-]+)`);
// Только буквы текущего языка (для кроссворда, конструктора слов)
export const lettersOnly = s => String(s).replace(new RegExp(`[^${L().letters}]`, 'g'), '');

// Сравнение без диакритики: если у ученика нет турецкой раскладки, «gunes» засчитаем как «güneş» с подсказкой.
// Для кириллицы: ё → е, ў → у, дж → ж (балкарское написание: жол = джол) — ответ засчитывается с подсказкой.
// Для греческого: без ударений и диерезиса, конечная ς = σ (καλημερα = καλημέρα).
// Для немецкого: ä → a, ö → o, ü → u, ß → ss (strasse = Straße).
// Для арабского: без огласовок, хамза на любой подставке = ا, ى = ي, ة = ه (مدرسه = مَدْرَسَة).
export const fold = s => arFold(lower(s)).replace(/[çğıöşüâîûäßёў]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', ä: 'a', ß: 'ss', ё: 'е', ў: 'у' })[c]).replace(/дж/g, 'ж')
  .normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC').replace(/ς/g, 'σ');
function arFold(s) {
  return /[\u0600-\u06FF]/.test(s) ? arDict.fold(s) : s;
}
// Ответ совпал полностью (для арабского — без учёта огласовок)
export const same = (a, b) => (L().same || ((x, y) => x === y))(a, b);
// Транслитерация слова (только у языков с другой письменностью, где она есть), уже безопасная для HTML
// Чтение слова под ним. Если у языка есть транскрипция русскими буквами (арабский), показываем её, а латиницу — в подсказке.
const attrSafe = t => String(t).replace(/[<>&"]/g, '');
export const translitHtml = w => {
  const t = L().translit?.(w), ru = L().translitRu?.(w);
  if (ru) return `<small class="translit" dir="ltr"${t ? ` title="${attrSafe(t)}"` : ''}>[${attrSafe(ru)}]</small>`;
  return t ? `<small class="translit" dir="ltr">${attrSafe(t)}</small>` : '';
};
// Направление письма изучаемого языка: атрибут dir для блоков с текстом на нём
export const dirAttr = () => L().dir ? ` dir="${L().dir}"` : '';

// Форма слова для клеток кроссворда: греческие кроссворды пишут без ударений
export const cellForm = s => (L().plain || (x => x))(s);

// Панель с буквами, которых нет на русской/английской клавиатуре. Нажатие вставляет букву
// в последнее активное поле ввода (обработчик — в app.js).
export const keysBar = () => L().extraKeys.length
  ? `<div class="xkeys${L().fullKeys ? ' full' : ''}" aria-label="${L().fullKeys ? 'Буквы' : 'Особые буквы'}">${L().extraKeys.map(k => `<button type="button" tabindex="-1" data-ch="${k}"${k === '´' ? ' class="acc" title="Ударение на предыдущую гласную" aria-label="Поставить ударение"' : ''}>${k}</button>`).join('')}</div>` : '';

// Кнопка «´»: ставит (или снимает) ударение на гласной перед курсором
const ACUTE = { α: 'ά', ε: 'έ', η: 'ή', ι: 'ί', ο: 'ό', υ: 'ύ', ω: 'ώ', ϊ: 'ΐ', ϋ: 'ΰ', Α: 'Ά', Ε: 'Έ', Η: 'Ή', Ι: 'Ί', Ο: 'Ό', Υ: 'Ύ', Ω: 'Ώ' };
const UNACUTE = Object.fromEntries(Object.entries(ACUTE).map(([a, b]) => [b, a]));
export function toggleAccent(ch) { return ACUTE[ch] || UNACUTE[ch] || null; }

// Поля прогресса, у которых своя копия для каждого языка
const PER_LANG = ['words', 'readTexts', 'grammar', 'materials', 'openedTexts', 'mySets', 'exams'];

export function switchLang(id) {
  const s = store.state;
  if (!LANGS[id] || (s.lang || 'en') === id) return false;
  s.byLang ||= {};
  s.byLang[s.lang || 'en'] = Object.fromEntries(PER_LANG.map(k => [k, s[k]]));
  const saved = s.byLang[id] || {};
  for (const k of PER_LANG) s[k] = saved[k] || {};
  delete s.byLang[id];
  s.lang = id;
  store.save();
  return true;
}

// Сколько слов в словаре у языка (для меню выбора)
export function wordCount(id) {
  const s = store.state;
  const words = (s.lang || 'en') === id ? s.words : s.byLang?.[id]?.words;
  return Object.values(words || {}).filter(entry => !isRetiredMedicalEntry(id, entry)).length;
}
