// Map the server's existing state to relational rows. The order also determines
// foreign-key-safe inserts and deletes.
const tables = {
  collections: ['name'],
  metadata: ['name'],
  users: ['id'],
  user_state: ['user_id'],
  user_links: ['user_id', 'kind', 'position'],
  sessions: ['token'],
  friend_requests: ['position'],
  duels: ['id'],
  classes: ['id'],
  class_members: ['class_id', 'position'],
  class_contests: ['class_id', 'position'],
  conversations: ['id'],
  messages: ['conversation_id', 'position'],
  message_reads: ['conversation_id', 'user_id'],
  reaction_owners: ['owner_id'],
  reaction_events: ['owner_id', 'event_key'],
  reactions: ['owner_id', 'event_key', 'actor_id'],
  reports: ['position'],
};

const userFields = { email: 'email', name: 'name', password: 'password_hash', createdAt: 'created_at' };
const sessionFields = { userId: 'user_id', expires: 'expires_at' };
const participantFields = { from: 'sender_id', to: 'recipient_id' };
const requestFields = { ...participantFields, at: 'created_at' };
const duelFields = { ...participantFields, created: 'created_at' };
const classFields = { owner: 'owner_id', code: 'code', name: 'name', created: 'created_at' };
const conversationFields = { a: 'first_user_id', b: 'second_user_id', created: 'created_at', last: 'last_message_at' };
const messageFields = { id: 'message_id', from: 'sender_id', at: 'sent_at', text: 'body' };
const reactionFields = { r: 'reaction', at: 'created_at' };
const reportFields = { id: 'report_id', by: 'reporter_id', against: 'subject_id', status: 'status', at: 'created_at' };
const milliseconds = new Set(['created_at', 'expires_at', 'last_message_at', 'sent_at']);
const collections = { users: {}, sessions: {}, friendReqs: [], duels: {}, classes: {}, dms: {}, reactions: {}, reports: [] };

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => Object.hasOwn(value, key);
const put = (value, key, item) => Object.defineProperty(value, key, {
  value: item, enumerable: true, writable: true, configurable: true,
});

function entries(value, label) {
  if (!object(value)) throw new Error(`Invalid object in Lingua storage: ${label}`);
  return Object.entries(value);
}

// Older or optional fields that do not fit a typed column stay in the payload.
function split(fields, value) {
  const data = object(value) ? { ...value } : value;
  const row = { data };
  for (const [field, column] of Object.entries(fields)) {
    const item = data?.[field];
    const valid = milliseconds.has(column) ? Number.isSafeInteger(item) : typeof item === 'string';
    row[column] = valid ? item : null;
    if (valid) delete data[field];
  }
  return row;
}

function join(fields, row) {
  const data = object(row.data) ? { ...row.data } : row.data;
  for (const [field, column] of Object.entries(fields)) {
    if (row[column] !== null) put(data, field, row[column]);
  }
  return data;
}

function extract(record, field, isContainer, empty) {
  const value = record[field];
  if (!isContainer(value)) return empty;
  record[field] = empty;
  return value;
}

function scalar(value, column, valid) {
  return valid ? { [column]: value, data: null } : { [column]: null, data: value };
}

function valueOf(row, column) {
  return row[column] ?? row.data;
}

const blank = () => Object.fromEntries(Object.keys(tables).map(table => [table, new Map()]));

function add(rows, table, row) {
  const key = JSON.stringify(tables[table].map(column => row[column]));
  const columns = Object.keys(row).sort().map(column => [column, row[column]]);
  rows[table].set(key, { row, json: JSON.stringify(Object.fromEntries(columns)) });
}

export function encode(db, previous = blank()) {
  const rows = blank();
  const insert = (table, row) => add(rows, table, row);

  for (const [name, value] of entries(db, 'database')) {
    if (!own(collections, name)) {
      insert('metadata', { name, data: value });
      continue;
    }
    const list = Array.isArray(collections[name]);
    if (list ? !Array.isArray(value) : !object(value)) throw new Error(`Invalid Lingua collection: ${name}`);
    insert('collections', { name });
  }

  for (const [id, user] of Object.entries(db.users || {})) {
    const account = split(userFields, user);
    if (!object(account.data)) throw new Error('Invalid Lingua user record');
    if (own(account.data, 'state')) {
      insert('user_state', { user_id: id, data: account.data.state });
      delete account.data.state;
    }
    for (const kind of ['friends', 'blocked']) {
      const links = extract(account.data, kind, Array.isArray, []);
      links.forEach((value, position) => insert('user_links', {
        user_id: id, kind, position, ...scalar(value, 'target_id', typeof value === 'string'),
      }));
    }
    insert('users', { id, ...account });
  }

  for (const [token, session] of Object.entries(db.sessions || {})) insert('sessions', { token, ...split(sessionFields, session) });
  for (const [id, duel] of Object.entries(db.duels || {})) insert('duels', { id, ...split(duelFields, duel) });
  db.friendReqs?.forEach((value, position) => insert('friend_requests', { position, ...split(requestFields, value) }));
  db.reports?.forEach((value, position) => insert('reports', { position, ...split(reportFields, value) }));

  for (const [id, value] of Object.entries(db.classes || {})) {
    const group = split(classFields, value);
    const members = extract(group.data, 'students', Array.isArray, []);
    const contests = extract(group.data, 'contests', Array.isArray, []);
    insert('classes', { id, ...group });
    members.forEach((member, position) => insert('class_members', {
      class_id: id, position, ...scalar(member, 'user_id', typeof member === 'string'),
    }));
    contests.forEach((data, position) => insert('class_contests', { class_id: id, position, data }));
  }

  // Preserve the sequence when the oldest messages are pruned. Appending a
  // message to a full conversation typically changes only two message rows.
  const positions = new Map();
  for (const { row } of previous.messages.values()) {
    if (row.message_id === null) continue;
    const key = JSON.stringify([row.conversation_id, row.message_id]);
    positions.set(key, positions.has(key) ? 0 : row.position);
  }
  for (const [id, value] of Object.entries(db.dms || {})) {
    const conversation = split(conversationFields, value);
    const messages = extract(conversation.data, 'msgs', Array.isArray, []);
    const reads = extract(conversation.data, 'read', object, {});
    insert('conversations', { id, ...conversation });
    const first = positions.get(JSON.stringify([id, messages[0]?.id])) || 0;
    messages.forEach((message, index) => insert('messages', {
      conversation_id: id, position: first + index, ...split(messageFields, message),
    }));
    for (const [user_id, read] of Object.entries(reads)) {
      insert('message_reads', { conversation_id: id, user_id, ...scalar(read, 'read_at', Number.isSafeInteger(read)) });
    }
  }

  for (const [owner_id, events] of Object.entries(db.reactions || {})) {
    insert('reaction_owners', { owner_id });
    for (const [event_key, reactions] of entries(events, 'reaction owner')) {
      insert('reaction_events', { owner_id, event_key });
      for (const [actor_id, reaction] of entries(reactions, 'reaction event')) {
        insert('reactions', { owner_id, event_key, actor_id, ...split(reactionFields, reaction) });
      }
    }
  }
  return rows;
}

export function decode(rows) {
  const db = { users: {}, sessions: {} };
  const each = (table, fn) => { for (const { row } of rows[table].values()) fn(row); };
  const ordered = (table, fn) => [...rows[table].values()]
    .sort((a, b) => a.row.position - b.row.position).forEach(({ row }) => fn(row));

  each('collections', ({ name }) => put(db, name, Array.isArray(collections[name]) ? [] : {}));
  each('metadata', ({ name, data }) => put(db, name, data));
  each('users', row => put(db.users, row.id, join(userFields, row)));
  each('user_state', row => put(db.users[row.user_id], 'state', row.data));
  ordered('user_links', row => db.users[row.user_id][row.kind].push(valueOf(row, 'target_id')));
  each('sessions', row => put(db.sessions, row.token, join(sessionFields, row)));
  ordered('friend_requests', row => db.friendReqs.push(join(requestFields, row)));
  each('duels', row => put(db.duels, row.id, join(duelFields, row)));
  each('classes', row => put(db.classes, row.id, join(classFields, row)));
  ordered('class_members', row => db.classes[row.class_id].students.push(valueOf(row, 'user_id')));
  ordered('class_contests', row => db.classes[row.class_id].contests.push(row.data));
  each('conversations', row => put(db.dms, row.id, join(conversationFields, row)));
  ordered('messages', row => db.dms[row.conversation_id].msgs.push(join(messageFields, row)));
  each('message_reads', row => put(db.dms[row.conversation_id].read, row.user_id, valueOf(row, 'read_at')));
  each('reaction_owners', row => put(db.reactions, row.owner_id, {}));
  each('reaction_events', row => put(db.reactions[row.owner_id], row.event_key, {}));
  each('reactions', row => put(db.reactions[row.owner_id][row.event_key], row.actor_id, join(reactionFields, row)));
  ordered('reports', row => db.reports.push(join(reportFields, row)));
  return db;
}

export async function readRows(client) {
  const rows = blank();
  const sql = Object.keys(tables).map(table =>
    `SELECT '${table}' AS relation, to_jsonb(row) AS data FROM public.lingva_${table} AS row`
  ).join(' UNION ALL ');
  for (const { relation, data } of (await client.query(sql)).rows) add(rows, relation, data);
  return rows;
}

async function batches(client, sql, rows) {
  let batch = [], size = 0;
  for (const row of rows) {
    if (batch.length && (batch.length === 200 || size + row.length > 1024 * 1024)) {
      await client.query(sql, [`[${batch.join(',')}]`]);
      batch = [];
      size = 0;
    }
    batch.push(row);
    size += row.length;
  }
  if (batch.length) await client.query(sql, [`[${batch.join(',')}]`]);
}

export async function writeRows(client, previous, next) {
  for (const [name, keys] of Object.entries(tables).reverse()) {
    const removed = [];
    for (const [key, { row }] of previous[name] || []) {
      if (!next[name].has(key)) removed.push(JSON.stringify(Object.fromEntries(keys.map(column => [column, row[column]]))));
    }
    const table = `public.lingva_${name}`;
    await batches(client, `DELETE FROM ${table} AS old
      USING jsonb_populate_recordset(NULL::${table}, $1::jsonb) AS removed
      WHERE ${keys.map(column => `old.${column} = removed.${column}`).join(' AND ')}`, removed);
  }

  for (const [name, keys] of Object.entries(tables)) {
    const changed = [...next[name]].filter(([key, { json }]) => previous[name]?.get(key)?.json !== json);
    if (!changed.length) continue;
    const table = `public.lingva_${name}`;
    const fields = Object.keys(changed[0][1].row).filter(column => !keys.includes(column));
    const conflict = fields.length
      ? `DO UPDATE SET ${fields.map(column => `${column} = EXCLUDED.${column}`).join(', ')}`
      : 'DO NOTHING';
    await batches(client, `INSERT INTO ${table}
      SELECT * FROM jsonb_populate_recordset(NULL::${table}, $1::jsonb)
      ON CONFLICT (${keys.join(', ')}) ${conflict}`, changed.map(([, { json }]) => json));
  }
}
