// Напоминания на телефон (Web Push) — без внешних сервисов и без npm-пакетов.
//  • Ученик сам включает их в профиле: браузер выдаёт «подписку» (адрес push-сервиса Google/Apple/Mozilla),
//    сервер хранит её у пользователя вместе со временем напоминания и часовым поясом.
//  • Раз в минуту сервер смотрит, у кого наступило время, а занятий сегодня ещё не было, и шлёт уведомление
//    от ёжика Кирпи. Позанимался — сегодня больше не беспокоим. Не больше двух напоминаний в день.
//  • Ключи VAPID (подпись сервера для push-сервисов) создаются сами при первом запуске и хранятся в базе.
//    Можно задать свои: VAPID_PUBLIC_KEY и VAPID_PRIVATE_KEY (base64url), VAPID_SUBJECT (mailto: или https:).
//  • Шифрование содержимого — RFC 8291 (aes128gcm), подпись — RFC 8292 (VAPID, ES256): всё на node:crypto.
// Маршруты:
//   GET  /api/push/key                      -> {key}  публичный ключ для pushManager.subscribe (без входа)
//   GET  /api/push                          -> {on, time, streak, devices}
//   POST /api/push/subscribe {subscription, time, tz, streak}
//   POST /api/push/settings  {time, tz, streak}
//   POST /api/push/unsubscribe {endpoint}   (без endpoint — выключить на всех устройствах)
//   POST /api/push/test                     -> пробное уведомление прямо сейчас
import crypto from 'node:crypto';
import { safePushEndpoint } from './security.js';

const b64u = buf => Buffer.from(buf).toString('base64url');
const unb64u = s => Buffer.from(String(s), 'base64url');

// ---------- ключи VAPID ----------
export function makeVapid() {
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const jwk = privateKey.export({ format: 'jwk' });
  return { publicKey: b64u(Buffer.concat([Buffer.from([4]), unb64u(jwk.x), unb64u(jwk.y)])), privateKey: jwk.d };
}
function privateKeyObject({ publicKey, privateKey }) {
  const pub = unb64u(publicKey);
  return crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: privateKey, x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) } });
}

/** Заголовок Authorization для push-сервиса: JWT (ES256) с адресатом = origin push-сервиса. */
export function vapidAuth(endpoint, vapid, subject, now = Date.now()) {
  const header = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = b64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject }));
  const sig = crypto.sign('sha256', Buffer.from(`${header}.${claims}`), { key: privateKeyObject(vapid), dsaEncoding: 'ieee-p1363' });
  return `vapid t=${header}.${claims}.${b64u(sig)}, k=${vapid.publicKey}`;
}

/** Шифрование содержимого уведомления для конкретной подписки (RFC 8291, одна запись aes128gcm). */
export function encrypt(payload, keys, salt = crypto.randomBytes(16)) {
  const uaPublic = unb64u(keys.p256dh), authSecret = unb64u(keys.auth);
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const shared = ecdh.computeSecret(uaPublic);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', shared, authSecret, keyInfo, 32));
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const body = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const head = Buffer.alloc(21); salt.copy(head, 0); head.writeUInt32BE(4096, 16); head[20] = asPublic.length;
  return Buffer.concat([head, asPublic, body]);
}
function safe(f) { try { return f(); } catch { return null; } }

// ---------- время ученика ----------
export function localNow(tz, now = Date.now()) {
  let parts;
  try { parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(now)); }
  catch { return localNow('UTC', now); }
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
const shiftDay = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
export const parseTime = t => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const validTz = tz => typeof tz === 'string' && tz.length < 64 && !!safe(() => new Intl.DateTimeFormat('en', { timeZone: tz }));

export const STREAK_AT = 21 * 60 + 30; // «серия под угрозой» — вечером, если весь день не занимались
const DAILY_LATE = 3 * 60;              // проспали время (сервер спал) — догоняем, но не позже чем через 3 часа

// ---------- тексты от Кирпи ----------
const LANG = {
  en: ['Hi!', 'английского'], tr: ['Merhaba!', 'турецкого'], de: ['Hallo!', 'немецкого'], el: ['Γεια σου!', 'греческого'],
  ar: ['Marhaba!', 'арабского'], krc: ['Салам!', 'карачаево-балкарского']
};
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many; };
const pick = (list, seed) => list[[...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % list.length];

export function reminderText(kind, { lang = 'en', streak = 0, missed = 0, day = '' } = {}) {
  const [hi, gen] = LANG[lang] || LANG.en;
  const days = `${streak} ${plural(streak, 'день', 'дня', 'дней')}`;
  if (kind === 'test') return { title: 'Кирпи на связи 🦔', body: 'Так будут выглядеть напоминания. До встречи на тренировке!' };
  if (kind === 'streak') return { title: 'Кирпи волнуется 🔥', body: `До полуночи совсем немного. Одна короткая тренировка — и серия ${days} продолжится.` };
  if (streak >= 2) return { title: `Серия ${days} ждёт вас 🔥`, body: `${hi} Сегодня занятий ещё не было. Пара минут ${gen} — и серия продолжится.` };
  if (missed >= 2) return { title: 'Кирпи скучает 🦔', body: `${hi} Мы не виделись ${missed} ${plural(missed, 'день', 'дня', 'дней')}. Начнём с короткой тренировки?` };
  return pick([
    { title: 'Кирпи проголодался 🍎', body: `${hi} Пять минут ${gen} — и у Кирпи будет яблоко.` },
    { title: 'Пора заниматься 🦔', body: `${hi} Кирпи приготовил слова для повторения. Одна тренировка — и день засчитан.` },
    { title: 'Миска Кирпи пустая 🍎', body: `${hi} Каждые несколько очков опыта — яблоко для ёжика. Покормим?` }
  ], day + lang);
}

/** Что пора отправить ученику сейчас: 'daily', 'streak' или null. Чистая функция — проверяется в тестах. */
export function dueReminder(user, now = Date.now()) {
  const p = user.push;
  if (!p?.subs?.length) return null;
  const { day, min } = localNow(p.tz, now);
  const s = user.state || {};
  if ((s.xpLog?.[day] || 0) > 0 || s.lastActive === day) return null; // уже занимались сегодня
  const sent = p.sent?.day === day ? p.sent.kinds || [] : [];
  const at = parseTime(p.time) ?? 19 * 60;
  const streak = s.lastActive === shiftDay(day, -1) ? s.streak || 0 : 0;
  const missed = s.lastActive ? daysBetween(s.lastActive, day) - 1 : 0;
  const ctx = { lang: s.lang || 'en', streak, missed, day };
  if (!sent.includes('daily') && min >= at && min - at <= DAILY_LATE) {
    // Давно не заходил — не надоедаем каждый день: после недели тишины напоминаем раз в три дня
    if (missed >= 7 && missed % 3 !== 0) return null;
    return { kind: 'daily', day, ...ctx };
  }
  if (p.streak !== false && streak >= 2 && !sent.includes('streak') && min >= STREAK_AT && min >= at + 60) return { kind: 'streak', day, ...ctx };
  return null;
}

// ---------- модуль для server.js ----------
export function createPush({ getDb, persist, send, readJson, env = process.env, fetchImpl = (...a) => fetch(...a), log = console }) {
  const vapid = () => {
    if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) return { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
    const db = getDb();
    if (!db.vapid?.publicKey) { db.vapid = makeVapid(); persist(); }
    return db.vapid;
  };
  const subject = () => env.VAPID_SUBJECT || 'https://github.com/stokhch/lingua';

  /** Отправить одно уведомление на одну подписку. Возвращает HTTP-статус push-сервиса (0 — нет связи). */
  async function deliver(sub, message) {
    if (!safePushEndpoint(sub.endpoint)) return 410; // не внешний push-сервис — подписку выбрасываем
    const body = encrypt(JSON.stringify(message), sub.keys);
    try {
      const r = await fetchImpl(sub.endpoint, {
        method: 'POST', body, signal: AbortSignal.timeout(10000),
        headers: { Authorization: vapidAuth(sub.endpoint, vapid(), subject()), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '14400', Urgency: 'normal' }
      });
      return r.status;
    } catch { return 0; }
  }

  /** Всем устройствам ученика; мёртвые подписки (404/410 — приложение удалили или запретили) выбрасываем. */
  async function notifyUser(user, message) {
    const subs = user.push?.subs || [];
    const codes = await Promise.all(subs.map(s => deliver(s, message)));
    const alive = subs.filter((_, i) => codes[i] !== 404 && codes[i] !== 410);
    if (alive.length !== subs.length) { user.push.subs = alive; persist(); }
    return codes.filter(c => c >= 200 && c < 300).length;
  }

  let running = false, stopping = false;
  async function tick(now = Date.now()) {
    if (running || stopping) return 0;
    running = true;
    let n = 0;
    try {
      for (const user of Object.values(getDb().users)) {
        if (stopping) break;
        const due = dueReminder(user, now);
        if (!due) continue;
        const p = user.push;
        if (p.sent?.day !== due.day) p.sent = { day: due.day, kinds: [] };
        p.sent.kinds.push(due.kind); persist(); // отмечаем до отправки, чтобы не задвоить при сбое
        const t = reminderText(due.kind, due);
        if (await notifyUser(user, { ...t, url: '/#home', tag: 'lingva-reminder' })) n++;
      }
    } catch (e) { log.error?.('Напоминания:', e.message); }
    finally { running = false; }
    return n;
  }

  const view = u => ({ on: !!u.push?.subs?.length, time: u.push?.time || '19:00', streak: u.push?.streak !== false, devices: u.push?.subs?.length || 0 });
  function applySettings(u, b) {
    u.push ||= { subs: [] };
    if (parseTime(b.time) !== null) u.push.time = b.time;
    if (validTz(b.tz)) u.push.tz = b.tz;
    if (typeof b.streak === 'boolean') u.push.streak = b.streak;
  }

  return {
    tick, notifyUser, vapid,
    stop() { stopping = true; },
    handlePublic(route, req, res) {
      if (route === 'GET /api/push/key') { send(res, 200, { key: vapid().publicKey }); return true; }
      return false;
    },
    async handle(route, req, res, session) {
      const u = session.user;
      if (route === 'GET /api/push') return send(res, 200, view(u));
      if (route === 'POST /api/push/subscribe') {
        const b = await readJson(req), sub = b.subscription || {};
        let ok = false;
        try { ok = safePushEndpoint(sub.endpoint) && unb64u(sub.keys?.p256dh).length === 65 && unb64u(sub.keys?.auth).length >= 16; } catch {}
        if (!ok) return send(res, 400, { error: 'Браузер не дал подписку на уведомления' });
        applySettings(u, b);
        u.push.subs = [...(u.push.subs || []).filter(s => s.endpoint !== sub.endpoint), { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, at: Date.now() }].slice(-5);
        persist();
        return send(res, 200, view(u));
      }
      if (route === 'POST /api/push/settings') { applySettings(u, await readJson(req)); persist(); return send(res, 200, view(u)); }
      if (route === 'POST /api/push/unsubscribe') {
        const { endpoint } = await readJson(req);
        if (u.push) { u.push.subs = endpoint ? (u.push.subs || []).filter(s => s.endpoint !== endpoint) : []; persist(); }
        return send(res, 200, view(u));
      }
      if (route === 'POST /api/push/test') {
        if (!u.push?.subs?.length) return send(res, 400, { error: 'Напоминания выключены' });
        const sent = await notifyUser(u, { ...reminderText('test'), url: '/#home', tag: 'lingva-test' });
        return sent ? send(res, 200, { ok: true, sent }) : send(res, 502, { error: 'Push-сервис не принял уведомление. Попробуйте выключить и снова включить напоминания.' });
      }
      return false;
    }
  };
}
