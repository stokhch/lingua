import test from 'node:test';
import assert from 'node:assert/strict';
import { createTranslator, TranslateUnavailable } from '../translator.js';
import { isMtNotice, scrubNotices } from '../public/js/mt-notice.js';

const WARNING = 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY. NEXT AVAILABLE IN 24 HOURS 00 MINUTES 00 SECONDS VISIT HTTPS://MYMEMORY.TRANSLATED.NET/DOC/USAGELIMITS.PHP TO TRANSLATE MORE';
const json = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
const mm = t => json({ responseData: { translatedText: t }, responseStatus: 200 });
const mmQuota = () => json({ responseData: { translatedText: WARNING }, responseStatus: 429, quotaFinished: true });
const gg = t => json([[[t, 'src', null, null]]]);

function fakeFetch(handlers) {
  const calls = [];
  const f = async url => { calls.push(url); const h = url.includes('mymemory') ? handlers.mm : handlers.gg; if (!h) throw new Error('offline'); return h(url); };
  f.calls = calls;
  return f;
}

test('Предупреждение MyMemory о лимите распознаётся как служебный ответ', () => {
  assert.ok(isMtNotice(WARNING));
  assert.ok(isMtNotice('QUERY LENGTH LIMIT EXCEEDED. MAX ALLOWED QUERY : 500 CHARS'));
  assert.ok(!isMtNotice('замок'));
  assert.ok(!isMtNotice(''));
});

test('MyMemory работает — его перевод и берём', async () => {
  const fetch = fakeFetch({ mm: () => mm('Замок'), gg: () => gg('крепость') });
  const tr = createTranslator({ fetch });
  assert.equal(await tr('castle', 'en'), 'замок');
  assert.equal(fetch.calls.filter(u => u.includes('googleapis')).length, 0);
});

test('Лимит MyMemory исчерпан — перевод берём у Google, предупреждение не показываем', async () => {
  const fetch = fakeFetch({ mm: mmQuota, gg: () => gg('Замок') });
  const tr = createTranslator({ fetch });
  assert.equal(await tr('castle', 'en'), 'замок');
  assert.equal(await tr('The castle is old.', 'en', true), 'Замок');
  // после ответа о лимите MyMemory не спрашиваем до его обновления
  assert.equal(fetch.calls.filter(u => u.includes('mymemory')).length, 1);
});

test('Предупреждение пришло со статусом 200 — всё равно не перевод', async () => {
  const fetch = fakeFetch({ mm: () => mm(WARNING), gg: () => gg('дом') });
  assert.equal(await createTranslator({ fetch })('house', 'en'), 'дом');
});

test('Никто не перевёл — ошибка «недоступно», в кэш ничего не попадает', async () => {
  let googleUp = false;
  const fetch = fakeFetch({ mm: mmQuota, gg: () => (googleUp ? gg('кот') : json(null, 503)) });
  const tr = createTranslator({ fetch });
  await assert.rejects(tr('cat', 'en'), TranslateUnavailable);
  googleUp = true;
  assert.equal(await tr('cat', 'en'), 'кот');
});

test('E-mail для MyMemory передаётся параметром de=, только если задан', async () => {
  const f1 = fakeFetch({ mm: () => mm('кот') });
  await createTranslator({ fetch: f1, email: 'me@example.com' })('cat', 'en');
  assert.match(f1.calls[0], /&de=me%40example\.com/);
  const f2 = fakeFetch({ mm: () => mm('кот') });
  await createTranslator({ fetch: f2 })('cat', 'en');
  assert.doesNotMatch(f2.calls[0], /de=/);
});

test('Сохранённые в словаре предупреждения убираются (во всех языках)', () => {
  const state = {
    words: { castle: { w: 'castle', t: WARNING }, cat: { w: 'cat', t: 'кошка' } },
    byLang: { tr: { words: { kale: { w: 'kale', t: WARNING } } } }
  };
  assert.equal(scrubNotices(state), 2);
  assert.equal(state.words.castle.t, '');
  assert.equal(state.words.cat.t, 'кошка');
  assert.equal(state.byLang.tr.words.kale.t, '');
  assert.equal(scrubNotices(null), 0);
});
