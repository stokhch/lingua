// Service worker Лингвы: установка на экран телефона и офлайн-режим.
//  • При установке и после каждого деплоя заранее скачивает файлы из списка /precache.json:
//    оболочку, словари, наборы слов, тексты и уроки всех языков, — чтобы учиться можно было без интернета.
//  • При открытии сайта сверяет список файлов с сервером: если версия та же, страница и модули берутся
//    из кэша (это экономит трафик: раньше каждый запуск стоил ~200 запросов). После деплоя сначала
//    докачиваются изменившиеся файлы — так новая версия видна сразу и старые модули не смешиваются с новыми.
//  • Без сети или при долгой сверке — «сначала сеть», а кэш выручает, когда сети нет
//    (или она так плоха, что ответа нет дольше нескольких секунд).
//  • API (/api/…) не кэшируется: рейтинг, сообщения и синхронизация прогресса работают только онлайн,
//    а прогресс, сделанный без сети, копится на устройстве и отправляется позже (см. js/store.js).
//  • Шрифты Google кэшируются при первом показе, чтобы без сети буквы выглядели так же.
const CACHE = 'lingva-v2';
const FONTS = 'lingva-fonts';
const VERSION_KEY = '/__lingva-precache-version';
const SLOW_MS = 4000;

let syncing = null;
// Файлы текущей версии, которые уже лежат в кэше целиком (известно после проверки при открытии сайта)
let fresh = null;
// Докачать всё по списку. Качаются только файлы, которых нет в кэше или чей ETag (отпечаток содержимого)
// после деплоя изменился, — остальное не трогаем. Ответ: true, если в кэше теперь вся текущая версия.
function precache(force = false) {
  return syncing ||= (async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch('precache.json', { cache: 'no-cache' });
    if (!res.ok) return false;
    const list = await res.json();
    const have = await cache.match(VERSION_KEY);
    const files = new Set(list.files.map(f => new URL(f, self.registration.scope).href));
    if (!force && have && (await have.text()) === list.version) return files;
    const etags = list.etags || {};
    // По 6 файлов за раз, чтобы не забить слабый канал; ошибка одного файла не мешает остальным
    const queue = [...list.files];
    let failed = false;
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let f; (f = queue.shift()) !== undefined;) {
        try {
          const old = await cache.match(f);
          if (old && etags[f] && old.headers.get('ETag') === etags[f]) continue;
          const r = await fetch(f, { cache: 'no-cache' });
          if (r.ok) await cache.put(f, r); else failed = true;
        } catch { failed = true; }
      }
    }));
    // Если что-то не скачалось — версию не запоминаем, при следующем запуске докачаем недостающее
    if (failed) return false;
    await cache.put(VERSION_KEY, new Response(list.version));
    return files;
  })().catch(() => false).finally(() => { syncing = null; });
}

self.addEventListener('install', e => {
  e.waitUntil(precache(true));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Старые версии страницы сами просили проверить обновление; теперь это делается при открытии сайта
self.addEventListener('message', e => { if (e.data === 'precache') e.waitUntil(precache()); });

function fromNetwork(req, cacheKey) {
  return fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(cacheKey, copy)); }
    return res;
  });
}

async function networkFirst(req) {
  const url = new URL(req.url);
  // Адрес страницы (с любым ?параметром) — это index.html
  const key = req.mode === 'navigate' ? 'index.html' : url.pathname === '/' ? './' : req;
  const cached = () => caches.match(key, { ignoreSearch: req.mode === 'navigate' });
  const net = fromNetwork(req, key);
  // Ждём сеть, но если она «висит» дольше SLOW_MS, а копия есть — отдаём копию
  const slow = new Promise(r => setTimeout(r, SLOW_MS)).then(cached);
  try {
    const res = await Promise.race([net, slow.then(c => c || net)]);
    return res;
  } catch {
    return (await cached()) || (req.mode === 'navigate' ? (await caches.match('./')) : undefined) || Response.error();
  }
}

async function fonts(req) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}

// Открытие сайта: сначала одна короткая сверка списка файлов (обычно ответ 304 без тела).
// Версия та же (или изменившиеся файлы успели докачаться) — страница и все её модули берутся из кэша,
// без ~200 запросов к серверу при каждом запуске. Нет сети или сверка затянулась — как раньше, «сначала сеть».
async function openSite(e) {
  const req = e.request, sync = precache();
  e.waitUntil(sync); // если сверка затянулась, докачка продолжится в фоне — пригодится при следующем запуске
  fresh = await Promise.race([sync, new Promise(r => setTimeout(r, SLOW_MS, false))]) || null;
  if (fresh) {
    const page = await caches.match('index.html');
    if (page) return page;
  }
  return networkFirst(req);
}

async function staticFile(req) {
  if (fresh?.has(req.url)) {
    const hit = await caches.match(req);
    if (hit) return hit;
  }
  return networkFirst(req);
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(fonts(req));
  // API, озвучку, архив расширения и чужие сайты не трогаем
  if (url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname === '/precache.json' || url.pathname.endsWith('.zip')) return;
  e.respondWith(req.mode === 'navigate' ? openSite(e) : staticFile(req));
});

// ---------- напоминания от Кирпи (Web Push, см. push.js на сервере) ----------
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data?.json() || {}; } catch { m = { body: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Лингва', {
    body: m.body || 'Кирпи ждёт вас на тренировке',
    icon: 'icons/kirpi-192.png', badge: 'icons/kirpi-192.png', lang: 'ru',
    tag: m.tag || 'lingva-reminder', renotify: true, data: { url: m.url || '/#home' }
  }));
});

// Касание уведомления открывает Лингву (или переключает на уже открытую вкладку)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/#home', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).origin === self.location.origin);
    if (open) return open.focus().catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
