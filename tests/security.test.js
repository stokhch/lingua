import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeState, RateLimit, clientIp, safePushEndpoint, hashToken, migrateSessions, cleanName, DAY_XP_CAP } from '../security.js';

const NOW = Date.parse('2026-12-06T12:00:00Z');

test('Дневная цель от 100 до 500 XP, по умолчанию 200 XP', () => {
  for (const [next, prev, expected] of [
    [{}, null, 200],
    [{ goal: 0 }, null, 100],
    [{ goal: 800 }, null, 500],
    [{ goal: '500' }, null, 500],
    [{ goal: 30 }, null, 100],
    [{ goal: 175 }, null, 175],
    [{ goal: '20' }, null, 100],
    [{}, { goal: 50 }, 100]
  ]) {
    sanitizeState(next, prev, NOW);
    assert.equal(next.goal, expected);
  }
});

test('прогресс: числа остаются числами (HTML в рейтинге невозможен)', () => {
  const s = { xp: '<img src=x onerror=alert(1)>', streak: '<b>', bestStreak: {}, xpLog: { '2026-12-06': '<i>' }, lastActive: '<script>', lang: '"><svg>', coins: 'x',
    days: { '2026-12-06': { x: { en: '<b>', '<x>': 5 }, t: '<b>', a: 3, c: 9, r: null } }, placement: { en: { level: '<b>B1</b>' } }, badges: { 'xp-1000': '<b>', ok: 5 } };
  sanitizeState(s, null, NOW);
  assert.equal(s.xp, 0); assert.equal(s.streak, 0); assert.equal(s.bestStreak, 0); assert.equal(s.coins, 0);
  assert.deepEqual(s.xpLog, {}); assert.equal(s.lastActive, null); assert.equal(s.lang, 'en');
  assert.deepEqual(s.days['2026-12-06'], { x: { en: 0 }, t: 0, a: 3, c: 3, r: 0 });
  assert.equal(s.placement.en.level, null);
  assert.deepEqual(s.badges, { ok: 5 });
});

test('прогресс: опыт нельзя «нарисовать» без дневника и сверх дневного предела', () => {
  const prev = { xp: 100, xpLog: { '2026-12-05': 100 }, streak: 1, bestStreak: 1 };
  const next = { xp: 1e9, xpLog: { '2026-12-05': 100, '2026-12-06': 1e9 }, streak: 999, bestStreak: 999 };
  const fixes = sanitizeState(next, prev, NOW);
  assert.equal(next.xpLog['2026-12-06'], DAY_XP_CAP);
  assert.equal(next.xp, 100 + DAY_XP_CAP);
  assert.equal(next.streak, 3);
  assert.equal(next.bestStreak, 3);
  assert.ok(fixes.includes('xp') && fixes.includes('streak'));
});

test('прогресс: честные занятия проходят без поправок', () => {
  const prev = { xp: 150, xpLog: { '2026-12-05': 100, '2026-12-06': 50 }, streak: 2, bestStreak: 5 };
  const next = { xp: 180, xpLog: { '2026-12-05': 100, '2026-12-06': 80 }, streak: 2, bestStreak: 5, lastActive: '2026-12-06' };
  assert.deepEqual(sanitizeState(next, prev, NOW), []);
  assert.equal(next.xp, 180);
  // перенос прогресса гостя в новый аккаунт: опыт равен сумме дневника
  const first = { xp: 500, xpLog: { '2026-10-01': 300, '2026-12-06': 200 }, streak: 1 };
  assert.deepEqual(sanitizeState(first, null, NOW), []);
  // старый аккаунт, у которого опыта больше суммы дневника, не теряет его
  const old = { xp: 5000, xpLog: { '2026-12-06': 10 } };
  assert.deepEqual(sanitizeState({ xp: 5020, xpLog: { '2026-12-06': 30 } }, old, NOW), []);
  // сброс прогресса разрешён
  const reset = { xp: 0, xpLog: {} };
  assert.deepEqual(sanitizeState(reset, prev, NOW), []);
});

test('прогресс: давно прошедшие дни задним числом не дописываются, будущие — отбрасываются', () => {
  const prev = { xp: 10, xpLog: { '2026-10-01': 10 } };
  const next = { xp: 3010, xpLog: { '2026-10-01': 3000, '2030-01-01': 5 } };
  sanitizeState(next, prev, NOW);
  assert.deepEqual(next.xpLog, { '2026-10-01': 10 });
  assert.equal(next.xp, 10);
});

test('лимит запросов', () => {
  const l = new RateLimit(2, 1000);
  assert.equal(l.hit('a', 0), false); assert.equal(l.hit('a', 1), false); assert.equal(l.hit('a', 2), true);
  assert.equal(l.hit('a', 2000), false);
  assert.equal(l.over('b'), false);
});

test('адрес посетителя за прокси Render', () => {
  const req = { headers: { 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }, socket: { remoteAddress: '10.0.0.1' } };
  assert.equal(clientIp(req, { RENDER: 'true' }), '203.0.113.5');
  assert.equal(clientIp(req, {}), '10.0.0.1');
  assert.equal(clientIp({ headers: { 'x-forwarded-for': 'junk' }, socket: { remoteAddress: '10.0.0.1' } }, { RENDER: 'true' }), '10.0.0.1');
});

test('push только на внешние https-сервисы', () => {
  assert.ok(safePushEndpoint('https://fcm.googleapis.com/fcm/send/abc'));
  assert.ok(safePushEndpoint('https://web.push.apple.com/xyz'));
  assert.ok(safePushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/x'));
  for (const bad of ['http://fcm.googleapis.com/x', 'https://127.0.0.1/x', 'https://[::1]/x', 'https://localhost/x', 'https://169.254.169.254/x',
    'https://metadata.google.internal/x', 'https://fcm.googleapis.com:8080/x', 'https://a:b@fcm.googleapis.com/x', 'nonsense'])
    assert.equal(safePushEndpoint(bad), false, bad);
});

test('сессии хранятся хешем, старые переводятся', () => {
  const s = { raw: { userId: 'u', expires: NOW + 1000 }, old: { userId: 'u', expires: NOW - 1 } };
  assert.ok(migrateSessions(s, NOW));
  assert.deepEqual(Object.keys(s), [hashToken('raw')]);
  assert.notEqual(hashToken('raw'), 'raw');
});

test('имя без управляющих символов', () => {
  assert.equal(cleanName('  Ан‮на\u0000  '), 'Анна');
  assert.equal(cleanName('x'.repeat(100)).length, 40);
});

// ---------- сервер целиком ----------
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lingva-sec-'));
  const proc = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: '0', LINGVA_DATA: dir, DATABASE_URL: '' }, stdio: 'pipe' });
  const port = await new Promise((resolve, reject) => {
    let output = '';
    proc.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) resolve(Number(match[1]));
    });
    proc.on('exit', c => reject(new Error('server exited ' + c)));
  });
  const base = `http://127.0.0.1:${port}`;
  const api = async (method, p, body, token) => {
    const r = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, headers: r.headers, json: await r.json().catch(() => null) };
  };
  return { base, api, stop: () => { proc.kill('SIGKILL'); fs.rmSync(dir, { recursive: true, force: true }); } };
}

test('сервер: заголовки, подбор пароля, накрутка опыта, выход из статики', async () => {
  const srv = await startServer();
  try {
    const page = await fetch(srv.base + '/');
    assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
    assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(page.headers.get('x-frame-options'), 'DENY');

    const reg = await srv.api('POST', '/api/register', { email: 'a@b.cd', name: 'Аня', password: 'secret1' });
    assert.equal(reg.status, 201);
    const token = reg.json.token;

    // накрутка: огромный опыт и HTML вместо числа
    await srv.api('PUT', '/api/state', { state: { xp: 0, xpLog: {} } }, token);
    const day = new Date().toISOString().slice(0, 10);
    await srv.api('PUT', '/api/state', { state: { xp: 1e12, xpLog: { [day]: 1e12 }, streak: '<img src=x onerror=alert(1)>' } }, token);
    const st = (await srv.api('GET', '/api/state', null, token)).json.state;
    assert.equal(st.xp, DAY_XP_CAP);
    assert.equal(st.streak, 0);
    const lb = (await srv.api('GET', '/api/leaderboard')).json;
    assert.equal(typeof lb.total[0].xp, 'number');

    // подбор пароля одного аккаунта
    let last;
    for (let i = 0; i < 11; i++) last = await srv.api('POST', '/api/login', { email: 'a@b.cd', password: 'wrong' + i });
    assert.equal(last.status, 429);
    assert.equal((await srv.api('POST', '/api/login', { email: 'a@b.cd', password: 'secret1' })).status, 429);

    // выход сессии и плохие запросы не роняют сервер
    assert.equal((await srv.api('POST', '/api/logout', null, token)).status, 200);
    assert.equal((await srv.api('GET', '/api/me', null, token)).status, 401);
    const odd = await fetch(srv.base + '/%E0%A4%A');
    assert.ok(odd.status < 600);
    assert.equal((await fetch(srv.base + '/api/health')).status, 200);
  } finally { srv.stop(); }
});
