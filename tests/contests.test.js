import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ownerEmail, isOwner, contestBounds, learnedByLang, contestsReport } from '../contests.js';
import { buildPrecache } from '../precache.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DAY = 86400000, now = Date.parse('2026-03-10T12:00:00Z');
const day = Date.parse('2026-03-10T00:00:00Z'), bounds = { day, week: day - 6 * DAY };
const got = at => ({ known: true, knownByTraining: true, learnedAt: at });
const state = {
  lang: 'en', words: { a: got(day), b: got(day - 1), c: got(bounds.week), d: got(bounds.week - 1), e: { known: now }, f: {} },
  byLang: { tr: { words: { ev: got(now) } }, de: { words: { alt: got(day - 30 * DAY) } } }
};

test('слова считаются по языкам за день и неделю, без старых и отмеченных «Знаю»', () => {
  assert.deepEqual(learnedByLang(state, bounds, now), { en: [1, 3], tr: [1, 1] });
  assert.deepEqual(learnedByLang(null, bounds, now), {});
});

test('в отчёте только выучившие слова, скрывшиеся с пометкой, без e-mail и id', () => {
  const r = contestsReport({ a: { id: 'a', name: 'Аня', email: 'a@x.ru', state: { ...state, hideFromAll: true } }, b: { id: 'b', name: 'Боря', email: 'b@x.ru', state: null } }, bounds, now);
  assert.equal(r.total, 2);
  assert.deepEqual(r.people.map(p => [p.name, p.hidden]), [['Аня', true]]);
  assert.ok(!JSON.stringify(r).includes('@') && !('id' in r.people[0]));
});

test('границы берутся по часам смотрящего, а неверные заменяются', () => {
  const q = (d, w) => contestBounds(new URLSearchParams({ day: d, week: w }), now);
  const local = day - 3 * 3600_000;
  assert.deepEqual(q(local, local - 6 * DAY), { day: local, week: local - 6 * DAY });
  for (const bad of [['x', 'y'], [day, 0], [0, 0], [day, day + 1]]) assert.deepEqual(q(...bad), bounds);
});

test('владелец — LINGVA_OWNER или единственный модератор', () => {
  assert.equal(ownerEmail({ LINGVA_OWNER: ' Me@X.ru ', LINGVA_ADMINS: 'a@x.ru' }), 'me@x.ru');
  assert.equal(ownerEmail({ LINGVA_ADMINS: 'A@x.ru' }), 'a@x.ru');
  assert.equal(ownerEmail({ LINGVA_ADMINS: 'a@x.ru,b@x.ru' }), '');
  assert.equal(ownerEmail({}), '');
  assert.equal(isOwner({ email: '' }, ''), false);
});

test('модуль страницы не скачивается заранее на устройства учеников', async () => {
  const { files } = await buildPrecache(path.join(ROOT, 'public'));
  assert.ok(!files.includes('js/views/contests.js'));
});

test('сервер отдаёт страницу только владельцу', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lingva-contests-'));
  const proc = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: '0', LINGVA_DATA: dir, DATABASE_URL: '', LINGVA_OWNER: 'me@x.ru', LINGVA_ADMINS: 'mod@x.ru' }, stdio: 'pipe' });
  try {
    const port = await new Promise((resolve, reject) => {
      let out = '';
      proc.stdout.on('data', c => { out += c; const m = out.match(/localhost:(\d+)/); if (m) resolve(m[1]); });
      proc.on('exit', c => reject(new Error('server exited ' + c)));
    });
    const api = async (method, p, body, token) => {
      const r = await fetch(`http://127.0.0.1:${port}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
      return { status: r.status, json: await r.json() };
    };
    const reg = async (email, name) => (await api('POST', '/api/register', { email, name, password: 'secret1' })).json;
    const me = await reg('me@x.ru', 'Хозяин'), mod = await reg('mod@x.ru', 'Модератор'), ann = await reg('ann@x.ru', 'Аня');
    assert.equal(me.user.owner, true);
    assert.ok(!('owner' in mod.user) && !('owner' in ann.user));
    await api('PUT', '/api/state', { state: { lang: 'tr', words: { ev: { w: 'ev', t: 'дом', ...got(Date.now()) } } } }, ann.token);
    assert.equal((await api('GET', '/api/contests')).status, 401);
    assert.equal((await api('GET', '/api/contests', null, ann.token)).status, 404);
    assert.equal((await api('GET', '/api/contests', null, mod.token)).status, 404);
    const r = await api('GET', '/api/contests', null, me.token);
    assert.equal(r.status, 200);
    assert.equal(r.json.total, 3);
    assert.deepEqual(r.json.people.map(p => [p.name, p.langs]), [['Аня', { tr: [1, 1] }]]);
  } finally { proc.kill('SIGKILL'); fs.rmSync(dir, { recursive: true, force: true }); }
});
