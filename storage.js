// Хранилище базы Лингвы. save() принимает уже сериализованный JSON.
// Если задана переменная DATABASE_URL — данные лежат в PostgreSQL (например, бесплатный Neon или Supabase):
// вся база хранится одной JSON-записью в таблице lingva_store. Это переживает перезапуски и деплои
// на хостингах с временным диском (Render free). Нужен пакет `pg` (ставится через npm install).
// Иначе — файл db.json в папке LINGVA_DATA (по умолчанию ./data), запись атомарная через временный файл.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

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
    async save(json) {
      const tmp = file + '.tmp';
      await fsp.writeFile(tmp, json);
      await fsp.rename(tmp, file);
    },
    async close() {},
  };
}

export async function pgStore(url, { pool: injectedPool } = {}) {
  let pg;
  try { if (!injectedPool) pg = (await import('pg')).default; }
  catch { throw new Error('Задан DATABASE_URL, но пакет "pg" не установлен. Выполните npm install.'); }
  const pool = injectedPool || new pg.Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 });
  pool.on('error', e => console.error('PostgreSQL:', e.message));
  await pool.query(`CREATE TABLE IF NOT EXISTS lingva_store (
    id text PRIMARY KEY,
    data jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS lingva_records (
    collection text NOT NULL,
    record_key text NOT NULL,
    data jsonb NOT NULL,
    PRIMARY KEY (collection, record_key)
  )`);
  let previous = new Map();
  function records(db) {
    const rows = new Map();
    for (const [collection, value] of Object.entries(db)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        rows.set(JSON.stringify([collection, '']), JSON.stringify({ type: 'object' }));
        for (const [key, item] of Object.entries(value))
          rows.set(JSON.stringify([collection, ':' + key]), JSON.stringify(item));
      } else {
        rows.set(JSON.stringify([collection, '']), JSON.stringify({ type: 'value', value }));
      }
    }
    return rows;
  }
  return {
    kind: 'postgres',
    async load() {
      const r = await pool.query(`SELECT data FROM lingva_store WHERE id = 'main'`);
      const db = normalize(r.rows[0]?.data);
      // The legacy snapshot remains authoritative during the compatibility phase.
      const existing = await pool.query('SELECT collection, record_key, data FROM lingva_records');
      previous = new Map(existing.rows.map(row => [
        JSON.stringify([row.collection, row.record_key]), JSON.stringify(row.data)
      ]));
      await this.save(JSON.stringify(db));
      return db;
    },
    async save(json) {
      const next = records(JSON.parse(json));
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const [id, value] of next) {
          if (previous.get(id) === value) continue;
          const [collection, key] = JSON.parse(id);
          await client.query(`INSERT INTO lingva_records (collection, record_key, data)
            VALUES ($1, $2, $3) ON CONFLICT (collection, record_key)
            DO UPDATE SET data = EXCLUDED.data WHERE lingva_records.data IS DISTINCT FROM EXCLUDED.data`,
            [collection, key, value]);
        }
        for (const id of previous.keys()) {
          if (!next.has(id)) await client.query(
            'DELETE FROM lingva_records WHERE collection = $1 AND record_key = $2', JSON.parse(id));
        }
        // Keep the original snapshot current so rollback to the old server is safe.
        await client.query(`INSERT INTO lingva_store (id, data, updated_at) VALUES ('main', $1, now())
          ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
          WHERE lingva_store.data IS DISTINCT FROM EXCLUDED.data`, [json]);
        await client.query('COMMIT');
        previous = next;
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
    async close() { await pool.end(); },
  };
}

export function openStore({ databaseUrl, dataDir }) {
  if (process.env.RENDER === 'true' && !databaseUrl?.trim()) {
    throw new Error('DATABASE_URL is required on Render to prevent data loss on ephemeral storage.');
  }
  return databaseUrl ? pgStore(databaseUrl) : fileStore(dataDir);
}
