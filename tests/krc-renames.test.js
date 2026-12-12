import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixKrcState, renameKrc } from '../public/js/krc-renames.js';

test('Карачаевские слова со старым написанием в словаре ученика переименовываются (ынна → ання и др.)', () => {
  const state = {
    lang: 'krc',
    words: {
      'ынна': { w: 'ынна', t: 'бабушка', srs: { box: 2 } },
      'ахшы кече': { w: 'ахшы кече', t: 'спокойной ночи' },
      'ахшылыкъ': { w: 'ахшылыкъ', t: 'добро' },
      'сёр': { w: 'сёр', t: 'забывчивый' },
      'сёз': { w: 'сёз', t: 'слово' },
      'иссы': { w: 'иссы', t: 'горячий' },
      'исси': { w: 'исси', t: 'горячий, жаркий' }
    },
    byLang: { krc: { words: { 'бахча': { w: 'бахча', t: 'огород' } } }, en: { words: { 'ахшы': { w: 'ахшы', t: 'x' } } } }
  };
  assert.equal(fixKrcState(state), 6);
  assert.deepEqual(Object.keys(state.words).sort(), ['ання', 'ашхы кече', 'ашхылыкъ', 'исси', 'сер', 'сёз'].sort());
  assert.equal(state.words['ання'].w, 'ання');
  assert.deepEqual(state.words['ання'].srs, { box: 2 });
  assert.equal(state.words['исси'].t, 'горячий, жаркий', 'уже сохранённое новое написание не перезаписывается');
  assert.ok(state.byLang.krc.words['бачха']);
  assert.ok(state.byLang.en.words['ахшы'], 'словари других языков не трогаем');
  assert.equal(fixKrcState(state), 0);
  assert.equal(renameKrc('Ахшы'), 'Ахшы');
  assert.equal(fixKrcState(null), 0);
});
