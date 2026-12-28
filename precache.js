// Список файлов сайта для офлайн-режима: service worker (public/sw.js) скачивает их все заранее,
// чтобы словари, наборы слов, тексты и уроки открывались без интернета.
// version — отпечаток содержимого: меняется после каждого деплоя.
// etags — ETag каждого файла (тот же, что сервер отдаёт в заголовке): после деплоя телефон докачивает
// только изменившиеся файлы, а не весь сайт заново — иначе каждый деплой стоил бы ~7 МБ на устройство.
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

// Служебное, что не нужно для работы без сети
const SKIP = new Set(['sw.js']);
// Загружается только при открытии: фотографии достопримечательностей, вопросы к текстам, примеры к словам, факты для начинающих, страница владельца сайта, сброс пароля
const ON_DEMAND = ['img/landmarks/', 'js/data/questions/', 'js/data/examples/', 'js/data/facts/', 'js/views/contests.js', 'js/views/password.js', 'js/views/passwords.js'];

async function walk(dir, base = dir) {
  const out = [];
  for (const e of await fsp.readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

/** ETag файла: отпечаток содержимого. Одинаков у сервера и в списке precache.json. */
export const fileEtag = data => '"' + crypto.createHash('sha1').update(data).digest('base64url') + '"';

/** Какое сжатие принимает браузер (заголовок Accept-Encoding): 'br', 'gzip' или null. */
export function pickEncoding(accept = '') {
  const ok = new Set();
  for (const part of String(accept).toLowerCase().split(',')) {
    const [name, ...params] = part.split(';').map(x => x.trim());
    const q = params.find(p => p.startsWith('q='));
    if (!q || Number(q.slice(2)) > 0) ok.add(name);
  }
  return ok.has('br') ? 'br' : ok.has('gzip') ? 'gzip' : null;
}

export async function buildPrecache(publicDir) {
  const files = (await walk(publicDir)).filter(f => !SKIP.has(f) && !ON_DEMAND.some(d => f.startsWith(d))).sort();
  const hash = crypto.createHash('sha1'), etags = {};
  for (const f of files) {
    const data = await fsp.readFile(path.join(publicDir, f));
    hash.update(f).update('\0').update(data);
    etags[f] = fileEtag(data);
  }
  etags['./'] = etags['index.html'];
  return { version: hash.digest('base64url').slice(0, 16), files: ['./', ...files], etags };
}
