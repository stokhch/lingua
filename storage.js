// Локальная разработка использует атомарно обновляемый файл db.json.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { pgStore } from './postgres-storage.js';

const EMPTY = () => ({ users: {}, sessions: {} });

function normalize(db) {
  if (!db || typeof db !== 'object') return EMPTY();
  return { ...db, users: db.users || {}, sessions: db.sessions || {} };
}

export async function fileStore(dataDir) {
  const file = path.join(dataDir, 'db.json');
  fs.mkdirSync(dataDir, { recursive: true });
  return {
    kind: 'file',
    async load() {
      try { return normalize(JSON.parse(await fsp.readFile(file, 'utf8'))); }
      catch (e) { if (e.code === 'ENOENT') return EMPTY(); throw e; }
    },
    async save(db) {
      const tmp = file + '.tmp';
      await fsp.writeFile(tmp, JSON.stringify(db));
      await fsp.rename(tmp, file);
    },
    async close() {},
  };
}

export function openStore({ databaseUrl, dataDir }) {
  const url = databaseUrl?.trim();
  if (process.env.RENDER === 'true' && !url) {
    throw new Error('DATABASE_URL is required on Render to prevent data loss on ephemeral storage.');
  }
  return url ? pgStore(url) : fileStore(dataDir);
}
