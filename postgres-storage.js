import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { decode, encode, readRows, writeRows } from './postgres-model.js';

const LEGACY_TABLE = `CREATE TABLE IF NOT EXISTS public.lingva_store (
  id text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
)`;
const VERSION = 'SELECT format, revision FROM public.lingva_storage_version WHERE singleton';
const CHANGE_VERSION = `INSERT INTO public.lingva_storage_version (format, revision) VALUES ($1, $2)
  ON CONFLICT (singleton) DO UPDATE SET format = EXCLUDED.format, revision = EXCLUDED.revision`;
const SNAPSHOT = "SELECT data, xmin::text AS revision FROM public.lingva_store WHERE id = 'main'";
const LEGACY_WRITE = `INSERT INTO public.lingva_store (id, data) VALUES ('main', $1::jsonb)
  ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = clock_timestamp()`;

export class StorageConflict extends Error {
  constructor() {
    super('Версия хранилища изменилась. Перезапустите сервер с актуальной базой.');
  }
}

async function makePool(url) {
  let pg;
  try { pg = (await import('pg')).default; }
  catch { throw new Error('Для PostgreSQL установите зависимости через npm ci.'); }
  return new pg.Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 });
}

async function transaction(pool, fn) {
  const client = await pool.connect();
  let broken;
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try { await client.query('ROLLBACK'); }
    catch (rollbackError) { broken = rollbackError; }
    throw error;
  } finally {
    client.release(broken);
  }
}

async function relation(client, name) {
  const { rows } = await client.query('SELECT to_regclass($1) IS NOT NULL AS present', [`public.${name}`]);
  return rows[0].present;
}

async function storageVersion(client, lock = '') {
  if (!await relation(client, 'lingva_storage_version')) return null;
  const { rows } = await client.query(VERSION + lock);
  if (!rows[0]) throw new Error('Отсутствует версия схемы Lingua.');
  if (rows[0].format !== 0 && rows[0].format !== 1) throw new Error('Неизвестная версия схемы Lingua.');
  return rows[0];
}

function legacyData(row) {
  const data = row?.data ?? {};
  if (typeof data !== 'object' || Array.isArray(data)) throw new Error('Некорректный снимок Lingua.');
  return { users: {}, sessions: {}, ...data };
}

export async function pgStore(url, { pool: injectedPool } = {}) {
  const pool = injectedPool || await makePool(url);
  pool.on('error', error => console.error('Ошибка фонового подключения PostgreSQL:', error.code || error.name));
  let format, revision, previous, pending, pendingLegacy;
  let queue = Promise.resolve();

  async function saveNormalized(next) {
    await transaction(pool, async client => {
      const current = (await client.query(VERSION + ' FOR UPDATE')).rows[0];
      if (current?.format !== 1) throw new StorageConflict();
      // The server might lose its connection just after COMMIT. The token
      // identifies that commit so a later save can safely continue from it.
      if (pending && current.revision === pending.revision) {
        ({ revision, rows: previous } = pending);
      }
      pending = null;
      if (current.revision !== revision) throw new StorageConflict();
      if (!Object.keys(next).some(name =>
        next[name].size !== previous[name].size ||
        [...next[name]].some(([key, { json }]) => previous[name].get(key)?.json !== json)
      )) return;
      const token = randomUUID();
      await writeRows(client, previous, next);
      await client.query('UPDATE public.lingva_storage_version SET revision = $1 WHERE singleton', [token]);
      pending = { revision: token, rows: next };
    });
    if (pending) {
      ({ revision, rows: previous } = pending);
      pending = null;
    }
  }

  async function saveLegacy(json) {
    if (pendingLegacy !== undefined) {
      const { rows } = await pool.query(SNAPSHOT + ' AND data = $1::jsonb', [pendingLegacy]);
      if (rows.length) revision = rows[0].revision;
      pendingLegacy = undefined;
    }
    try {
      const sql = revision === undefined
        ? `INSERT INTO public.lingva_store (id, data) VALUES ('main', $1::jsonb)
           ON CONFLICT (id) DO NOTHING RETURNING xmin::text AS revision`
        : `UPDATE public.lingva_store SET data = $1::jsonb, updated_at = clock_timestamp()
           WHERE id = 'main' AND xmin::text = $2 RETURNING xmin::text AS revision`;
      const { rows } = await pool.query(sql, revision === undefined ? [json] : [json, revision]);
      if (!rows.length) throw new StorageConflict();
      revision = rows[0].revision;
    } catch (error) {
      if (error.code === '55000') throw new StorageConflict();
      if (!(error instanceof StorageConflict)) pendingLegacy = json;
      throw error;
    }
  }

  return {
    kind: 'postgres',
    async load({ claimWriter = false } = {}) {
      const loaded = await transaction(pool, async client => {
        const version = await storageVersion(client);
        const lock = claimWriter ? ' FOR UPDATE' : ' FOR SHARE';
        const locked = version?.format === 1 && (await client.query(VERSION + lock)).rows[0];
        if (locked?.format === 1) {
          const rows = await readRows(client);
          const db = decode(rows);
          if (claimWriter) {
            // Render can start the replacement before stopping the old process.
            // Its last committed write is included, then its revision is fenced.
            locked.revision = randomUUID();
            await client.query('UPDATE public.lingva_storage_version SET revision = $1 WHERE singleton', [locked.revision]);
          }
          return { format: 1, revision: locked.revision, rows, db };
        }
        return null;
      });
      pending = null;
      pendingLegacy = undefined;
      if (loaded) {
        ({ format, revision, rows: previous } = loaded);
        return loaded.db;
      }
      if (!await relation(pool, 'lingva_store')) await pool.query(LEGACY_TABLE);
      const row = (await pool.query(SNAPSHOT)).rows[0];
      format = 0;
      revision = row?.revision;
      return legacyData(row);
    },
    save(db) {
      // Capture the request before waiting for a previous save. This also keeps
      // mutations during a PostgreSQL cold start out of the wrong transaction.
      const snapshot = format === 1 ? encode(db, previous) : JSON.stringify(db);
      const saving = queue.then(() => {
        if (format === undefined) throw new Error('Вызовите load() перед сохранением.');
        return format === 1 ? saveNormalized(snapshot) : saveLegacy(snapshot);
      });
      queue = saving.catch(() => {});
      return saving;
    },
    async close() {
      await queue;
      await pool.end();
    },
  };
}

export async function manageStorage(url, action, { pool: injectedPool } = {}) {
  if (!['migrate', 'rollback', 'status'].includes(action)) throw new Error('Используйте migrate, rollback или status.');
  if (!injectedPool && new URL(url).hostname.includes('-pooler.')) {
    throw new Error('Для управления схемой задайте прямое подключение DATABASE_URL_UNPOOLED.');
  }
  const pool = injectedPool || await makePool(url);
  try {
    if (action === 'status') {
      const version = await storageVersion(pool);
      return { format: version?.format === 1 ? 'normalized' : 'legacy' };
    }
    return await transaction(pool, async client => {
      await client.query("SET LOCAL lock_timeout = '15s'");
      await client.query('SELECT pg_advisory_xact_lock(821257, 264)');
      if (!await relation(client, 'lingva_store')) await client.query(LEGACY_TABLE);
      // Block legacy writers before looking at the source. Normalized writers
      // serialize with the version row, including during rollback.
      await client.query('LOCK TABLE public.lingva_store IN ACCESS EXCLUSIVE MODE');
      const version = await storageVersion(client, ' FOR UPDATE');
      if (action === 'migrate') {
        if (version?.format === 1) return { format: 'normalized', changed: false };
        if (!version) {
          await client.query(await readFile(new URL('./migrations/001-normalized.sql', import.meta.url), 'utf8'));
        }
        const source = (await client.query(SNAPSHOT)).rows[0];
        const rows = encode(legacyData(source));
        await writeRows(client, await readRows(client), rows);
        const reconstructed = JSON.stringify(decode(await readRows(client)));
        const check = (await client.query(`SELECT $1::jsonb =
          COALESCE((SELECT '{"users":{},"sessions":{}}'::jsonb || data
            FROM public.lingva_store WHERE id = 'main'), '{"users":{},"sessions":{}}'::jsonb) AS equal`,
        [reconstructed])).rows[0];
        if (!check.equal) throw new Error('Данные после миграции отличаются от снимка. Транзакция отменена.');
        await client.query(CHANGE_VERSION, [1, randomUUID()]);
        return { format: 'normalized', changed: true };
      }

      if (version?.format !== 1) return { format: 'legacy', changed: false };
      const json = JSON.stringify(decode(await readRows(client)));
      await client.query(CHANGE_VERSION, [0, randomUUID()]);
      await client.query(LEGACY_WRITE, [json]);
      return { format: 'legacy', changed: true };
    });
  } finally {
    if (!injectedPool) await pool.end();
  }
}
