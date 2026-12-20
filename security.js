// Защита сервера Лингвы от злоупотреблений (серверная часть, без зависимостей).
//  • clientIp — настоящий адрес посетителя за прокси хостинга (Render ставит его в X-Forwarded-For);
//  • RateLimit — лимиты запросов в окне времени с ограниченной памятью;
//  • securityHeaders — заголовки безопасности для всех ответов (CSP, запрет встраивания в чужие сайты и т. п.);
//  • sanitizeState — проверка прогресса перед сохранением: числа остаются числами (иначе чужая «цифра» в рейтинге
//    могла бы оказаться HTML-кодом), опыт растёт только вместе с дневником опыта и не больше дневного предела;
//  • hashToken — сессии хранятся в базе как хеш: утечка копии базы не даёт войти в чужой аккаунт;
//  • safePushEndpoint — уведомления уходят только на внешние https-адреса, не во внутреннюю сеть сервера.
import crypto from 'node:crypto';
import net from 'node:net';
import { restoreCompletedWords } from './public/js/word-practice.js';
import { normalizeDailyGoal } from './public/js/daily-goal.js';
import { mergePhraseBuilds, mergePhraseSeen } from './public/js/phrase-builds.js';

// ---------- адрес посетителя ----------
// На Render (и за любым обратным прокси при TRUST_PROXY=1) сокет видит адрес прокси, а не посетителя:
// без этого все посетители делили бы один лимит на вход. Подделанный заголовок даёт обойти лимит по адресу,
// поэтому вход дополнительно ограничен по e-mail, а перевод — общим лимитом сервера.
export function clientIp(req, env = process.env) {
  if (env.RENDER || env.TRUST_PROXY === '1') {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (xff && net.isIP(xff)) return xff;
  }
  return req.socket?.remoteAddress || 'unknown';
}

// ---------- лимиты ----------
export class RateLimit {
  constructor(max, windowMs, maxKeys = 20000) { this.max = max; this.windowMs = windowMs; this.maxKeys = maxKeys; this.hits = new Map(); }
  /** Засчитать попытку; true — лимит превышен. */
  hit(key, now = Date.now()) {
    const list = (this.hits.get(key) || []).filter(t => now - t < this.windowMs);
    list.push(now);
    if (!this.hits.has(key) && this.hits.size >= this.maxKeys) this.prune(now);
    this.hits.set(key, list);
    return list.length > this.max;
  }
  /** Превышен ли лимит, без новой попытки. */
  over(key, now = Date.now()) { return (this.hits.get(key) || []).filter(t => now - t < this.windowMs).length >= this.max; }
  reset(key) { this.hits.delete(key); }
  prune(now = Date.now()) {
    for (const [k, list] of this.hits) if (!list.some(t => now - t < this.windowMs)) this.hits.delete(k);
    if (this.hits.size >= this.maxKeys) this.hits.clear();
  }
}

// ---------- заголовки ----------
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
  'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

export function securityHeaders(res, { https = false } = {}) {
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (https) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
}

// ---------- сессии ----------
export const hashToken = token => 'h:' + crypto.createHash('sha256').update(String(token)).digest('base64url');

/** Старые сессии (ключ — сам токен) переводим на хеш, просроченные удаляем. Возвращает, менялось ли что-то. */
export function migrateSessions(sessions, now = Date.now()) {
  let changed = false;
  for (const [k, s] of Object.entries(sessions)) {
    if (!s || !(s.expires > now)) { delete sessions[k]; changed = true; continue; }
    if (!k.startsWith('h:')) { sessions[hashToken(k)] = s; delete sessions[k]; changed = true; }
  }
  return changed;
}

// ---------- текст от пользователя ----------
// Имя: без управляющих символов и «переворачивающих» текст (ими подделывают чужие имена), не длиннее max
export function cleanName(s, max = 40) {
  return String(s ?? '').replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

// ---------- прогресс ----------
export const DAY_XP_CAP = 3000;     // больше опыта за день честно не набрать (тренировка даёт 5–10 XP)
const DAY_COUNT_CAP = 20000;        // ответов, тренировок, повторений за день
const XP_CAP = 50_000_000;
const STREAK_CAP = 20000;
const DAY = 86_400_000;
const EDITABLE_DAYS = 7;            // за сколько последних дней можно дописать опыт (часовые пояса и занятия без сети)
const isDay = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && !Number.isNaN(Date.parse(k + 'T00:00:00Z'));
const int = (v, max, min = 0) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min; };
const plain = v => v && typeof v === 'object' && !Array.isArray(v);
const dayKeyUtc = t => new Date(t).toISOString().slice(0, 10);

function cleanCounts(o, cap) {
  const out = {};
  if (plain(o)) for (const [k, v] of Object.entries(o)) if (/^[a-z]{2,3}$/.test(k)) out[k] = int(v, cap);
  return out;
}

/**
 * Привести прогресс к безопасному виду. prev — сохранённый на сервере прогресс (null при первом сохранении).
 * Меняет next на месте и возвращает список поправок (пусто — всё честно).
 */
export function sanitizeState(next, prev = null, now = Date.now()) {
  const fixes = [];
  if (!plain(next)) return fixes;
  prev = plain(prev) ? prev : null;
  const latest = dayKeyUtc(now + DAY + 14 * 3600_000); // самый «восточный» часовой пояс (+14)
  const editable = dayKeyUtc(now - EDITABLE_DAYS * DAY);

  // Merge monotonic achievements, matching language buckets rather than active UI language.
  if (prev && prev !== next) {
    const obj = v => plain(v) ? v : {};
    const max = (a,b) => Math.max(Number(a)||0, Number(b)||0);
    const union = (a,b) => ({...obj(a), ...obj(b)});
    const maxima = (a,b) => Object.fromEntries(Object.keys(union(a,b)).map(k => [k,max(a?.[k],b?.[k])]));
    const mergeRecords = (a,b,fn) => Object.fromEntries(Object.keys(union(a,b)).map(k => [k, a?.[k] && b?.[k] ? fn(a[k],b[k]) : b?.[k] ?? a?.[k]]));
    const mergeLessons = (a,b) => mergeRecords(a,b,(x,y)=>({...x,...y,best:max(x.best,y.best),passed:!!(x.passed||y.passed)}));
    const mergeWords = (a, b) => {
      const words = mergeRecords(a, b, (x, y) => {
        const word = {
          ...x, ...y, trained: union(x.trained, y.trained), known: !!(x.known || y.known),
          srs: y.srs || x.srs, learnedAt: y.learnedAt || x.learnedAt
        };
        const previous = x.masteryCheck, incoming = y.masteryCheck;
        if (word.srs || word.learnedAt) delete word.masteryCheck;
        else if (previous && (!incoming || previous.at > incoming.at || (previous.at === incoming.at && previous.retry))) {
          word.masteryCheck = previous;
        }
        return word;
      });
      // Три режима могут завершиться только при объединении ответов с разных устройств.
      restoreCompletedWords(words, now);
      return words;
    };
    const langA=prev.lang||'en', langB=next.lang||'en';
    const bucketsA={...obj(prev.byLang),[langA]:prev}, bucketsB={...obj(next.byLang),[langB]:next};
    next.byLang={...obj(next.byLang)};
    for(const lang of Object.keys(union(bucketsA,bucketsB))){
      const a=obj(bucketsA[lang]), b=obj(bucketsB[lang]);
      const dest=lang===langB?next:{...b};
      dest.words=mergeWords(a.words,b.words);
      dest.grammar=mergeLessons(a.grammar,b.grammar);
      for(const k of ['readTexts','openedTexts']) dest[k]=union(a[k],b[k]);
      if(lang!==langB) next.byLang[lang]=dest;
    }
    delete next.byLang[langB];
    for(const k of ['chests','trailDone','trailSeen','badges','gifts','knownAsked']) if(k in prev||k in next) next[k]=union(next[k],prev[k]);
    next.xpLog=maxima(prev.xpLog,next.xpLog);
    next.xp=max(prev.xp,next.xp);
    next.bestStreak=max(prev.bestStreak,next.bestStreak);
    next.stats={...obj(prev.stats),...obj(next.stats),...maxima(Object.fromEntries(Object.entries(obj(prev.stats)).filter(([k,v])=>typeof v==='number')),Object.fromEntries(Object.entries(obj(next.stats)).filter(([k,v])=>typeof v==='number'))),byType:maxima(prev.stats?.byType,next.stats?.byType)};
  }

  if (prev?.phraseBuilds || 'phraseBuilds' in next) next.phraseBuilds = mergePhraseBuilds(prev?.phraseBuilds, next.phraseBuilds);
  if (prev?.phraseSeen || 'phraseSeen' in next) next.phraseSeen = mergePhraseSeen(prev?.phraseSeen, next.phraseSeen);

  // дневник опыта
  const log = {};
  const prevLog = plain(prev?.xpLog) ? prev.xpLog : {};
  if (plain(next.xpLog)) for (const [k, v] of Object.entries(next.xpLog)) {
    if (!isDay(k) || k > latest) continue;
    let x = int(v, DAY_XP_CAP);
    if (x !== Number(v)) fixes.push('xpLog');
    // давно прошедшие дни задним числом не дописываются
    if (prev && k < editable) { const was = int(prevLog[k], DAY_XP_CAP); if (x > was) { x = was; fixes.push('xpLog-past'); } }
    if (x > 0) log[k] = x;
  }
  next.xpLog = log;

  // общий опыт растёт только вместе с дневником
  let gained = 0;
  for (const [k, x] of Object.entries(log)) gained += Math.max(0, x - int(prevLog[k], DAY_XP_CAP));
  const logSum = Object.values(log).reduce((a, b) => a + b, 0);
  const prevXp = int(prev?.xp, XP_CAP);
  const maxXp = prev ? Math.max(logSum, prevXp + gained) : logSum + 100;
  let xp = int(next.xp, XP_CAP);
  if (xp > maxXp) { xp = maxXp; fixes.push('xp'); }
  next.xp = xp;

  // серия дней растёт не больше чем на день за раз (запас на часовые пояса)
  let streak = int(next.streak, STREAK_CAP);
  if (prev && streak > int(prev.streak, STREAK_CAP) + 2) { streak = int(prev.streak, STREAK_CAP) + 2; fixes.push('streak'); }
  next.streak = streak;
  let best = int(next.bestStreak, STREAK_CAP);
  if (prev && best > Math.max(int(prev.bestStreak, STREAK_CAP), streak)) { best = Math.max(int(prev.bestStreak, STREAK_CAP), streak); fixes.push('bestStreak'); }
  next.bestStreak = Math.max(best, streak);
  if (next.lastActive != null && !(isDay(next.lastActive) && next.lastActive <= latest)) { next.lastActive = null; fixes.push('lastActive'); }

  // дневник занятий (рейтинги соревнований класса)
  if ('days' in next) {
    const days = {};
    if (plain(next.days)) for (const [k, d] of Object.entries(next.days)) {
      if (!isDay(k) || k > latest || !plain(d)) continue;
      const x = cleanCounts(d.x, DAY_XP_CAP);
      days[k] = { ...d, x, t: int(d.t, DAY_COUNT_CAP), a: int(d.a, DAY_COUNT_CAP), c: Math.min(int(d.c, DAY_COUNT_CAP), int(d.a, DAY_COUNT_CAP)), r: int(d.r, DAY_COUNT_CAP) };
    }
    next.days = days;
  }

  // Купленные и полученные подарки не исчезают при загрузке старого снимка.
  const oldGifts = plain(prev?.gifts) ? prev.gifts : {};
  const newGifts = plain(next.gifts) ? next.gifts : {};
  if (Object.keys(oldGifts).length || 'gifts' in next) {
    next.gifts = { ...newGifts, ...oldGifts };
  }

  // мелкие числа и строки, которые видят другие ученики
  if ('coins' in next) next.coins = int(next.coins, 10_000_000);
  next.goal = normalizeDailyGoal(next.goal ?? prev?.goal);
  if (plain(next.stats)) for (const k of ['answers', 'correct', 'trainings', 'perfect']) if (k in next.stats) next.stats[k] = int(next.stats[k], 100_000_000);
  if (next.lang != null && !/^[a-z]{2,3}$/.test(String(next.lang))) next.lang = 'en';
  if ('badges' in next) {
    const b = {};
    if (plain(next.badges)) for (const [k, t] of Object.entries(next.badges)) if (/^[\w-]{1,40}$/.test(k) && Number.isFinite(Number(t)) && Number(t) > 0) b[k] = Math.min(Number(t), now + DAY);
    next.badges = b;
  }
  if (plain(next.placement)) for (const [k, p] of Object.entries(next.placement)) {
    if (!/^[a-z]{2,3}$/.test(k) || !plain(p)) { delete next.placement[k]; continue; }
    if (p.level != null && !/^(A0|A1|A2|B1|B2|C1|C2)$/.test(String(p.level))) p.level = null;
  }
  if (typeof next.name === 'string') next.name = cleanName(next.name);
  return [...new Set(fixes)];
}

// ---------- push ----------
// Адрес подписки на уведомления: только https на обычном домене (не IP и не внутренние имена)
export function safePushEndpoint(endpoint) {
  let u;
  try { u = new URL(String(endpoint)); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!host.includes('.') || net.isIP(host.replace(/^\[|\]$/g, ''))) return false;
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain|onrender\.com)$/.test(host)) return false;
  return true;
}
