import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { decode, encode } from '../postgres-model.js';
import { manageStorage, pgStore, StorageConflict } from '../postgres-storage.js';

function legacyFixture() {
  return {
    users: {
      a: { id: 'a', email: 'a@example.test', name: 'Аня', password: 'legacy-hash', createdAt: 12,
        state: {
          xp: 1, cards: [{ text: 'Wörter' }], phraseBuilds: { 'de:wie geht es ihnen': ['first', 'second'] },
          words: { apfel: { w: 'apfel', t: 'яблоко', masteryCheck: { at: 1_700_000_000_000 } } },
          byLang: { en: { words: { cat: { w: 'cat', t: 'кот', masteryCheck: { at: 1_700_000_000_000, retry: true } } } } }
        }, friends: ['b'], blocked: [], unknown: { flag: true } },
      b: { id: 'b', name: 'Борис', state: null },
      c: { id: 'c', name: 'Вера' },
    },
    sessions: { 'h:one': { userId: 'a', expires: 123 }, orphan: { userId: 'removed', expires: 456 } },
    classes: { class1: { id: 'class1', owner: 'a', code: 'A001', name: 'Немецкий',
      students: ['b', 'c'], contests: [{ id: 'first', metric: 'xp' }] } },
    duels: { duel1: { id: 'duel1', from: 'a', to: 'b', created: 345, words: ['Hallo'] } },
    friendReqs: [{ from: 'a', to: 'c', at: 20 }, { from: 'a', to: 'c', at: 20, gone: true }],
    dms: { 'a:b': { a: 'a', b: 'b', msgs: [
      { id: 'm1', from: 'a', at: 100, text: 'Hallo' },
      { id: 'm2', from: 'b', at: 100, text: 'Guten Tag', gift: 'flower' },
    ], read: { a: 100, b: null } } },
    reactions: { a: { 'lvl:2': { b: { r: 'heart', at: 110, pinged: true } }, empty: {} }, c: {} },
    reports: [{ id: 'r1', by: 'a', against: 'b', at: 120, status: 'open', excerpts: [{ text: 'Report' }] }],
    vapid: { publicKey: 'public', privateKey: 'private' },
    futureCollection: [false, null, { xyz: ['keep'] }],
  };
}

test('storage codec preserves ordered lists, missing fields, and extensible data', () => {
  const snapshot = legacyFixture();
  assert.deepEqual(decode(encode(snapshot)), snapshot);
  snapshot.users.a.createdAt = 'old format';
  snapshot.sessions.orphan.expires = null;
  assert.deepEqual(decode(encode(snapshot)), snapshot);
  assert.deepEqual(decode(encode({ users: {}, sessions: {}, reports: [] })), { users: {}, sessions: {}, reports: [] });
});

const url = process.env.LINGVA_TEST_DATABASE_URL;

async function startServer(t) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, RENDER: 'true', DATABASE_URL: url, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(child, 'exit');
  let output = '';
  child.stderr.on('data', chunk => { output += chunk; });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await exited;
  });
  const port = await new Promise((resolve, reject) => {
    let stdout = '';
    child.stdout.on('data', chunk => {
      stdout += chunk;
      const match = stdout.match(/http:\/\/localhost:(\d+)/);
      if (match) resolve(Number(match[1]));
    });
    exited.then(([code]) => reject(new Error(`Lingua exited (${code}): ${output}`)), reject);
  });
  return {
    api(route, { method = 'GET', token, data } = {}) {
      return fetch(`http://127.0.0.1:${port}/api/${route}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: JSON.stringify(data),
      });
    },
    async stop() { child.kill('SIGTERM'); assert.deepEqual(await exited, [0, null], output); },
  };
}

test('PostgreSQL cutover, atomic writes, stale writers, rollback and re-migration', { skip: !url }, async t => {
  assert.match(new URL(url).pathname, /^\/lingva_test(?:_[a-z0-9_]+)?$/, 'Use a fresh dedicated test database');
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url });
  t.after(() => pool.end());
  assert.equal((await pool.query("SELECT to_regclass('public.lingva_store') AS name")).rows[0].name, null);
  const stores = [];
  t.after(async () => { for (const store of stores) await store.close(); });
  const open = async () => {
    const store = await pgStore(url);
    stores.push(store);
    return { store, snapshot: await store.load() };
  };
  const action = command => manageStorage(url, command, { pool });
  const legacy = await open();
  assert.deepEqual(legacy.snapshot, { users: {}, sessions: {} });

  // pg's JavaScript JSON parser cannot round-trip this number. Verify that even
  // a conversion failure leaves the original layout and record intact.
  await pool.query(`INSERT INTO lingva_store (id, data)
    VALUES ('main', '{"users":{},"sessions":{},"unknown":9007199254740993}')`);
  await assert.rejects(action('migrate'), /отличаются/);
  assert.deepEqual(await action('status'), { format: 'legacy' });
  assert.equal((await pool.query("SELECT data->>'unknown' AS number FROM lingva_store")).rows[0].number, '9007199254740993');

  const source = legacyFixture();
  await pool.query("UPDATE lingva_store SET data = $1 WHERE id = 'main'", [JSON.stringify(source)]);
  await pool.query('CREATE TABLE lingva_records (collection text, record_key text, data jsonb)');
  await pool.query("INSERT INTO lingva_records VALUES ('users', ':stale', '{}')");
  const legacyWriter = await open();
  const legacyRevision = (await pool.query('SELECT xmin::text AS revision FROM lingva_store')).rows[0].revision;
  assert.deepEqual(await action('migrate'), { format: 'normalized', changed: true });
  assert.deepEqual(await action('migrate'), { format: 'normalized', changed: false });
  await assert.rejects(legacyWriter.store.save(source), StorageConflict);
  await assert.rejects(pool.query("UPDATE lingva_store SET data = '{}'"), { code: '55000' });

  const { store, snapshot } = await open();
  assert.deepEqual(snapshot, source);
  const stale = await open();
  const userRevision = (await pool.query("SELECT xmin::text AS revision FROM lingva_users WHERE id = 'a'")).rows[0].revision;
  const messageRevision = (await pool.query("SELECT xmin::text AS revision FROM lingva_messages WHERE message_id = 'm2'")).rows[0].revision;
  const previousRevision = (await pool.query('SELECT revision FROM lingva_storage_version')).rows[0].revision;
  await store.save(snapshot);
  assert.equal((await pool.query('SELECT revision FROM lingva_storage_version')).rows[0].revision, previousRevision);

  snapshot.users.a.state.xp = 4;
  snapshot.dms['a:b'].msgs.shift();
  snapshot.dms['a:b'].msgs.push({ id: 'm3', from: 'a', at: 101, text: 'Danke' });
  delete snapshot.sessions['h:one'];
  delete snapshot.classes.class1;
  await pool.query(`CREATE FUNCTION reject_test_write() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'test write failure'; END; $$;
    CREATE TRIGGER reject_test_write BEFORE UPDATE ON lingva_user_state
    FOR EACH ROW EXECUTE FUNCTION reject_test_write()`);
  await assert.rejects(store.save(snapshot), /test write failure/);
  assert.deepEqual((await open()).snapshot, source);
  assert.equal((await pool.query('SELECT revision FROM lingva_storage_version')).rows[0].revision, previousRevision);
  await pool.query('DROP TRIGGER reject_test_write ON lingva_user_state');
  await store.save(snapshot);
  assert.deepEqual((await open()).snapshot, snapshot);
  assert.equal((await pool.query("SELECT xmin::text AS revision FROM lingva_users WHERE id = 'a'")).rows[0].revision, userRevision);
  assert.equal((await pool.query("SELECT xmin::text AS revision FROM lingva_messages WHERE message_id = 'm2'")).rows[0].revision, messageRevision);
  assert.equal((await pool.query('SELECT xmin::text AS revision FROM lingva_store')).rows[0].revision, legacyRevision);
  stale.snapshot.users.b.name = 'stale write';
  await assert.rejects(stale.store.save(stale.snapshot), StorageConflict);

  // The result of either operation is serializable. After rollback, even the
  // last normalized process is fenced out.
  const final = structuredClone(snapshot);
  final.users.b.name = 'Обновлённое имя';
  const [write, rollback] = await Promise.allSettled([store.save(final), action('rollback')]);
  assert.deepEqual(rollback, { status: 'fulfilled', value: { format: 'legacy', changed: true } });
  if (write.status === 'rejected') assert.ok(write.reason instanceof StorageConflict);
  const restored = write.status === 'fulfilled' ? final : snapshot;
  assert.deepEqual((await pool.query('SELECT data FROM lingva_store')).rows[0].data, restored);
  assert.deepEqual((await open()).snapshot, restored);
  assert.deepEqual(await action('rollback'), { format: 'legacy', changed: false });
  await assert.rejects(store.save(final), StorageConflict);

  restored.users.b.name = 'После отката';
  await pool.query("UPDATE lingva_store SET data = $1 WHERE id = 'main'", [JSON.stringify(restored)]);
  await action('migrate');
  const previousServer = await open();
  assert.deepEqual(previousServer.snapshot, restored);

  await t.test('a save retries safely after losing the commit acknowledgement', async () => {
    let loseCommit = false;
    const connection = {
      on() {},
      async connect() {
        const client = await pool.connect();
        return {
          async query(sql, params) {
            const result = await client.query(sql, params);
            if (sql === 'COMMIT' && loseCommit) {
              loseCommit = false;
              throw new Error('test lost commit acknowledgement');
            }
            return result;
          },
          release(error) { client.release(error); },
        };
      },
      async end() {},
    };
    const delayed = await pgStore(url, { pool: connection });
    const data = await delayed.load();
    data.users.a.state.xp = 6;
    loseCommit = true;
    await assert.rejects(delayed.save(data), /lost commit acknowledgement/);
    assert.deepEqual((await open()).snapshot, data);
    data.users.b.name = 'Повтор сохранения';
    await delayed.save(data);
    assert.deepEqual((await open()).snapshot, data);
    await delayed.close();
  });

  await t.test('server storage survives restart and fences a previous instance', { timeout: 30_000 }, async subtest => {
    const old = await open();
    old.snapshot.users.a.state.goal = 30;
    old.snapshot.users.b.state = { ...old.snapshot.users.b.state, goal: 175 };
    await old.store.save(old.snapshot);
    const app = await startServer(subtest);
    await assert.rejects(old.store.save(old.snapshot), StorageConflict);
    const register = await app.api('register', {
      method: 'POST', data: { email: 'new@example.test', name: 'Ученица', password: 'a-test-password' },
    });
    assert.equal(register.status, 201);
    const { token } = await register.json();
    const overLimit = await app.api('state', { method: 'PUT', token, data: { state: { xp: 0, goal: 501 } } });
    assert.equal(overLimit.status, 200);
    assert.equal((await (await app.api('state', { token })).json()).state.goal, 500);
    const progress = await app.api('state', { method: 'PUT', token, data: { state: { xp: 0, goal: 30 } } });
    assert.equal(progress.status, 200);
    const phrase = 'en:we can learn together';
    const fromFirstDevice = { xp: 0, phraseBuilds: { [phrase]: ['first'] }, phraseSeen: { [phrase]: 2000 } };
    const fromSecondDevice = { xp: 0, phraseBuilds: { [phrase]: ['second'] }, phraseSeen: { [phrase]: 1000 } };
    const firstSave = await app.api('state', { method: 'PUT', token, data: { state: fromFirstDevice } });
    assert.deepEqual(await firstSave.json(), { ok: true }, 'актуальному клиенту сервер не отправляет историю повторно');
    const secondSave = await app.api('state', { method: 'PUT', token, data: { state: fromSecondDevice } });
    assert.deepEqual(await secondSave.json(), { ok: true, phraseBuilds: { [phrase]: ['first', 'second'] }, phraseSeen: { [phrase]: 2000 } });
    await app.stop();
    const persisted = (await open()).snapshot;
    assert.equal(persisted.users.a.state.goal, 100, 'цель существующего аккаунта исправлена при запуске');
    assert.equal(persisted.users.b.state.goal, 175, 'цель выше минимума сохранена');
    const next = await startServer(subtest);
    const response = await next.api('state', { token });
    assert.equal(response.status, 200);
    const { state } = await response.json();
    assert.equal(state.goal, 100);
    assert.deepEqual(state.phraseBuilds[phrase], ['first', 'second']);
    assert.equal(state.phraseSeen[phrase], 2000);
    assert.equal((await next.api('logout', { method: 'POST', token })).status, 200);
    await next.stop();
    const restarted = await startServer(subtest);
    assert.equal((await restarted.api('state', { token })).status, 401);
    await restarted.stop();
  });
});
