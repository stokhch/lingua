// Раздел «Гражданство»: курсы, пробные тесты и тексты к экзаменам на гражданство собраны отдельно
// от грамматики. Уроки по-прежнему лежат в COURSES языка (тропа, повторение правил и ссылки из текстов
// работают как раньше), а здесь только сказано, какие курсы и темы текстов относятся к разделу.
// Модуль без DOM — его проверяют тесты.

export const CITIZENSHIP = {
  de: {
    lead: 'Германия и Австрия: тесты на знания о стране и языковой экзамен B1. Вопросы написаны для Лингвы по темам официальных каталогов, ссылки на сами каталоги — в первом уроке каждого курса.',
    groups: [
      { title: 'Тест на знания', desc: 'Государство, история, общество. В конце курса — итоговый тест и пробный тест в формате экзамена.', courses: ['de-einb', 'de-stb-at'] },
      { title: 'Языковой экзамен B1', desc: 'DTZ (Германия) и ÖIF-Integrationsprüfung (Австрия): аудирование, чтение, письмо, устная часть.', courses: ['de-dtz'] }
    ],
    topics: ['Экзамен B1']
  },
  el: {
    lead: 'Греция: экзамен ΠΕΓΠ — знания о стране (география, история, культура, институты) и языковая часть уровня B1. Вопросы написаны для Лингвы, это не официальный банк вопросов.',
    groups: [
      { title: 'Подготовка к ΠΕΓΠ', desc: 'Темы экзамена по разделам, затем тренировка в его формате и пробный тест.', courses: ['el-pegp', 'el-pegp-practice'] }
    ],
    topics: ['Экзамен на гражданство']
  }
};

export const citizenshipOf = lang => CITIZENSHIP[lang] || null;
export const citizenshipCourseIds = lang => new Set((CITIZENSHIP[lang]?.groups || []).flatMap(g => g.courses));
export const isCitizenshipCourse = (lang, id) => citizenshipCourseIds(lang).has(id);
// Грамматика без курсов, которые переехали в раздел
export const grammarCourses = (lang, courses) => courses.filter(c => !isCitizenshipCourse(lang, c.id));
// Тексты раздела: по темам из библиотеки
export const citizenshipTexts = (lang, texts) => {
  const topics = new Set(CITIZENSHIP[lang]?.topics || []);
  return texts.filter(t => topics.has(t.topic));
};
// Пробные тесты — уроки «Пробный тест…» из курсов раздела
export const mockTests = (lang, courses) => {
  const ids = citizenshipCourseIds(lang);
  return courses.filter(c => ids.has(c.id)).flatMap(c => c.lessons.filter(l => /^Пробный тест/.test(l.title)).map(l => ({ lesson: l, course: c })));
};
