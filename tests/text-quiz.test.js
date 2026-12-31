import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { QUIZ_LEVELS, quizFile, loadQuiz, createQuiz, canListenFirst, startsFolded, ONLINE_LISTEN_MAX } from '../public/js/text-quiz.js';
import { shelfOf } from '../public/js/materials.js';

const dir = new URL('../public/js/data/questions/', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const textsOf = async l => (await import(`../public/js/data/${l === 'en' ? '' : l + '/'}texts.js`)).TEXTS;

test('Вопросы: список уровней совпадает с файлами', () => {
  const want = Object.entries(QUIZ_LEVELS).flatMap(([l, lv]) => lv.map(x => `${l}-${x}.json`)).sort();
  assert.deepEqual(readdirSync(dir).sort(), want);
});

test('Вопросы: у каждого 3–4 вопроса с тремя разными ответами, а текст есть и того же уровня', async () => {
  for (const [l, levels] of Object.entries(QUIZ_LEVELS)) {
    const byId = new Map((await textsOf(l)).map(t => [t.id, t]));
    for (const lv of levels) for (const [id, items] of Object.entries(read(`${l}-${lv}.json`))) {
      assert.equal(byId.get(id)?.level, lv, id);
      assert.ok(items.length >= 3 && items.length <= 4, id);
      for (const it of items) {
        assert.equal(it.length, 4, `${id}: ${it[0]}`);
        assert.ok(it.every(x => typeof x === 'string' && x.trim() === x && x), id);
        assert.equal(new Set(it.slice(1)).size, 3, `${id}: ${it[0]}`);
      }
    }
  }
});

test('Вопросы: есть ко всем текстам A0–A2 для чтения, диалогам, сказкам и культуре', async () => {
  for (const [l, levels] of Object.entries(QUIZ_LEVELS)) {
    const have = new Set(levels.flatMap(lv => Object.keys(read(`${l}-${lv}.json`))));
    const miss = (await textsOf(l)).filter(t => /^A/.test(t.level) && ['reading', 'dialogs', 'tales', 'culture'].includes(shelfOf(t)) && !have.has(t.id));
    assert.deepEqual(miss.map(t => t.id), [], l);
  }
});

test('Вопросы: файл загружается один раз, при ошибке — null и новая попытка', async () => {
  let n = 0, ok = false;
  const get = async () => { n++; return { ok, status: 503, json: async () => ({ a: [['q', '1', '2', '3']] }) }; };
  const t = { id: 'a', level: 'A1' };
  assert.equal(await loadQuiz('tr', t, get), null);
  ok = true;
  assert.equal((await loadQuiz('tr', t, get)).length, 1);
  assert.equal(await loadQuiz('tr', { id: 'b', level: 'A1' }, get), null);
  assert.equal(n, 2);
  assert.equal(quizFile('tr', { id: 'c', level: 'B1' }), null);
  assert.equal(quizFile('tr', { id: 'm', level: 'A1', own: true }), null);
  assert.equal(quizFile('tr', { id: 's', level: 'A1', sight: true }), null);
});

test('Вопросы: ошибку можно исправить, но с первого раза она не считается', () => {
  const q = createQuiz([['a?', 'да', 'нет', 'может'], ['b?', '1', '2', '3']]);
  assert.equal(q.answer(0, 'нет'), false);
  assert.equal(q.answer(0, 'да'), true);
  assert.equal(q.complete, false);
  assert.equal(q.answer(1, '1'), true);
  assert.equal(q.complete, true);
  assert.equal(q.first, 1);
});

test('Вопросы: 15 XP за все верные ответы с первого раза, иначе 10; ошибка помнится при новом открытии', () => {
  const items = [['a?', 'да', 'нет', 'может'], ['b?', '1', '2', '3']];
  const all = q => { q.answer(0, 'да'); q.answer(1, '1'); return q.xp; };
  assert.equal(all(createQuiz(items)), 15);
  const missed = new Set(), q = createQuiz(items, missed);
  q.answer(0, 'нет');
  assert.equal(all(q), 10);
  assert.equal(all(createQuiz(items, missed)), 10);
});

test('«Сначала послушать»: не для песен и видео, не в тишине; длинные тексты — только с голосом в системе', () => {
  const env = { speech: true, systemVoice: true, quiet: false }, long = { body: 'x'.repeat(ONLINE_LISTEN_MAX + 1) };
  assert.equal(canListenFirst(long, env), true);
  assert.equal(canListenFirst(long, { ...env, systemVoice: false }), false);
  assert.equal(canListenFirst({ body: 'x' }, { ...env, systemVoice: false }), true);
  assert.equal(canListenFirst({ body: 'x' }, { ...env, quiet: true }), false);
  assert.equal(canListenFirst({ body: 'x', kind: 'song' }, env), false);
  assert.equal(canListenFirst({ body: 'x', yt: 'id' }, env), false);
});

test('текст с озвучкой изначально свёрнут, кроме прочитанных, уже открытых и при выключенном звуке', () => {
  const env = { read: undefined, opened: new Set(), muted: false };
  assert.equal(startsFolded('en:a', env), true);
  assert.equal(startsFolded('en:a', { ...env, read: 1 }), false);
  assert.equal(startsFolded('en:a', { ...env, opened: new Set(['en:a']) }), false);
  assert.equal(startsFolded('en:a', { ...env, muted: true }), false);
});
