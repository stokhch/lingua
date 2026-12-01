import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { encrypt, vapidAuth, makeVapid, dueReminder, reminderText, localNow, createPush, STREAK_AT } from '../push.js';

const b64u = b => Buffer.from(b).toString('base64url');

// «Браузер»: ключи подписки и расшифровка по RFC 8291 — так, как это делает push-сервис телефона
function browser() {
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const auth = crypto.randomBytes(16);
  const keys = { p256dh: b64u(ecdh.getPublicKey()), auth: b64u(auth) };
  const decrypt = buf => {
    const salt = buf.subarray(0, 16), idlen = buf[20], asPublic = buf.subarray(21, 21 + idlen), body = buf.subarray(21 + idlen);
    assert.equal(buf.readUInt32BE(16), 4096);
    const shared = ecdh.computeSecret(asPublic);
    const ikm = Buffer.from(crypto.hkdfSync('sha256', shared, auth, Buffer.concat([Buffer.from('WebPush: info\0'), ecdh.getPublicKey(), asPublic]), 32));
    const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
    const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
    const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
    d.setAuthTag(body.subarray(-16));
    const plain = Buffer.concat([d.update(body.subarray(0, -16)), d.final()]);
    assert.equal(plain.at(-1), 2); // разделитель последней записи
    return plain.subarray(0, -1).toString('utf8');
  };
  return { keys, decrypt };
}

test('push: содержимое шифруется так, что телефон его расшифрует (RFC 8291)', () => {
  const b = browser();
  const msg = JSON.stringify({ title: 'Кирпи проголодался 🍎', body: 'Merhaba!' });
  assert.equal(b.decrypt(encrypt(msg, b.keys)), msg);
  assert.notDeepEqual(encrypt(msg, b.keys), encrypt(msg, b.keys)); // каждый раз новые соль и ключ
});

test('push: подпись VAPID проверяется публичным ключом сервера', () => {
  const v = makeVapid();
  assert.equal(Buffer.from(v.publicKey, 'base64url').length, 65);
  const h = vapidAuth('https://fcm.googleapis.com/fcm/send/abc', v, 'https://example.org', 1_700_000_000_000);
  const [, jwt, k] = /^vapid t=([^,]+), k=(.+)$/.exec(h);
  assert.equal(k, v.publicKey);
  const [head, claims, sig] = jwt.split('.');
  const c = JSON.parse(Buffer.from(claims, 'base64url'));
  assert.equal(c.aud, 'https://fcm.googleapis.com');
  assert.equal(c.sub, 'https://example.org');
  assert.ok(c.exp > 1_700_000_000);
  const pub = Buffer.from(v.publicKey, 'base64url');
  const key = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33)) } });
  assert.ok(crypto.verify('sha256', Buffer.from(`${head}.${claims}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')));
});

test('push: местное время ученика по часовому поясу', () => {
  const t = Date.parse('2026-12-01T16:30:00Z');
  assert.deepEqual(localNow('Europe/Moscow', t), { day: '2026-12-01', min: 19 * 60 + 30 });
  assert.deepEqual(localNow('Asia/Tokyo', t), { day: '2026-12-02', min: 1 * 60 + 30 });
  assert.deepEqual(localNow('Нет/Такого', t), { day: '2026-12-01', min: 16 * 60 + 30 });
});

const at = (hhmm, day = '2026-12-01') => Date.parse(`${day}T${hhmm}:00+03:00`); // Москва
const user = (state, push = {}) => ({ state: { lang: 'tr', xpLog: {}, ...state }, push: { subs: [{ endpoint: 'https://x' }], time: '19:00', tz: 'Europe/Moscow', ...push } });

test('push: напоминание в выбранное время, только если сегодня не занимались', () => {
  const u = user({ lastActive: '2026-11-30', streak: 1 });
  assert.equal(dueReminder(u, at('18:59')), null);
  assert.equal(dueReminder(u, at('19:00')).kind, 'daily');
  assert.equal(dueReminder(u, at('23:30')), null, 'проспали больше трёх часов — не шлём среди ночи');
  assert.equal(dueReminder(user({ xpLog: { '2026-12-01': 5 } }), at('19:30')), null, 'уже позанимались');
  assert.equal(dueReminder(user({}, { subs: [] }), at('19:30')), null, 'не включено');
  assert.equal(dueReminder({ ...u, push: { ...u.push, sent: { day: '2026-12-01', kinds: ['daily'] } } }, at('19:30')), null, 'уже отправили');
});

test('push: вечером второе напоминание, если серия под угрозой', () => {
  const u = user({ lastActive: '2026-11-30', streak: 12 }, { sent: { day: '2026-12-01', kinds: ['daily'] } });
  assert.equal(dueReminder(u, at('21:00')), null);
  const d = dueReminder(u, at('21:30'));
  assert.equal(d.kind, 'streak'); assert.equal(d.streak, 12);
  assert.equal(dueReminder({ ...u, push: { ...u.push, streak: false } }, at('21:30')), null, 'выключено в настройках');
  assert.equal(dueReminder(user({ lastActive: '2026-11-29', streak: 12 }, { sent: { day: '2026-12-01', kinds: ['daily'] } }), at('21:30')), null, 'серия уже прервалась');
  assert.ok(STREAK_AT > 19 * 60);
});

test('push: тех, кто давно не заходил, не дёргаем каждый день', () => {
  const sent = d => !!dueReminder(user({ lastActive: d }), at('19:05'));
  assert.equal(sent('2026-11-28'), true);  // 2 дня пропуска
  assert.equal(sent('2026-11-23'), false); // 7 дней
  assert.equal(sent('2026-11-21'), true);  // 9 дней — раз в три дня
});

test('push: тексты от Кирпи', () => {
  assert.match(reminderText('daily', { lang: 'tr', streak: 12 }).title, /Серия 12 дней/);
  assert.match(reminderText('daily', { lang: 'tr', streak: 12 }).body, /^Merhaba! .*турецкого/);
  assert.match(reminderText('daily', { lang: 'de', missed: 3 }).body, /3 дня/);
  assert.match(reminderText('streak', { streak: 21 }).body, /21 день/);
  for (const lang of ['en', 'tr', 'de', 'el', 'ar', 'krc', 'xx']) {
    const t = reminderText('daily', { lang, day: '2026-12-01' });
    assert.ok(t.title && t.body && !/undefined/.test(t.body), lang);
  }
});

test('push: сервер шлёт напоминание, не задваивает и выбрасывает удалённые подписки', async () => {
  const b = browser(), calls = [];
  const db = { users: { u1: { id: 'u1', state: { lang: 'el', xpLog: {}, lastActive: '2026-11-30', streak: 3 }, push: { subs: [{ endpoint: 'https://fcm.googleapis.com/a', keys: b.keys }, { endpoint: 'https://web.push.apple.com/gone', keys: b.keys }], time: '19:00', tz: 'Europe/Moscow' } } } };
  const fetchImpl = async (url, opt) => { calls.push({ url, opt }); return { status: url.endsWith('gone') ? 410 : 201 }; };
  const push = createPush({ getDb: () => db, persist() {}, send() {}, readJson: async () => ({}), env: {}, fetchImpl });
  assert.equal(await push.tick(at('18:00')), 0);
  assert.equal(await push.tick(at('19:01')), 1);
  assert.equal(calls.length, 2);
  const msg = JSON.parse(b.decrypt(calls[0].opt.body));
  assert.match(msg.title, /Серия 3 дня/); assert.match(msg.body, /Γεια σου!/);
  assert.equal(calls[0].opt.headers['Content-Encoding'], 'aes128gcm');
  assert.match(calls[0].opt.headers.Authorization, /^vapid t=.+, k=/);
  assert.equal(db.users.u1.push.subs.length, 1, 'подписка с ответом 410 удалена');
  assert.equal(await push.tick(at('19:10')), 0, 'второй раз за день то же не шлём');
  assert.ok(db.vapid.publicKey, 'ключи VAPID создались и лежат в базе');
});

test('push: подписка, настройки и отключение через API', async () => {
  const b = browser(), db = { users: { u1: { id: 'u1', state: {} } } };
  let body = {}, out;
  const push = createPush({ getDb: () => db, persist() {}, send: (res, status, data) => (out = { status, data }), readJson: async () => body, env: {} });
  const session = { user: db.users.u1 };
  push.handlePublic('GET /api/push/key', {}, {});
  assert.equal(out.data.key, db.vapid.publicKey);
  body = { subscription: { endpoint: 'http://evil', keys: b.keys } };
  await push.handle('POST /api/push/subscribe', {}, {}, session);
  assert.equal(out.status, 400);
  body = { subscription: { endpoint: 'https://fcm.googleapis.com/x', keys: b.keys }, time: '08:00', tz: 'Asia/Almaty', streak: false };
  await push.handle('POST /api/push/subscribe', {}, {}, session);
  assert.deepEqual(out.data, { on: true, time: '08:00', streak: false, devices: 1 });
  assert.equal(db.users.u1.push.tz, 'Asia/Almaty');
  body = { time: '25:99', tz: 'Not/AZone' };
  await push.handle('POST /api/push/settings', {}, {}, session);
  assert.equal(db.users.u1.push.time, '08:00'); assert.equal(db.users.u1.push.tz, 'Asia/Almaty');
  body = {};
  await push.handle('POST /api/push/unsubscribe', {}, {}, session);
  assert.equal(out.data.on, false);
  assert.equal(await push.handle('GET /api/other', {}, {}, session), false);
});

test('push: service worker показывает уведомление и открывает Лингву по касанию', async () => {
  const fs = await import('node:fs');
  const sw = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.match(sw, /addEventListener\('push'/);
  assert.match(sw, /showNotification/);
  assert.match(sw, /addEventListener\('notificationclick'/);
});

test('push: на iPhone без иконки на экране — подсказка установить, без поддержки — честно «нет»', async () => {
  globalThis.navigator ??= { userAgent: '', maxTouchPoints: 0 };
  globalThis.window ??= { addEventListener() {} };
  const { support } = await import('../public/js/notify.js');
  const full = { navigator: { serviceWorker: {} }, PushManager: function () {}, Notification: function () {} };
  assert.equal(support(full, false, false), 'ok');
  assert.equal(support(full, true, true), 'ok');
  assert.equal(support(full, true, false), 'ios-install');
  assert.equal(support({ navigator: {} }, true, false), 'ios-install');
  assert.equal(support({ navigator: {} }, false, false), 'no');
});
