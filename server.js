// Лингва — сервер без внешних зависимостей (Node.js 18+).
// Раздаёт статику из ./public и предоставляет JSON API:
//   POST /api/register {email, name, password}   -> {token, user}
//   POST /api/login    {email, password}         -> {token, user}
//   POST /api/password/change                    -> новый пароль из профиля (password-reset.js)
//   POST /api/password/find|link                 -> ссылка для нового пароля ученика, только владельцу сайта (password-reset.js)
//   POST /api/password/forgot|reset              -> сброс забытого пароля по ссылке из письма (password-reset.js)
//   POST /api/logout
//   GET|HEAD /api/ping                            -> "ok" (text/plain, для будильника cron-job.org)
//   GET  /api/me                                  -> {user}
//   GET  /api/state  / PUT /api/state {state}     -> прогресс пользователя
//   GET  /api/avatar/<хеш>                        -> фото-аватарка ученика (avatar.js; сама аватарка — state.avatar)
//   GET  /api/leaderboard?day=YYYY-MM-DD          -> топ по XP за день, неделю и всего
//   GET  /api/students                            -> все ученики: имя, уровень, XP, стрик, языки (кроме скрывшихся; students.js)
//   GET  /api/contests?day=мс&week=мс            -> кто сколько слов выучил по языкам, только владельцу сайта (contests.js)
//   GET  /api/translate?q=word&lang=en|tr         -> перевод слова, которого нет во встроенном словаре
//   GET  /api/translate-sentence?q=…&lang=en|tr   -> машинный перевод предложения (для чтения)
//   GET  /api/tts?q=…&lang=en|tr|el|de|ar|kk|ru            -> mp3 с озвучкой, когда в браузере нет голоса для языка
//   GET  /api/lookup, /api/inbox, POST /api/inbox(/clear), GET /lingva-extension.zip -> расширение браузера (extension-api.js)
//   GET  /api/invite (без входа), GET /api/social, POST /api/friends, /api/friends/remove|request|respond|cancel|settings, /api/duels, /api/duels/answer -> друзья и дуэли (social.js)
//   GET /api/messages…, POST /api/messages/send|edit|block|report|settings, /api/reports… -> личные сообщения, поздравления и подарки (messages.js)
//   GET /api/feed -> лента событий друзей и одноклассников с реакциями (messages.js, события — feed.js)
//   GET/POST /api/classes…, /api/join, /api/teacher/enable -> учитель, классы и соревнования (teacher.js)
//   GET /api/push/key, GET /api/push, POST /api/push/subscribe|settings|unsubscribe|test -> напоминания на телефон (push.js)
// Данные хранятся в PostgreSQL, если задан DATABASE_URL, иначе в ./data/db.json (см. storage.js).

import http from 'node:http';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { openStore } from './storage.js';
import { StorageConflict } from './postgres-storage.js';
import { createSocial } from './social.js';
import { createTeacher } from './teacher.js';
import { createMessages } from './messages.js';
import { trackProgress } from './feed.js';
import { studentsList, viewerDay } from './students.js';
import { ownerEmail, isOwner, contestBounds, contestsReport } from './contests.js';
import { createExtensionApi } from './extension-api.js';
import { createPush } from './push.js';
import { createTranslator } from './translator.js';
import { scrubNotices } from './public/js/mt-notice.js';
import { fixKrcState } from './public/js/krc-renames.js';
import { fixArState } from './public/js/ar-renames.js';
import { buildPrecache, fileEtag, pickEncoding } from './precache.js';
import { avatarView, avatarPhoto, sanitizeStateAvatar } from './avatar.js';
import { createMailer, createPasswordReset, siteUrl } from './password-reset.js';
import { clientIp, RateLimit, securityHeaders, hashToken, migrateSessions, cleanName, sanitizeState } from './security.js';
import { phraseProgressChanges } from './public/js/phrase-builds.js';
import { wordPracticeChanges } from './public/js/word-practice-sync.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = process.env.LINGVA_DATA || path.join(ROOT, 'data');
const PORT = Number(process.env.PORT || 3000);
const MAX_BODY = 2 * 1024 * 1024;
const SESSION_TTL = 1000 * 60 * 60 * 24 * 30; // 30 дней

// ---------- хранилище ----------
const store = await openStore({ databaseUrl: process.env.DATABASE_URL, dataDir: DATA_DIR });
const db = await store.load({ claimWriter: true }).catch(async error => {
  await store.close();
  throw error;
});
console.log(`Хранилище: ${store.kind === 'postgres' ? 'PostgreSQL (DATABASE_URL)' : DATA_DIR + '/db.json'}`);

// Один запрос записи за раз. Каждый ответ ждёт сохранения изменений,
// которые уже были в памяти к моменту формирования этого ответа.
let saveTimer, saving, saveFailed = false, storageConflict = false, stopping = false;
let changed = 0, committed = 0;
function scheduleSave(delay) {
  if (saveTimer || stopping || storageConflict) return;
  saveTimer = setTimeout(() => { saveTimer = null; void flush(); }, delay);
}
async function saveChanges() {
  const version = changed;
  try {
    await store.save(db);
    committed = version;
    saveFailed = false;
    return true;
  } catch (error) {
    storageConflict = error instanceof StorageConflict;
    saveFailed = true;
    console.error('Не удалось сохранить базу:', error.code || error.message);
    scheduleSave(5000);
    return false;
  }
}
async function flush() {
  if (storageConflict) return false;
  const target = changed;
  clearTimeout(saveTimer);
  saveTimer = null;
  while (committed < target) {
    saving ||= saveChanges().finally(() => { saving = null; });
    if (!await saving) return false;
  }
  return true;
}
function persist() {
  changed++;
  scheduleSave(200);
}
// Раньше служебное предупреждение MyMemory о лимите могло сохраниться в словаре как перевод — убираем
{ let n = 0; for (const u of Object.values(db.users || {})) n += scrubNotices(u.state); if (n) { console.log(`Убрано служебных «переводов» MyMemory: ${n}`); persist(); } }
{ let n = 0; for (const u of Object.values(db.users || {})) n += fixKrcState(u.state); if (n) { console.log(`Исправлено карачаевских слов в словарях учеников: ${n}`); persist(); } }
{ let n = 0; for (const u of Object.values(db.users || {})) n += fixArState(u.state); if (n) { console.log(`Исправлено арабских слов в словарях учеников: ${n}`); persist(); } }

// Сессии в базе — только хеши токенов; числа в прогрессе — только числа (см. security.js)
{
  let changed = migrateSessions(db.sessions);
  for (const u of Object.values(db.users || {})) if (u.state && typeof u.state === 'object') {
    const before = JSON.stringify([u.state.xp, u.state.streak, u.state.bestStreak, u.state.goal]);
    sanitizeState(u.state, u.state);
    if (JSON.stringify([u.state.xp, u.state.streak, u.state.bestStreak, u.state.goal]) !== before) changed = true;
  }
  if (changed) persist();
}

// ---------- пароли и сессии ----------
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
const passwordError = password => String(password).length < 6 ? 'Пароль должен быть не короче 6 символов'
  : String(password).length > 200 ? 'Пароль должен быть не длиннее 200 символов' : '';
function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const probe = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(probe, Buffer.from(hash, 'hex'));
}
function newSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.sessions[hashToken(token)] = { userId, expires: Date.now() + SESSION_TTL };
  persist();
  return token;
}
function auth(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  const key = token && hashToken(token);
  const s = key && db.sessions[key];
  if (!s || s.expires < Date.now() || !db.users[s.userId]) return null;
  return { token, key, user: db.users[s.userId] };
}
const OWNER = ownerEmail();
const publicUser = u => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt, ...(u.passwordAt ? { passwordAt: u.passwordAt } : {}), ...(isOwner(u, OWNER) ? { owner: true } : {}) });

// ---------- лимиты запросов ----------
// По адресу: вход и регистрация, перевод, озвучка, поиск по кодам приглашений.
// По e-mail: неудачные попытки входа (подбор пароля с разных адресов). Общие: чтобы не исчерпать бесплатные квоты перевода.
const LIMITS = {
  auth: new RateLimit(20, 60_000),           // вход и регистрация с одного адреса в минуту
  register: new RateLimit(30, 3600_000),     // новых аккаунтов с одного адреса в час (класс за одним роутером)
  registerAll: new RateLimit(300, 3600_000), // новых аккаунтов на весь сервер в час
  loginFail: new RateLimit(10, 15 * 60_000), // неудачных входов в один аккаунт за 15 минут
  word: new RateLimit(120, 60_000),          // перевод слова (сайт и расширение)
  sentence: new RateLimit(30, 60_000),       // перевод предложения
  translateAll: new RateLimit(1500, 60_000), // все онлайн-переводы сервера в минуту
  tts: new RateLimit(120, 60_000),
  codes: new RateLimit(30, 60_000),          // проверки кодов: приглашения, классы, добавление в друзья
  thread: new RateLimit(90, 60_000),          // открытие переписки по коду (страница сама обновляет её раз в 6 секунд)
  writes: new RateLimit(240, 60_000)         // прочие изменения от одного ученика
};
const cleanupTimer = setInterval(() => { for (const l of Object.values(LIMITS)) l.prune(); for (const [k, s] of Object.entries(db.sessions)) if (s.expires < Date.now()) { delete db.sessions[k]; persist(); } }, 10 * 60_000).unref();
const TOO_MANY = { error: 'Слишком много запросов — подождите минуту' };

// ---------- помощники HTTP ----------
function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
async function send(res, status, data) {
  if (status >= 200 && status < 300 && !await flush()) {
    return sendJson(res, 503, { error: 'Не удалось сохранить данные. Повторите попытку.' });
  }
  return sendJson(res, status, data);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

// Статика: браузер каждый раз сверяет ETag, поэтому после деплоя сразу видна новая версия CSS и JS
// (без этого браузер мог часами показывать старый дизайн из кэша). Неизменившийся файл — ответ 304 без тела.
// Текст (JS, CSS, HTML, JSON) отдаётся сжатым (brotli или gzip) — в 3–5 раз меньше трафика.
// Файлы, их ETag и сжатые копии держим в памяти: до следующего деплоя они не меняются.
const COMPRESSIBLE = /^(text\/|application\/(json|manifest\+json)|image\/svg)/;
const staticCache = new Map();
function staticEntry(key, data, type) {
  let e = staticCache.get(key);
  if (!e || e.data !== data && !e.data.equals(data)) staticCache.set(key, e = { data, type, etag: fileEtag(data) });
  return e;
}
function encoded(e, enc) {
  if (enc === 'br') return e.br ||= zlib.brotliCompressSync(e.data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: e.data.length } });
  return e.gz ||= zlib.gzipSync(e.data, { level: 9 });
}
function sendEntry(req, res, e) {
  const headers = { 'Content-Type': e.type, 'Cache-Control': 'no-cache', ETag: e.etag };
  const zip = COMPRESSIBLE.test(e.type) && e.data.length > 512;
  if (zip) headers.Vary = 'Accept-Encoding';
  const inm = String(req.headers['if-none-match'] || '');
  if (inm && inm.split(',').some(t => t.trim().replace(/^W\//, '') === e.etag || t.trim() === '*')) { res.writeHead(304, headers); return res.end(); }
  const enc = zip ? pickEncoding(req.headers['accept-encoding']) : null;
  const body = enc ? encoded(e, enc) : e.data;
  if (enc) headers['Content-Encoding'] = enc;
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

async function readStatic(file) {
  const st = await fsp.stat(file);
  if (st.isDirectory()) return readStatic(path.join(file, 'index.html'));
  const c = staticCache.get(file);
  if (c && c.mtime === st.mtimeMs && c.size === st.size) return c;
  const e = staticEntry(file, await fsp.readFile(file), MIME[path.extname(file)] || 'application/octet-stream');
  e.mtime = st.mtimeMs; e.size = st.size;
  return e;
}

async function serveStatic(req, res, pathname) {
  let file = path.normalize(path.join(PUBLIC, decodeURIComponent(pathname)));
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  let e;
  try { e = await readStatic(file); } catch { e = await readStatic(path.join(PUBLIC, 'index.html')); }
  sendEntry(req, res, e);
}

// ---------- статистика для рейтинга ----------
function weekXp(state) {
  const log = state?.xpLog || {};
  const now = new Date();
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    sum += log[d.toISOString().slice(0, 10)] || 0;
  }
  return sum;
}

// ---------- перевод неизвестных слов (MyMemory, запасной — Google Translate; см. translator.js) ----------
// MYMEMORY_EMAIL (необязательно) — e-mail для параметра de= у MyMemory: с ним дневной лимит больше.
const ONLINE_LANGS = new Set(['en', 'tr', 'el', 'de', 'ar']);
const translate = createTranslator({ email: String(process.env.MYMEMORY_EMAIL || '').trim() });

// ---------- онлайн-озвучка (если в браузере нет голоса нужного языка) ----------
// Без этого Chrome на Windows/macOS без греческого (турецкого) голоса читает слово английским голосом.
// Берём mp3 у Google Translate (тот же звук, что на translate.google.com) и кэшируем в памяти.
const TTS_LANGS = new Set(['en', 'tr', 'el', 'de', 'ar', 'kk', 'ru']); // kk — казахский голос для карачаево-балкарского, ru — похвала Кирпи
const ttsCache = new Map();
async function ttsAudio(q, lang) {
  const key = lang + ':' + q;
  if (ttsCache.has(key)) return ttsCache.get(key);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(q)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok || !/audio/.test(r.headers.get('content-type') || '')) throw new Error('tts ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (ttsCache.size > 2000) ttsCache.clear();
  ttsCache.set(key, buf);
  return buf;
}

const social = createSocial({ getDb: () => db, persist, send, readJson, weekXp });
// Модераторы жалоб на сообщения: e-mail через запятую в LINGVA_ADMINS
const ADMINS = String(process.env.LINGVA_ADMINS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const messages = createMessages({ getDb: () => db, persist, send, readJson, codeOf: social.codeOf, byCode: social.byCode, admins: ADMINS,
  friendReqs: social.incomingCount, relOf: social.relOf, pidOf: social.pidOf,
  notify: (user, message) => push.notifyUser(user, message) });
const teacher = createTeacher({ getDb: () => db, persist, send, readJson });
const ext = createExtensionApi({ root: ROOT, send, readJson, translate, persist });
const passwordReset = createPasswordReset({ getDb: () => db, persist, send, readJson, mailer: createMailer(), site: siteUrl(), authLimit: LIMITS.auth, passwordError,
  setPassword: (user, password) => { user.password = hashPassword(password); user.passwordAt = Date.now(); LIMITS.loginFail.reset(user.email); },
  publicUser, notify: user => push.notifyUser(user, { title: 'Пароль изменён', body: 'Это были не вы? Откройте профиль и задайте новый пароль.', url: '/#profile', tag: 'lingva-password' }),
  signIn: user => ({ token: newSession(user.id), user: publicUser(user) }) });
const push = createPush({ getDb: () => db, persist, send, readJson });

// ---------- маршруты API ----------
async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  const ip = clientIp(req);

  if (route === 'GET /api/health') return sendJson(res, saveFailed ? 503 : 200, { ok: !saveFailed, mode: 'server', storage: store.kind, passwordReset: passwordReset.enabled });
  if (storageConflict) return sendJson(res, 503, { error: 'Хранилище недоступно. Повторите попытку позже.' });

  if (route === 'POST /api/register') {
    if (LIMITS.auth.hit(ip)) return send(res, 429, { error: 'Слишком много попыток, подождите минуту' });
    const { email = '', name = '', password = '' } = await readJson(req);
    const em = String(email).trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return send(res, 400, { error: 'Введите корректный e-mail' });
    if (em.length > 254) return send(res, 400, { error: 'Слишком длинный e-mail' });
    if (passwordError(password)) return send(res, 400, { error: passwordError(password) });
    if (Object.values(db.users).some(u => u.email === em)) return send(res, 409, { error: 'Такой e-mail уже зарегистрирован' });
    if (LIMITS.register.hit(ip) || LIMITS.registerAll.hit('all')) return send(res, 429, { error: 'Сейчас слишком много регистраций — попробуйте через час' });
    const id = crypto.randomUUID();
    const user = { id, email: em, name: cleanName(name) || cleanName(em.split('@')[0]), password: hashPassword(String(password)), createdAt: Date.now(), state: null };
    db.users[id] = user; persist();
    return send(res, 201, { token: newSession(id), user: publicUser(user) });
  }

  if (route === 'POST /api/login') {
    if (LIMITS.auth.hit(ip)) return send(res, 429, { error: 'Слишком много попыток, подождите минуту' });
    const { email = '', password = '' } = await readJson(req);
    const em = String(email).trim().toLowerCase().slice(0, 254);
    if (LIMITS.loginFail.over(em)) return send(res, 429, { error: 'Слишком много неудачных попыток входа в этот аккаунт — подождите 15 минут' });
    const user = Object.values(db.users).find(u => u.email === em);
    if (!user || String(password).length > 200 || !checkPassword(String(password), user.password)) {
      LIMITS.loginFail.hit(em);
      return send(res, 401, { error: 'Неверный e-mail или пароль' });
    }
    LIMITS.loginFail.reset(em);
    return send(res, 200, { token: newSession(user.id), user: publicUser(user) });
  }

  if (await passwordReset.handle(route, req, res, ip) !== false) return;

  if (route === 'GET /api/leaderboard') {
    const meUser = auth(req)?.user, me = meUser?.id;
    // pid и состояние дружбы — чтобы прямо из рейтинга отправить запрос в друзья (только с аккаунтом)
    const rel = u => (meUser && u.id !== me ? { pid: social.pidOf(u), rel: social.relOf(meUser, u) } : {});
    // День берём по календарю того, кто смотрит (?day=YYYY-MM-DD), но не дальше суток от UTC
    const utc = Date.now(), asked = url.searchParams.get('day') || '';
    const okDay = /^\d{4}-\d{2}-\d{2}$/.test(asked) && Math.abs(Date.parse(asked + 'T12:00:00Z') - utc) < 2 * 86400000;
    const day = okDay ? asked : new Date(utc).toISOString().slice(0, 10);
    const rows = Object.values(db.users).filter(u => u.id === me || !u.state?.hideFromAll).map(u => ({ me: u.id === me, name: u.name, avatar: avatarView(u.state), xp: u.state?.xp || 0, week: weekXp(u.state), today: u.state?.xpLog?.[day] || 0, streak: u.state?.streak || 0, u }));
    const top = list => list.slice(0, 20).map(({ u, ...r }) => ({ ...r, ...rel(u) }));
    return send(res, 200, { day: top([...rows].sort((a, b) => b.today - a.today)), week: top([...rows].sort((a, b) => b.week - a.week)), total: top([...rows].sort((a, b) => b.xp - a.xp)) });
  }

  if (req.method === 'GET' && url.pathname.startsWith('/api/avatar/')) {
    const p = avatarPhoto(url.pathname.slice('/api/avatar/'.length), db.users);
    if (!p) return send(res, 404, { error: 'Нет такой картинки' });
    res.writeHead(200, { 'Content-Type': p.type, 'Content-Length': p.buf.length, 'Cache-Control': 'public, max-age=31536000, immutable' });
    return res.end(p.buf);
  }

  if (route === 'GET /api/students') {
    const meUser = auth(req)?.user;
    return send(res, 200, studentsList(db.users, meUser?.id, weekXp, Date.now(), meUser ? u => ({ pid: social.pidOf(u), rel: social.relOf(meUser, u) }) : null, viewerDay(url.searchParams)));
  }

  if (route === 'GET /api/translate') {
    const lang = ONLINE_LANGS.has(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'en';
    const q = (url.searchParams.get('q') || '').trim().toLocaleLowerCase(lang).slice(0, 60);
    const ok = { tr: /^[a-zçğıöşüâîû' -]+$/, el: /^[α-ωάέήίόύώϊϋΐΰ' -]+$/, de: /^[a-zäöüß' -]+$/, ar: /^[\u0621-\u064A\u064B-\u0652\u0670\u0671' -]+$/ }[lang] || /^[a-z' -]+$/;
    if (!ok.test(q)) return send(res, 400, { error: 'bad word' });
    if (LIMITS.word.hit(ip) || LIMITS.translateAll.hit('all')) return send(res, 429, TOO_MANY);
    try { return send(res, 200, { word: q, translation: await translate(q, lang) }); }
    catch { return send(res, 200, { word: q, translation: '', unavailable: true }); }
  }

  if (route === 'GET /api/tts') {
    const lang = url.searchParams.get('lang');
    const q = (url.searchParams.get('q') || '').replace(/\s+/g, ' ').trim();
    if (!TTS_LANGS.has(lang) || !q || q.length > 200) return send(res, 400, { error: 'bad request' });
    if (LIMITS.tts.hit(ip)) return send(res, 429, { error: 'Слишком много запросов' });
    try {
      const buf = await ttsAudio(q, lang);
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=604800' });
      return res.end(buf);
    } catch { return send(res, 502, { error: 'tts unavailable' }); }
  }

  if (route === 'GET /api/lookup' && (LIMITS.word.hit(ip) || LIMITS.translateAll.hit('all'))) return send(res, 429, TOO_MANY);
  if (route === 'GET /api/invite' && LIMITS.codes.hit(ip)) return send(res, 429, TOO_MANY);
  if (await ext.handlePublic(route, req, res, url) !== false) return;
  if (social.handlePublic(route, req, res, url) !== false) return;
  if (push.handlePublic(route, req, res) !== false) return;

  if (route === 'GET /api/translate-sentence') {
    const lang = ONLINE_LANGS.has(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'en';
    const q = (url.searchParams.get('q') || '').replace(/\s+/g, ' ').trim().slice(0, 450);
    if (!q) return send(res, 400, { error: 'empty' });
    if (LIMITS.sentence.hit(ip) || LIMITS.translateAll.hit('all')) return send(res, 429, TOO_MANY);
    try { return send(res, 200, { translation: await translate(q, lang, true) }); }
    catch { return send(res, 200, { translation: '', unavailable: true }); }
  }

  const session = auth(req);
  if (!session) return send(res, 401, { error: 'Нужно войти' });

  // перебор кодов (друзья, классы, переписка по коду) и поток изменений от одного ученика
  const uid = 'u:' + session.user.id;
  if (['POST /api/friends', 'POST /api/join', 'GET /api/join'].includes(route) && LIMITS.codes.hit(uid)) return send(res, 429, TOO_MANY);
  if (route === 'GET /api/messages/thread' && LIMITS.thread.hit(uid)) return send(res, 429, TOO_MANY);
  if (req.method !== 'GET' && req.method !== 'HEAD' && LIMITS.writes.hit(uid)) return send(res, 429, TOO_MANY);

  if (route === 'POST /api/logout') { delete db.sessions[session.key]; persist(); return send(res, 200, { ok: true }); }
  if (route === 'GET /api/me') return send(res, 200, { user: publicUser(session.user) });
  // Остальным отвечаем как на несуществующий адрес
  if (route === 'GET /api/contests' && isOwner(session.user, OWNER)) return send(res, 200, contestsReport(db.users, contestBounds(url.searchParams)));
  if (await passwordReset.handleAuthed(route, req, res, session) !== false) return;
  if (isOwner(session.user, OWNER) && await passwordReset.handleOwner(route, req, res, session.user) !== false) return;
  if (route === 'GET /api/state') return send(res, 200, { state: session.user.state });
  if (route === 'PUT /api/state') {
    const { state } = await readJson(req);
    if (!state || typeof state !== 'object' || Array.isArray(state)) return send(res, 400, { error: 'state required' });
    const sentPhrases = { phraseBuilds: state.phraseBuilds, phraseSeen: state.phraseSeen };
    const sentWords = { lang: state.lang, words: state.words, byLang: state.byLang };
    fixArState(state); // страница, открытая до правки, ещё присылает старое написание
    sanitizeStateAvatar(state);
    const fixes = sanitizeState(state, session.user.state);
    if (fixes.length) console.warn(`Прогресс поправлен (${session.user.id}): ${fixes.join(', ')}`);
    trackProgress(session.user, session.user.state, state); // новый уровень или серия дней — событие для ленты друзей
    session.user.state = state; persist();
    const wordPractice = wordPracticeChanges(sentWords, state);
    return send(res, 200, { ok: true, ...phraseProgressChanges(sentPhrases, state), ...(Object.keys(wordPractice).length ? { wordPractice } : {}) });
  }
  if (await social.handle(route, req, res, session) !== false) return;
  if (await messages.handle(route, req, res, session, url) !== false) return;
  if (await teacher.handle(route, req, res, session, url) !== false) return;
  if (await ext.handleAuthed(route, req, res, session) !== false) return;
  if (await push.handle(route, req, res, session) !== false) return;
  return send(res, 404, { error: 'Not found' });
}

// Список файлов для офлайн-режима считаем один раз за запуск (файлы меняются только с деплоем)
let precache = null;

const server = http.createServer(async (req, res) => {
  securityHeaders(res, { https: String(req.headers['x-forwarded-proto'] || '').startsWith('https') });
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
    // Будильник (cron-job.org и т. п.): пара байт текста, GET или HEAD — чтобы ответ никогда не был «слишком большим».
    if (url.pathname === '/api/ping' || url.pathname === '/ping') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': 2, 'Cache-Control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : 'ok');
    }
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname === '/precache.json') {
      const list = await (precache ||= buildPrecache(PUBLIC).catch(e => { precache = null; throw e; }));
      return sendEntry(req, res, staticEntry('/precache.json', Buffer.from(JSON.stringify(list)), 'application/json; charset=utf-8'));
    }
    if (url.pathname === '/lingva-extension.zip') return await ext.handlePublic('GET /lingva-extension.zip', req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return await serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) sendJson(res, 500, { error: 'Ошибка сервера' });
  }
});

server.listen(PORT, () => console.log(`Лингва запущена: http://localhost:${server.address().port}`));

// Напоминания: раз в минуту проверяем, кому пора (и сразу после запуска — сервер мог проспать время)
let activePush;
function runPush() {
  if (storageConflict) return;
  activePush ||= push.tick().finally(() => { activePush = null; });
}
const pushTimer = setInterval(runPush, 60_000);
runPush();

// При остановке (деплой, засыпание на хостинге) дописываем несохранённые изменения.
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => {
  if (stopping) return;
  stopping = true;
  clearInterval(pushTimer);
  clearInterval(cleanupTimer);
  push.stop();
  const closed = new Promise(resolve => server.close(resolve));
  server.closeIdleConnections?.();
  await Promise.all([closed, activePush]);
  if (!await flush()) await flush();
  clearTimeout(saveTimer);
  await store.close().catch(() => {});
  process.exit(saveFailed ? 1 : 0);
});
