import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, DICT, SETS, SET_INFO } from '../public/js/data/krc/dictionary.js';
import { TEXTS } from '../public/js/data/krc/texts.js';
import { PHRASES } from '../public/js/data/krc/phrases.js';
import { ALL_LESSONS } from '../public/js/data/krc/grammar.js';

const TOKEN = /[\p{L}’'-]+/gu;
const NAMES = new Set(['Аслан', 'Мурат', 'Зухра', 'Къасбот', 'Тамбиев', 'Сосуркъа', 'Сосурукъ', 'Сосурукъгъа', 'Хурла', 'Альберт', 'Узденов', 'Асхатды', 'Шогенцуков', 'Москвагъа', 'Асхат', 'Мырджы', 'Фатима', 'Фатимады', 'Ачей', 'Ёрюзмек', 'Дебет', 'Карашауай', 'Алим', 'Теппеев', 'Альбина', 'Токова', 'Ташкёпюр', 'Рамазан', 'Къачханны', 'Къачхан']);

test('Карачаево-балкарский: аффиксы отрезаются до словарной формы', () => {
  const cases = {
    юйде: 'юй', шахарда: 'шахар', школгъа: 'школ', таугъа: 'тау', тауланы: 'тау', юйюрюм: 'юйюр',
    барама: 'барыргъа', бардыкъ: 'барыргъа', ишлейди: 'ишлерге', джашайма: 'джашаргъа', ашадыкъ: 'ашаргъа',
    ичебиз: 'ичерге', ангыламайма: 'ангыларгъа', сюеме: 'сюерге', къайтдыкъ: 'къайтыргъа', уллуду: 'уллу',
    къарнашым: 'къарнаш', атынг: 'ат', атам: 'ата', анам: 'ана', алады: 'алыргъа', сорама: 'сорургъа'
  };
  for (const [form, base] of Object.entries(cases)) assert.equal(lookup(form).word, base, form);
});

test('Карачаево-балкарский: все слова в текстах и фразах переводятся по клику', () => {
  const missing = new Set();
  for (const { body, gloss } of [...TEXTS, ...PHRASES.map(p => ({ body: p.en }))]) for (const tok of body.match(TOKEN)) {
    if (NAMES.has(tok)) continue;
    if (!lookup(tok).translation && !gloss?.[tok.toLowerCase()]) missing.add(tok);
  }
  assert.deepEqual([...missing], []);
});

test('Карачаево-балкарский: наборы непустые, у каждого слова есть перевод', () => {
  assert.deepEqual(Object.keys(SETS).sort(), Object.keys(SET_INFO).sort());
  for (const [id, words] of Object.entries(SETS)) {
    assert.ok(words.length >= 10, id);
    for (const w of words) assert.ok(DICT.get(w), w);
  }
});

test('Карачаево-балкарский: в упражнениях с выбором правильный ответ есть среди вариантов', () => {
  const ids = new Set();
  for (const l of ALL_LESSONS) {
    assert.ok(!ids.has(l.id)); ids.add(l.id);
    for (const ex of l.exercises) {
      if (ex.type === 'choice') assert.ok(ex.options.includes(ex.a), `${l.id}: ${ex.q}`);
      assert.ok(!/[a-z]/i.test(ex.a), `латиница в ответе: ${ex.a}`);
    }
  }
});

test('Карачаево-балкарский: полезные ресурсы — https-ссылки с описанием', async () => {
  const { RESOURCES } = await import('../public/js/data/krc/resources.js');
  assert.ok(RESOURCES.length >= 3);
  for (const g of RESOURCES) for (const r of g.items) {
    assert.match(r.href, /^https:\/\//, r.title);
    assert.ok(r.title && r.desc, r.href);
  }
});

test('Карачаево-балкарский: у текстов уникальные id', () => {
  const ids = TEXTS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('Карачаево-балкарский: у чужих песен есть пересказ и ссылки на полный текст', () => {
  for (const t of TEXTS.filter(x => x.kind === 'song')) {
    assert.ok(t.summary && t.summary.length > 80, t.id);
    assert.ok(t.links?.length >= 1, t.id);
    for (const l of t.links) assert.match(l.href, /^https:\/\//, t.id);
  }
});

test('Карачаево-балкарский: транслитерация для турецкого голоса', async () => {
  const { krcToTurkish } = await import('../public/js/data/krc/translit.js');
  assert.equal(krcToTurkish('Джол'), 'col');
  assert.equal(krcToTurkish('къайда'), 'kayda');
  assert.equal(krcToTurkish('кёз'), 'köz');
  assert.equal(krcToTurkish('юй'), 'üy');
  assert.equal(krcToTurkish('барыргъа'), 'barırga');
  assert.equal(krcToTurkish('Минги тау'), 'mingi tau');
  assert.equal(krcToTurkish('ешик, къая'), 'yeşik, kaya');
  assert.equal(krcToTurkish('чычхан бла киштик!'), 'çıçhan bla kiştik!');
});

test('Карачаево-балкарский: перевод в казахскую кириллицу для казахского голоса', async () => {
  const { krcToKazakh } = await import('../public/js/data/krc/translit.js');
  assert.equal(krcToKazakh('Джол'), 'жол');
  assert.equal(krcToKazakh('къайда'), 'қайда');
  assert.equal(krcToKazakh('кёз'), 'көз');
  assert.equal(krcToKazakh('юй'), 'үй');
  assert.equal(krcToKazakh('барыргъа'), 'барырға');
  assert.equal(krcToKazakh('Минги тау'), 'миңи таұ');
  assert.equal(krcToKazakh('чычхан бла киштик!'), 'чычхан бла киштик!');
});

test('Карачаево-балкарский: сказки — только подлинные тексты из учебников, с переводом и пересказом', () => {
  const tales = TEXTS.filter(t => t.topic === 'Сказки');
  assert.ok(tales.length >= 10);
  for (const t of tales) {
    assert.ok(t.id.startsWith('krc-tb-'), `самодельная сказка ${t.id}`);
    assert.ok(t.translation && t.summary, t.id);
  }
});

test('Карачаево-балкарский: 50 новых уроков — 10 курсов по 5, у каждого урока теория и не меньше 6 заданий', async () => {
  const { MORE_COURSES } = await import('../public/js/data/krc/grammar-more.js');
  assert.equal(MORE_COURSES.length, 10);
  for (const c of MORE_COURSES) {
    assert.equal(c.lessons.length, 5, c.id);
    assert.ok(['A1', 'A2', 'B1'].includes(c.level), c.id);
    for (const l of c.lessons) {
      assert.ok(l.theory.length > 200, l.id);
      assert.ok(l.exercises.length >= 6, l.id);
    }
  }
  assert.ok(ALL_LESSONS.length >= 75);
});

test('Карачаево-балкарский: видеоматериалы — фильмы и мультфильмы с рабочими ссылками', async () => {
  const { VIDEOS, VIDEO_KINDS, VIDEO_CATALOGS } = await import('../public/js/data/krc/videos.js');
  assert.ok(VIDEOS.filter(v => v.kind === 'cartoon').length >= 10);
  assert.ok(VIDEOS.filter(v => v.kind === 'film').length >= 5);
  assert.equal(new Set(VIDEOS.map(v => v.id)).size, VIDEOS.length);
  assert.equal(new Set(VIDEOS.map(v => v.href)).size, VIDEOS.length);
  for (const v of [...VIDEOS, ...VIDEO_CATALOGS]) {
    assert.match(v.href, /^https:\/\//, v.title);
    assert.ok(v.title && v.desc, v.href);
  }
  for (const v of VIDEOS) {
    assert.ok(VIDEO_KINDS[v.kind], v.id);
    assert.match(v.level, /^(A1|A2|B1|B2)$/, v.id);
  }
});

test('Карачаево-балкарский: туугъан — «родившийся»', () => {
  for (const form of ['туугъан', 'туугъанны', 'туугъанланы']) assert.match(lookup(form).translation, /^родившийся/, form);
  assert.equal(lookup('туугъанды').word, 'тууаргъа');
});

test('Карачаево-балкарский: сынамагъанем — «я не испытывал»', () => {
  assert.match(lookup('сынамагъанем').translation, /^я не испытывал/);
  assert.match(lookup('Сынамагъанем,').translation, /^я не испытывал/);
  assert.equal(lookup('сынаргъа').translation, 'испытывать, пробовать');
});

test('Карачаево-балкарский: сенге — «тебя; тебе»', () => {
  assert.match(lookup('сенге').translation, /^тебя; тебе/);
  assert.equal(lookup('сен').translation.split(',')[0], DICT.get('сен').split(',')[0]);
});

test('Карачаево-балкарский: атлы — «всадник»', () => {
  for (const form of ['атлы', 'атлыгъа']) assert.match(lookup(form).translation, /^всадник/, form);
});

test('Карачаево-балкарский: мурдар — «убийца»', () => {
  for (const form of ['мурдар', 'мурдарны']) assert.match(lookup(form).translation, /^убийца/, form);
});

test('Карачаево-балкарский: ал болуб — «быть началом»', () => {
  assert.match(lookup('ал').translation, /ал болуб — быть началом/);
});

test('Карачаево-балкарский: кёсеу — «угли»', () => {
  for (const form of ['кёсеу', 'кёсеуню']) assert.match(lookup(form).translation, /^угли/, form);
});

test('Карачаево-балкарский: тексты для чтения A1–B2 с переводом и рисунками', async () => {
  const { hasArt } = await import('../public/js/text-art.js');
  const r = TEXTS.filter(t => t.id.startsWith('krc-r-'));
  assert.equal(r.length, 9);
  for (const lv of ['A1', 'A2', 'B1', 'B2']) assert.ok(r.some(t => t.level === lv), lv);
  for (const t of r) {
    assert.ok(hasArt(t) && t.translation && t.note, t.id);
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, `${t.id}: абзацы перевода`);
  }
  assert.equal(new Set(r.map(t => t.art)).size, 9);
  // слова, которые раньше разбирались неверно
  assert.equal(lookup('салдыкъ').word, 'салыргъа');
  assert.equal(lookup('къуюлмайды').word, 'къуюлургъа');
  assert.equal(lookup('элледе').word, 'эл');
  assert.equal(lookup('къырал').word, 'къырал');
});

test('Карачаево-балкарский: тюшерге — «спускаться, попадать»', () => {
  for (const form of ['тюшерге', 'тюшгенди', 'тюшсе']) assert.match(lookup(form).translation, /^спускаться, попадать/, form);
});

test('Карачаево-балкарский: ёлюр от — «яд»', () => {
  for (const form of ['Ёлюр', 'отну']) assert.match(lookup(form).translation, /ёлюр от — яд/, form);
});

test('Карачаево-балкарский: джаталмайма — «не могу лежать»', () => {
  assert.match(lookup('джаталмайма').translation, /^не могу лежать/);
});

// Карачаево-балкарско-русский словарь (1989), с. 748: шам — 1) священный 2) родной 3) прекрасный.
test('Карачаево-балкарский: шам — «священный; родной; прекрасный»', () => {
  assert.equal(lookup('шам').translation, 'священный; родной; прекрасный');
});

// Словарь 1989, с. 735: чичек — цветок; с. 732: чечек — оспа.
test('Карачаево-балкарский: цветок — чичек, а не чечек (оспа)', () => {
  assert.match(lookup('чичек').translation, /^цветок/);
  assert.match(lookup('чичекле').translation, /цвет/);
});

test('Карачаево-балкарский: джалын — «копоть», джалынсыз — «без копоти»', () => {
  assert.match(lookup('джалын').translation, /^копоть/);
  assert.match(lookup('джалынсыз').translation, /^без копоти/);
});

test('Карачаево-балкарский: къыбба — «клубок ниток»', () => {
  for (const form of ['къыбба', 'къыббала']) assert.equal(lookup(form).translation, 'клубок ниток', form);
});

test('Карачаево-балкарский: къурукъ — «верёвка (бельевая)»', () => {
  for (const form of ['къурукъ', 'къурукълада']) assert.equal(lookup(form).translation, 'верёвка (бельевая)', form);
});

test('Карачаево-балкарский: сусаб — «напиток: айран, разбавленный водой»', () => {
  assert.equal(lookup('сусаб').translation, 'напиток: айран, разбавленный водой');
});

test('Карачаево-балкарский: тогъузаулан — «девятеро»', () => {
  assert.equal(lookup('тогъузаулан').translation, 'девятеро');
});

test('Карачаево-балкарский: «Турнала» — полный текст и подстрочник', () => {
  const t = TEXTS.find(x => x.id === 'krc-song-turnala');
  assert.equal(t.body.split('\n\n').length, 5);
  assert.equal(t.translation.split('\n\n').length, 5);
  assert.match(t.note, /Альберт Узденов/);
});

test('Карачаево-балкарский: «Айран аякъ» — песня Альберта Узденова с подстрочником', () => {
  const t = TEXTS.find(x => x.id === 'krc-song-ayran-ayak');
  assert.equal(t.body.split('\n\n').length, 4);
  assert.equal(t.translation.split('\n\n').length, 4);
  assert.match(t.note, /Альберт Узденов/);
  assert.match(lookup('аякъны').translation, /чаша/);
});

test('Карачаево-балкарский: «Тау къушну уясы» — песня Альберта Узденова с подстрочником', () => {
  const t = TEXTS.find(x => x.id === 'krc-song-tau-kush');
  assert.equal(t.body.split('\n\n').length, 5);
  assert.equal(t.translation.split('\n\n').length, 5);
  assert.match(t.note, /Альберт Узденов/);
  assert.ok(!/favicon|yandex|Перейти/.test(t.body));
});

test('Карачаево-балкарский: медведь — айю', () => {
  assert.equal(lookup('айю').translation, 'медведь');
  assert.equal(lookup('айюле').word, 'айю');
});

test('Карачаево-балкарский: стихи — не меньше четырёх строф и перевод', () => {
  for (const id of ['krc-p-mountains', 'krc-p-mother', 'krc-p-winter-night', 'krc-p-homeland']) {
    const t = TEXTS.find(x => x.id === id);
    assert.ok(t.body.split('\n\n').length >= 4, id);
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, id);
  }
});

test('Карачаево-балкарский: «на улице» — эшикде, а не тышында', () => {
  for (const t of TEXTS) assert.ok(!/[Тт]ыш(ында|ына)/.test(t.body), t.id);
  assert.match(lookup('эшикде').translation, /на улице/);
});

test('Карачаево-балкарский: салады — «класть», а не «труп»; «Шорпа» с переводом', () => {
  for (const w of ['салады', 'саладыла', 'саласа']) assert.equal(lookup(w).word, 'салыргъа', w);
  const t = TEXTS.find(x => x.id === 'krc-shorpa');
  assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length);
  assert.match(t.body, /Аш татлы болсун!/);
  for (const x of TEXTS) assert.ok(!/(^|[^\p{L}])[Аа]ш болсун/u.test(x.body), `${x.id}: «Аш болсун» — правильно «Аш татлы болсун»`);
  assert.match(t.body, /туз атады/);
  assert.match(lookup('атады').translation, /солить/);
});

test('Карачаево-балкарский: на санках катаются — чана бла учадыла', () => {
  for (const t of TEXTS) assert.ok(!/чана бла ойна/.test(t.body), t.id);
  assert.match(lookup('учадыла').translation, /кататься/);
});

test('Карачаево-балкарский: предложение не кончается на «бар» — пишем «барды»', async () => {
  const { TEXTBOOK_TEXTS = [] } = await import('../public/js/data/krc/textbook-texts.js').catch(() => ({}));
  const authentic = new Set(TEXTBOOK_TEXTS.map(t => t.id));
  // повелительное «бар!» (иди!) и народная загадка — исключения
  const imperative = /(джолгъа|сау|эмчиге|тюз|къошха|бере|да) бар[.!]/i;
  for (const t of TEXTS.filter(x => !authentic.has(x.id) && !x.id.startsWith('krc-riddles'))) {
    for (const m of t.body.matchAll(/(?<![\p{L}-])\p{L}+ бар[.?»]/gu)) assert.ok(imperative.test(m[0]), `${t.id}: ${m[0]}`);
  }
  assert.match(lookup('барды').translation, /^есть/);
});

test('Карачаево-балкарский: снеговик — буз акка', () => {
  for (const t of TEXTS) assert.ok(!/къардан адам/i.test(t.body), t.id);
  assert.match(lookup('акка').translation, /снеговик/);
});
