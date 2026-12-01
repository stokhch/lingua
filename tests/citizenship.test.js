import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIZENSHIP, citizenshipOf, grammarCourses, citizenshipTexts, mockTests, isCitizenshipCourse } from '../public/js/citizenship.js';
import { COURSES as DE } from '../public/js/data/de/grammar.js';
import { COURSES as EL } from '../public/js/data/el/grammar.js';
import { COURSES as EN } from '../public/js/data/grammar.js';
import { LIBRARY as DE_LIB } from '../public/js/data/de/library/index.js';
import { LIBRARY as EL_LIB } from '../public/js/data/el/library/index.js';

const DATA = { de: { courses: DE, lib: DE_LIB }, el: { courses: EL, lib: EL_LIB } };

test('Гражданство: раздел есть только у немецкого и греческого', () => {
  assert.deepEqual(Object.keys(CITIZENSHIP).sort(), ['de', 'el']);
  assert.equal(citizenshipOf('en'), null);
  assert.equal(grammarCourses('en', EN).length, EN.length);
});

test('Гражданство: все курсы раздела существуют и ушли из грамматики', () => {
  for (const [lang, { courses }] of Object.entries(DATA)) {
    const ids = CITIZENSHIP[lang].groups.flatMap(g => g.courses);
    for (const id of ids) assert.ok(courses.some(c => c.id === id), `${lang}: нет курса ${id}`);
    const rest = grammarCourses(lang, courses);
    assert.equal(rest.length, courses.length - ids.length);
    assert.ok(rest.every(c => !isCitizenshipCourse(lang, c.id)));
    assert.ok(rest.length > 0);
  }
});

test('Гражданство: есть пробные тесты и тексты', () => {
  assert.deepEqual(mockTests('de', DE).map(m => m.lesson.id).sort(), ['de-einb-probe', 'de-stb-at-probe']);
  assert.deepEqual(mockTests('el', EL).map(m => m.lesson.id), ['el-pegp-p-mock']);
  for (const [lang, { lib }] of Object.entries(DATA)) {
    const t = citizenshipTexts(lang, lib);
    assert.ok(t.length >= 10, `${lang}: ${t.length} текстов`);
    assert.ok(t.every(x => x.level === 'B1'));
  }
});
