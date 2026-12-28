import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createMailer, createPasswordReset, siteUrl, RESET_TTL } from '../password-reset.js';
import { RateLimit } from '../security.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('письма выключены без ключа или отправителя, ошибка Brevo не теряется', async () => {
  assert.equal(createMailer({ env: { BREVO_API_KEY: 'k' } }), null);
  assert.equal(createMailer({ env: { MAIL_FROM: 'a@x.ru' } }), null);
  const mail = createMailer({ env: { BREVO_API_KEY: 'k', MAIL_FROM: 'a@x.ru' }, fetch: async () => new Response('{"code":"unauthorized"}', { status: 401 }) });
  await assert.rejects(mail({ to: 'b@x.ru', subject: 's', text: 't' }), /401 unauthorized/);
});

test('адрес сайта берётся из настроек', () => {
  assert.equal(siteUrl({ LINGVA_URL: 'https://a.ru/', RENDER_EXTERNAL_URL: 'https://b.ru' }), 'https://a.ru');
  assert.equal(siteUrl({ RENDER_EXTERNAL_URL: 'https://b.ru' }), 'https://b.ru');
});

test('просроченная ссылка не действует', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
  const user = { id: 'u', email: 'a@x.ru', password: 'old' }, sent = [];
  const reset = createPasswordReset({
    getDb: () => ({ users: { u: user }, sessions: {} }), persist() {}, send: (res, status) => status, readJson: async req => req,
    mailer: async m => { sent.push(m); }, site: 'https://a.ru', authLimit: new RateLimit(100, 60_000), passwordError: () => '',
    setPassword: (u, p) => { u.password = p; }, signIn: () => ({})
  });
  await reset.handle('POST /api/password/forgot', { email: 'a@x.ru' }, null, 'ip');
  const token = sent[0].text.match(/#reset-([0-9a-f]{64})/)[1];
  t.mock.timers.tick(RESET_TTL);
  assert.equal(await reset.handle('POST /api/password/reset', { token, password: 'newpass' }, null, 'ip'), 400);
  assert.equal(user.password, 'old');
});

// Вместо сети — вывод письма в stdout сервера
const FAKE_MAIL = 'data:text/javascript,' + encodeURIComponent('globalThis.fetch = async (url, o) => { console.log("MAIL " + JSON.stringify({ url, body: JSON.parse(o.body) })); return new Response("{}", { status: 201 }); };');

async function withServer(env, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lingva-reset-'));
  const proc = spawn(process.execPath, ['--import', FAKE_MAIL, 'server.js'], { cwd: ROOT, env: { ...process.env, PORT: '0', LINGVA_DATA: dir, DATABASE_URL: '', BREVO_API_KEY: '', MAIL_FROM: '', ...env }, stdio: ['ignore', 'pipe', 'inherit'] });
  let out = '';
  try {
    const port = await new Promise((resolve, reject) => {
      proc.stdout.on('data', c => { out += c; const m = out.match(/localhost:(\d+)/); if (m) resolve(m[1]); });
      proc.on('exit', c => reject(new Error('server exited ' + c)));
    });
    const call = async (method, url, body, token) => {
      const r = await fetch(`http://localhost:${port}${url}`, { method, headers: { 'Content-Type': 'application/json', Host: 'evil.example', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body && JSON.stringify(body) });
      return { status: r.status, data: await r.json() };
    };
    const mails = () => [...out.matchAll(/^MAIL (.+)$/gm)].map(m => JSON.parse(m[1]));
    await fn({ call, mails, dir });
  } finally { proc.kill('SIGKILL'); fs.rmSync(dir, { recursive: true, force: true }); }
}

test('без настроенной почты сервер так и отвечает', () => withServer({}, async ({ call }) => {
  assert.equal((await call('GET', '/api/health')).data.passwordReset, false);
  assert.equal((await call('POST', '/api/password/forgot', { email: 'a@x.ru' })).status, 503);
}));

test('сброс пароля от письма до входа', () => withServer({ BREVO_API_KEY: 'k', MAIL_FROM: 'from@x.ru', LINGVA_URL: 'https://lingva.test' }, async ({ call, mails, dir }) => {
  assert.equal((await call('GET', '/api/health')).data.passwordReset, true);
  const old = (await call('POST', '/api/register', { email: 'a@x.ru', password: 'oldpass' })).data.token;
  const other = (await call('POST', '/api/register', { email: 'b@x.ru', password: 'oldpass' })).data.token;

  const known = await call('POST', '/api/password/forgot', { email: ' A@x.ru ' });
  const unknown = await call('POST', '/api/password/forgot', { email: 'nobody@x.ru' });
  assert.deepEqual(known, unknown);
  while (!mails().length) await new Promise(r => setTimeout(r, 10));
  assert.equal(mails().length, 1);
  const [{ url, body }] = mails();
  assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
  assert.deepEqual(body.to, [{ email: 'a@x.ru' }]);
  const token = body.textContent.match(/^https:\/\/lingva\.test\/#reset-([0-9a-f]{64})$/m)[1];
  assert.ok(!fs.readFileSync(path.join(dir, 'db.json'), 'utf8').includes(token), 'в базе только хеш');

  // Запрос письма сам по себе ничего не меняет
  assert.equal((await call('GET', '/api/me', null, old)).status, 200);
  assert.equal((await call('POST', '/api/password/reset', { token: 'x', password: 'newpass' })).status, 400);
  assert.equal((await call('POST', '/api/password/reset', { password: 'newpass' })).status, 400);
  // Слишком короткий пароль ссылку не тратит
  assert.equal((await call('POST', '/api/password/reset', { token, password: '123' })).status, 400);

  const done = await call('POST', '/api/password/reset', { token, password: 'newpass' });
  assert.equal(done.status, 200);
  assert.deepEqual(Object.keys(done.data.user).sort(), ['createdAt', 'email', 'id', 'name', 'passwordAt']);
  assert.equal((await call('GET', '/api/me', null, done.data.token)).data.user.email, 'a@x.ru');
  assert.equal((await call('GET', '/api/me', null, old)).status, 401);
  assert.equal((await call('GET', '/api/me', null, other)).status, 200);
  assert.equal((await call('POST', '/api/password/reset', { token, password: 'again12' })).status, 400, 'ссылка одноразовая');
  assert.equal((await call('POST', '/api/login', { email: 'a@x.ru', password: 'oldpass' })).status, 401);
  assert.equal((await call('POST', '/api/login', { email: 'a@x.ru', password: 'newpass' })).status, 200);

  await call('POST', '/api/password/forgot', { email: 'a@x.ru' });
  await call('POST', '/api/password/forgot', { email: 'a@x.ru' });
  assert.equal((await call('POST', '/api/password/forgot', { email: 'a@x.ru' })).status, 429);
}));

test('владелец выдаёт ученику ссылку и без почты, остальные не могут', () => withServer({ LINGVA_OWNER: 'me@x.ru', LINGVA_URL: 'https://lingva.test' }, async ({ call }) => {
  const reg = async (email, name) => (await call('POST', '/api/register', { email, name, password: 'oldpass' })).data;
  const me = await reg('me@x.ru', 'Хозяин'), ann = await reg('ann@x.ru', 'Аня'), bob = await reg('bob@x.ru', 'Боря');
  for (const [url, body] of [['/api/password/find', { q: 'аня' }], ['/api/password/link', { id: ann.user.id }]]) {
    assert.equal((await call('POST', url, body)).status, 401);
    assert.equal((await call('POST', url, body, bob.token)).status, 404);
  }
  const found = (await call('POST', '/api/password/find', { q: 'АНЯ' }, me.token)).data;
  assert.deepEqual(found, { users: [{ id: ann.user.id, name: 'Аня', email: 'ann@x.ru', createdAt: ann.user.createdAt, xp: 0 }], more: false });
  assert.equal((await call('POST', '/api/password/find', { q: ' ' }, me.token)).status, 400);
  for (const id of ['nope', '__proto__', null]) assert.equal((await call('POST', '/api/password/link', { id }, me.token)).status, 404);

  const make = async () => (await call('POST', '/api/password/link', { id: ann.user.id }, me.token)).data.url.match(/^https:\/\/lingva\.test\/#reset-([0-9a-f]{64})$/)[1];
  const first = await make(), second = await make();
  assert.equal((await call('GET', '/api/me', null, ann.token)).status, 200, 'до перехода по ссылке ничего не меняется');
  assert.equal((await call('POST', '/api/password/reset', { token: first, password: 'newpass' })).status, 400, 'новая ссылка отменяет прежнюю');
  assert.equal((await call('POST', '/api/password/reset', { token: second, password: 'newpass' })).data.user.email, 'ann@x.ru');
  assert.equal((await call('POST', '/api/login', { email: 'ann@x.ru', password: 'newpass' })).status, 200);
  assert.equal((await call('GET', '/api/me', null, me.token)).status, 200);
}));

test('новый пароль из профиля: выходят только устройства, где вошли позже', () => withServer({}, async ({ call }) => {
  const login = async password => (await call('POST', '/api/login', { email: 'a@x.ru', password })).data.token;
  const first = (await call('POST', '/api/register', { email: 'a@x.ru', password: 'oldpass' })).data;
  const other = (await call('POST', '/api/register', { email: 'b@x.ru', password: 'oldpass' })).data.token;
  await new Promise(r => setTimeout(r, 5));
  const phone = await login('oldpass');
  await new Promise(r => setTimeout(r, 5));
  const later = await login('oldpass');
  const alive = async t => (await call('GET', '/api/me', null, t)).status === 200;

  assert.equal((await call('POST', '/api/password/change', { password: 'newpass' })).status, 401);
  assert.equal((await call('POST', '/api/password/change', { password: '123' }, phone)).status, 400);
  assert.ok(await alive(later));
  const r = await call('POST', '/api/password/change', { password: 'newpass' }, phone);
  assert.equal(r.status, 200);
  assert.ok(r.data.user.passwordAt > 0 && !('token' in r.data));
  assert.deepEqual([await alive(first.token), await alive(phone), await alive(later), await alive(other)], [true, true, false, true]);
  assert.equal(await login('oldpass'), undefined);
  // Хозяин с более раннего устройства выгоняет всех, кто вошёл после него
  const thief = await login('newpass');
  assert.equal((await call('POST', '/api/password/change', { password: 'mine-again' }, first.token)).status, 200);
  assert.deepEqual([await alive(first.token), await alive(phone), await alive(thief)], [true, false, false]);
}));
