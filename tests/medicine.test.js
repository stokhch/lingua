import test from 'node:test';
import assert from 'node:assert/strict';
import { setLevel } from '../public/js/trail.js';

// Второй, продвинутый медицинский набор в каждом языке: на своей тропе и без повторов прежних медицинских слов
const LANGS = {
  en: ['../public/js/data/dictionary.js', 'advMedicine', 'B2', ['body', 'health']],
  de: ['../public/js/data/de/dictionary.js', 'advMedizinDe', 'B2', ['body', 'health', 'notfallDe', 'advHealthDe']],
  el: ['../public/js/data/el/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  tr: ['../public/js/data/tr/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  ar: ['../public/js/data/ar/dictionary.js', 'medicine2', 'B1', ['body', 'health']],
  krc: ['../public/js/data/krc/dictionary.js', 'medicine2', 'B1', ['body', 'body2', 'body3']]
};

for (const [id, [file, set, level, older]] of Object.entries(LANGS)) {
  test(`Медицина, продвинутый набор: ${id}`, async () => {
    const lang = await import(file);
    assert.ok(lang.SET_INFO[set], set);
    assert.equal(setLevel(lang, set), level);
    assert.ok(lang.SETS[set].length >= (id === 'krc' ? 30 : 45), `${set}: ${lang.SETS[set].length}`);
    for (const o of older) {
      assert.ok(lang.SETS[o]?.length, `${id}: нет набора ${o}`);
      const dup = lang.SETS[set].filter(w => lang.SETS[o].includes(w));
      assert.deepEqual(dup, [], `${id}: ${set} повторяет ${o}`);
    }
    // и вообще не повторяет слова других наборов
    const other = new Set(Object.entries(lang.SETS).filter(([s]) => s !== set).flatMap(([, ws]) => ws));
    assert.deepEqual(lang.SETS[set].filter(w => other.has(w)), []);
  });
}

test('Карачаево-балкарская медицинская тема учит словам и выражениям без русских заимствований', async () => {
  const { DICT, SETS, lookup } = await import('../public/js/data/krc/dictionary.js');
  const { TEXTS } = await import('../public/js/data/krc/texts.js');
  const { ALL_LESSONS } = await import('../public/js/data/krc/grammar.js');
  const removed = new Set([
    'диагноз', 'анализ', 'къан анализ', 'рентген', 'операция', 'наркоз', 'хирург', 'инфаркт', 'инсульт', 'давление',
    'вирус', 'микроб', 'иммунитет', 'эпидемия', 'прививка', 'антибиотик', 'шприц', 'бинт', 'скорая помощь',
    'реанимация', 'медсестра', 'аллергия', 'грипп', 'ангина', 'стоматолог', 'терапевт', 'капельница', 'больничный',
    'аптека', 'укол', 'термометр', 'таблетка', 'витамин', 'шекер ауруу', 'дарман ичерге',
    'врач', 'доктор', 'поликлиника', 'больница', 'дарман', 'дарман тюкен', 'дары', 'карантин'
  ]);
  assert.deepEqual([...DICT.keys()].filter(w => removed.has(w)), []);
  assert.deepEqual(Object.values(SETS).flat().filter(w => removed.has(w)), []);
  for (const w of ['врачны', 'доктор', 'больницада', 'больницады', 'поликлиникада', 'дарыды', 'дарманнга', 'карантин']) {
    assert.equal(lookup(w).translation, '', w);
  }
  assert.equal(DICT.get('кёлюм аман этеди'), 'меня тошнит');
  assert.equal(DICT.get('къан тамыр'), 'кровеносный сосуд');
  assert.equal(lookup('Тамагъыгъыз').word, 'тамакъ');

  const lesson = ALL_LESSONS.find(l => l.id === 'krc-health');
  const textIds = ['krc-ap-doctor', 'krc-d-pharmacy', 'krc-ap-work', 'krc-d-hospital-way', 'krc-s-brother', 'krc-b-dream'];
  const texts = TEXTS.filter(t => textIds.includes(t.id)).map(t => t.body);
  const prompts = lesson.exercises.flatMap(ex => [ex.q.replaceAll('___', ex.a), ...(ex.options || [])]);
  const examples = Array.from(lesson.theory.matchAll(/<i>(.*?)<\/i>/g), m => m[1]);
  const samples = [...texts, ...prompts, ...examples].join('\n');
  assert.match(samples, /Эмчи/);
  assert.doesNotMatch(samples, /(?:^|[^\p{L}])(?:врач(?:ха|ны|да)|дохтур|доктор|дарман|поликлиника|больница)\p{L}*/iu);
  assert.doesNotMatch(texts.join('\n'), /(?:^|[^\p{L}])врач\p{L}*/iu);
  for (const [id, word] of [['krc-song-akbiyche', 'карантин'], ['krc-song-bellyau', 'дарыды'], ['krc-song-biynoger', 'дарманнга']]) {
    const text = TEXTS.find(t => t.id === id);
    assert.ok(text.body.includes(word) && text.gloss[word], id);
  }
});

test('Старые карточки из медицинского набора скрыты, ручные слова и прогресс сохранены', async () => {
  globalThis.window ||= { addEventListener() {} };
  globalThis.document ||= { addEventListener() {} };
  const { store, emptyState } = await import('../public/js/store.js');
  const { allWords, hasWord, trainWords, dictPairs } = await import('../public/js/game.js');
  const { wordCount } = await import('../public/js/lang.js');
  const was = store.state;
  const retired = { w: 'диагноз', t: 'диагноз', src: 'Медицина: в больнице и поликлинике', srs: { due: 0 } };
  const manual = { w: 'врач', t: 'свой перевод', src: 'вручную' };
  const hospital = { w: 'больница', t: 'больница', src: 'Бытовые диалоги: слова' };
  const krcWords = { диагноз: retired, врач: manual, больница: hospital };
  try {
    store.state = { ...emptyState(), lang: 'krc', words: krcWords };
    assert.deepEqual(allWords(), [manual]);
    assert.deepEqual(trainWords(), [manual]);
    assert.ok(!dictPairs().some(([w]) => ['диагноз', 'врач', 'больница'].includes(w)));
    assert.equal(hasWord('диагноз'), false);
    assert.equal(hasWord('врач'), true);
    assert.equal(wordCount('krc'), 1);
    assert.equal(store.state.words.диагноз, retired);
    assert.equal(retired.srs.due, 0);

    store.state = { ...emptyState(), lang: 'en', words: { диагноз: retired }, byLang: { krc: { words: krcWords } } };
    assert.deepEqual(allWords(), [retired]);
    assert.equal(wordCount('krc'), 1);
  } finally {
    store.state = was;
  }
});
