import test from 'node:test';
import assert from 'node:assert/strict';
import { pgStore } from '../storage.js';

test('legacy migration, changed records and failed transaction', async () => {
  const db = {users:{a:{state:{xp:1}},b:{state:{xp:2}}},sessions:{s:{expires:123}},reports:[]};
  const calls = [];
  let fail = false;
  const client = {async query(sql,args) {
    calls.push({sql,args});
    if (fail && sql.includes('INSERT INTO lingva_records')) throw Error('test failure');
    return {rows:[]};
  },release(){}};
  const pool = {on(){},async query(sql) {
    if (sql.includes('SELECT data FROM')) return {rows:[{data:db}]};
    return {rows:[]};
  },async connect(){return client;},async end(){}};
  const store = await pgStore('unused',{pool});
  assert.deepEqual(await store.load(),db);
  assert.ok(calls.some(c=>c.sql==='COMMIT'));
  calls.length=0;
  db.users.a.state.xp=3;
  await store.save(JSON.stringify(db));
  assert.equal(calls.filter(c=>c.sql.includes('INSERT INTO lingva_records')).length,1);
  calls.length=0;
  db.users.a.state.xp=4;
  fail=true;
  await assert.rejects(store.save(JSON.stringify(db)),/test failure/);
  assert.ok(calls.some(c=>c.sql==='ROLLBACK'));
  fail=false;
  calls.length=0;
  await store.save(JSON.stringify(db));
  assert.equal(calls.filter(c=>c.sql.includes('INSERT INTO lingva_records')).length,1);
  await store.close();
});
