import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSavedTranslations, cleanWordTranslation } from '../public/js/word-translation.js';
import { lookupWord } from '../extension-api.js';

test('В переводе нет повторённого иностранного слова или выражения', () => {
  assert.equal(cleanWordTranslation('stem', 'проистекать (stem from)'), 'проистекать');
  assert.equal(cleanWordTranslation('stem from', 'проистекать (Stem from), происходить (о причине)'), 'проистекать, происходить (о причине)');
  assert.equal(cleanWordTranslation('stem', 'stem from — проистекать'), 'проистекать');
  assert.equal(cleanWordTranslation('stem', 'проистекать [stem from]'), 'проистекать');
  assert.equal(cleanWordTranslation('comply', 'подчиняться (comply with); соблюдать'), 'подчиняться; соблюдать');
  assert.equal(cleanWordTranslation('per', 'за, в (per night — за ночь)'), 'за, в (за ночь)');
  assert.equal(cleanWordTranslation('dr', 'доктор (сокращение: Dr.)'), 'доктор (сокращение)');
  assert.equal(cleanWordTranslation('بِكَ', 'с тобой (مَاذَا بِكَ؟ — что с тобой?)'), 'с тобой (что с тобой?)');
});

test('Русские уточнения, слова с совпадающим написанием и другой иностранный термин сохраняются', () => {
  assert.equal(cleanWordTranslation('банк', 'банк (финансовое учреждение)'), 'банк (финансовое учреждение)');
  assert.equal(cleanWordTranslation('art', 'искусство (современное), направление Art Nouveau'), 'искусство (современное), направление');
  assert.equal(cleanWordTranslation('art', 'искусство (о предмете), студия Earth'), 'искусство (о предмете), студия Earth');
  assert.equal(cleanWordTranslation('деб', '«так» (частица: «… деб айтады»)'), '«так» (частица)');
  assert.equal(lookupWord('en', 'stem').translation, 'проистекать');
  assert.equal(lookupWord('tr', 'ödünç').translation, 'взаймы (одолжить)');
});

test('Старые переводы очищаются при загрузке основного и других языков', () => {
  const state = {
    lang: 'en', words: { stem: { w: 'stem', t: 'проистекать (stem from)', trained: { wt: true } } },
    byLang: { de: { words: { pro: { w: 'pro', t: 'в, за (pro Woche — в неделю)' } } } }
  };
  assert.equal(cleanSavedTranslations(state), true);
  assert.deepEqual(state.words.stem, { w: 'stem', t: 'проистекать', trained: { wt: true } });
  assert.equal(state.byLang.de.words.pro.t, 'в, за (в неделю)');
  assert.equal(cleanSavedTranslations(state), false);
});
