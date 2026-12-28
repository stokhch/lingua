import test from 'node:test';
import assert from 'node:assert/strict';
import { lookAlike, likeness, setIndex, ruKind, sameMeaning, markHard, hardCount, canBeHard, decoyLetters } from '../public/js/look-alike.js';
import { meanings } from '../public/js/look-alike.js';
import { politeKind } from '../public/js/meaning-groups.js';
import { similarTiles } from '../public/js/drill-check.js';
import * as en from '../public/js/data/dictionary.js';
import * as tr from '../public/js/data/tr/dictionary.js';

const poolOf = m => [...m.DICT.entries()].map(([w, t]) => ({ w, t }));
const fixed = () => 0.5;

test('Обманки похожи по смыслу: для «яблока» — тоже еда', () => {
  const sets = setIndex(en.SETS), food = new Set(en.SETS.food || []);
  const d = lookAlike({ w: 'apple', t: en.DICT.get('apple') }, poolOf(en), { n: 4, sets, rnd: fixed });
  assert.equal(d.length, 4);
  assert.ok(d.filter(p => sets.get(p.w)?.size && [...sets.get(p.w).keys()].some(s => sets.get('apple').has(s))).length >= 3, d.map(p => p.w).join(', '));
  assert.ok(food.size === 0 || d.some(p => food.has(p.w)));
});

test('Обманки похожи по форме: для «gitmek» — глаголы на -mek с похожим написанием', () => {
  const d = lookAlike({ w: 'gitmek', t: tr.DICT.get('gitmek') }, poolOf(tr), { n: 4, sets: setIndex(tr.SETS), hard: true, rnd: fixed });
  assert.ok(d.every(p => /m[ae]k$/.test(p.w)), d.map(p => p.w).join(', '));
  assert.ok(d.some(p => ['girmek', 'bitmek', 'giymek'].includes(p.w)));
});

test('Турецкий: цвет — к цветам, день недели — к дням, обманки не из песен', () => {
  const sets = setIndex(tr.SETS), pool = poolOf(tr);
  const opts = w => lookAlike({ w, t: tr.DICT.get(w) }, pool, { n: 4, sets, rnd: fixed }).map(p => p.w);
  assert.ok(opts('kırmızı').every(w => ['beyaz', 'mavi', 'sarı', 'siyah', 'yeşil'].includes(w)), opts('kırmızı').join(', '));
  assert.ok(opts('pazartesi').every(w => ['salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'].includes(w)));
  assert.ok(opts('ocak').every(w => ['şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'].includes(w)));
  assert.ok(![...sets.values()].some(m => [...m.keys()].some(id => id.startsWith('song_'))));
});

test('Турецкий: варианты перевода из того же смыслового гнезда, а не просто похожи буквами', () => {
  const sets = setIndex(tr.SETS), pool = poolOf(tr);
  const among = (w, near, min = 4) => {
    const d = lookAlike({ w, t: tr.DICT.get(w) }, pool, { n: 4, sets, rnd: fixed }).map(p => p.t);
    assert.ok(d.filter(t => near.some(x => t.replace(/ё/g, 'е').includes(x))).length >= min, `${w} → ${d.join(' | ')}`);
  };
  among('doğu', ['север', 'юг', 'запад'], 3);
  among('görmek', ['слышать', 'слушать', 'находить', 'искать', 'терять', 'пробовать', 'показывать', 'нюхать', 'трогать']);
  among('tuzlu', ['сладкий', 'кислый', 'горький', 'острый', 'пряный', 'свежий', 'сырой', 'вкусный']);
  among('çatal', ['ложка', 'нож', 'тарелка', 'стакан', 'чашка', 'салфетка', 'поднос']);
  among('kale', ['мечеть', 'церковь', 'дворец', 'памятник', 'фонтан'], 3);
  among('köpek', ['кошка', 'лошадь', 'корова', 'овца', 'коза', 'свинья', 'кролик', 'осёл', 'осел', 'мышь', 'крыса', 'медведь', 'волк', 'лиса', 'лев', 'тигр', 'обезьяна', 'слон', 'верблюд', 'олень']);
  among('sırbistan', ['Греция', 'Турция', 'Болгария', 'Россия', 'Армения', 'Аравия', 'Иран', 'Азербайджан']);
});

test('Цвета — только цвета: «белка», «сердитый» и «Сербия» к ним не относятся', () => {
  const sets = setIndex(tr.SETS), pool = poolOf(tr);
  const opts = w => lookAlike({ w, t: tr.DICT.get(w) }, pool, { n: 4, sets, rnd: fixed }).map(p => p.w);
  assert.ok(!opts('çamaşır').includes('sincap'));
  assert.ok(!opts('kızgın').some(w => ['sarı', 'beyaz', 'siyah', 'mavi'].includes(w)));
});

test('Часть речи: «мечеть» и «ночь» — не глаголы, «здание» и «гостиная» — не прилагательные', () => {
  for (const t of ['мечеть', 'ночь', 'новость', 'шесть', 'почти', 'здание', 'гостиная', 'животное', 'сливочное масло', 'комментарий']) assert.equal(ruKind(t), 'other', t);
  for (const t of ['видеть', 'идти', 'нести', 'помочь', 'получать', 'пить; выпивать', 'учиться', 'печь', 'мыть посуду']) assert.equal(ruKind(t), 'verb', t);
  for (const t of ['синий', 'тихий', 'многие', 'большой', 'похожий', 'уверенный в себе', 'рыжая']) assert.equal(ruKind(t), 'adj', t);
});

test('К вежливой фразе или пожеланию — только вежливые фразы, к обычным словам они не попадают', () => {
  for (const m of [en, tr]) {
    const sets = setIndex(m.SETS), pool = poolOf(m), polite = t => politeKind(meanings(t)) >= 0;
    for (const word of pool.filter(p => polite(p.t))) {
      const d = lookAlike(word, pool, { n: 4, sets, rnd: fixed });
      assert.ok(d.every(p => polite(p.t)), `${word.w} → ${d.map(p => p.t).join(' | ')}`);
    }
    for (const word of pool.filter((p, k) => !polite(p.t) && k % 25 === 0)) {
      const d = lookAlike(word, pool, { n: 4, sets, rnd: fixed });
      assert.ok(!d.some(p => polite(p.t)), `${word.w} → ${d.map(p => p.t).join(' | ')}`);
    }
  }
  const d = lookAlike({ w: 'kolay gelsin', t: tr.DICT.get('kolay gelsin') }, poolOf(tr), { n: 4, sets: setIndex(tr.SETS), rnd: fixed });
  assert.ok(d.every(p => politeKind(meanings(p.t)) === 3), d.map(p => p.t).join(' | '));
});

test('Обманки не повторяют друг друга: «делать» в вариантах один раз', () => {
  const d = lookAlike({ w: 'olmak', t: tr.DICT.get('olmak') }, poolOf(tr), { n: 4, sets: setIndex(tr.SETS), rnd: fixed });
  assert.equal(d.length, 4);
  d.forEach((a, k) => d.slice(k + 1).forEach(b => assert.ok(!sameMeaning(a.t, b.t), `${a.t} = ${b.t}`)));
});

test('Почти синонимы вместе не попадают: «говорить» и «сказать» — два верных ответа', () => {
  const d = lookAlike({ w: 'söylemek', t: tr.DICT.get('söylemek') }, poolOf(tr), { n: 5, sets: setIndex(tr.SETS), rnd: fixed }).map(p => p.w);
  assert.ok(!d.some(w => ['konuşmak', 'demek', 'anlatmak'].includes(w)), d.join(', '));
});

test('Синонимы и дубли не попадают в варианты — второго верного ответа нет', () => {
  assert.ok(sameMeaning('большой, крупный', 'большой'));
  assert.ok(sameMeaning('идти; ходить (пешком)', 'ходить'));
  assert.ok(!sameMeaning('бежать', 'лежать'));
  const pool = [{ w: 'big', t: 'большой' }, { w: 'large', t: 'большой, крупный' }, { w: 'huge', t: 'огромный' }, { w: 'small', t: 'маленький' }, { w: 'small', t: 'маленький' }];
  const d = lookAlike({ w: 'big', t: 'большой' }, pool, { n: 4, field: 't', rnd: fixed });
  assert.deepEqual(d.map(p => p.w).sort(), ['huge', 'small']);
});

test('Похожесть: та же часть речи и похожее написание выше случайного слова', () => {
  const run = { w: 'run', t: 'бежать' };
  assert.ok(likeness(run, { w: 'ran', t: 'бегал' }) > likeness(run, { w: 'table', t: 'стол' }));
  assert.ok(likeness(run, { w: 'swim', t: 'плавать' }) > likeness(run, { w: 'window', t: 'окно' }));
});

test('Задания посложнее: около 20%, без знакомства, конструктора фраз и повторов', () => {
  assert.equal(hardCount(10, 10), 2);
  assert.equal(hardCount(5, 5), 1);
  assert.equal(hardCount(12, 12), 2);
  assert.equal(hardCount(2, 2), 0);
  assert.equal(hardCount(10, 1), 1);
  const steps = Array.from({ length: 20 }, (_, k) => ({ word: { w: 'w' + k }, q: k < 5 ? 'intro' : 'wt' }));
  markHard(steps);
  const hard = steps.filter(s => s.hard);
  assert.equal(hard.length, 4);
  assert.ok(hard.every(s => s.q === 'wt' && s.word.hard));
  assert.ok(!canBeHard({ q: 'review', word: {} }));
  assert.ok(!canBeHard({ q: 'phrase', word: {} }));
  assert.ok(!canBeHard({ q: 'wt', word: {}, again: true }));
  assert.ok(!canBeHard({ q: 'speak', word: { phrase: true } }));
  assert.ok(canBeHard({ q: 'speak', word: {} }));
});

test('Конструктор слов посложнее: лишние буквы, которых нет в слове', () => {
  const d = decoyLetters('house', ['horse', 'mouse', 'hose', 'blouse'], 3, fixed);
  assert.ok(d.length >= 2 && d.length <= 3);
  assert.ok(d.every(ch => !'house'.includes(ch)));
});

test('«Собери перевод»: лишние плитки похожи на слова перевода', () => {
  const t = similarTiles(['я', 'живу', 'в', 'москве'], ['жил', 'живёт', 'кошка', 'стол', 'дом', 'читать'], 4, fixed);
  assert.equal(t.length, 4);
  assert.ok(t.slice(0, 2).includes('живёт'), t.join(', '));
  assert.ok(!t.includes('живу'));
});
