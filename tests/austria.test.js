import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup } from '../public/js/data/de/dictionary.js';
import { TEXTS } from '../public/js/data/de/texts.js';
import { VIDEOS } from '../public/js/data/de/videos.js';
import { HITS, HIT_GROUPS } from '../public/js/data/de/hits.js';
import { hitLinks } from '../public/js/data/hit-links.js';
import { shelfOf } from '../public/js/materials.js';
import { trackContent } from '../public/js/trail.js';
import { SETS, SET_INFO } from '../public/js/data/de/dictionary.js';
import { COURSES, ALL_LESSONS } from '../public/js/data/de/grammar.js';

const TOKEN = /[A-Za-zÄÖÜäöüßé’'-]+/g;
const at = TEXTS.filter(t => t.id.startsWith('de-l-at-'));

test('Австрия: тексты об истории, культуре и литературе A1–C1 с переводом, все слова переводятся по клику', () => {
  assert.ok(at.length >= 15, `текстов ${at.length}`);
  for (const topic of ['Австрия: история', 'Австрия: культура', 'Австрия: литература']) assert.ok(at.filter(t => t.topic === topic).length >= 4, topic);
  for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) assert.ok(at.some(t => t.level === lv), lv);
  for (const t of at) {
    assert.equal(shelfOf(t), 'culture', t.id);
    assert.ok(t.translation && /[а-яё]/i.test(t.translation) && !/[а-яё]/i.test(t.body), t.id);
    assert.equal(t.translation.split('\n\n').length, t.body.split('\n\n').length, `${t.id}: абзацы перевода`);
    const miss = t.body.match(TOKEN).filter(w => !lookup(w).translation && w.split('-').some(p => p && !lookup(p).translation));
    assert.deepEqual(miss, [], t.id);
  }
  for (const [form, base] of Object.entries({ Marillen: 'marille', gruben: 'graben', erhielt: 'erhalten', Habsburger: 'habsburger', Kaiser: 'kaiser', geschlichen: 'schleichen' })) assert.equal(lookup(form).word, base, form);
});

test('Австрия: тексты разложены по всем тропам уровней', () => {
  const tracks = trackContent({ id: 'de', SETS, SET_INFO, TEXTS, COURSES, ALL_LESSONS });
  for (const id of ['A1', 'A2', 'B1', 'B2']) assert.ok(tracks[id].texts.some(t => t.id.startsWith('de-l-at-')), id);
});

test('Австрия: 10 австрийских песен с одной строкой для разбора и записью на YouTube', () => {
  const g = HIT_GROUPS.find(x => x.id === 'at');
  assert.ok(g?.title && g.intro);
  assert.equal(g.hits.length, 10);
  const ids = new Set(HITS.map(h => h.id));
  for (const h of g.hits) {
    assert.ok(!ids.has(h.id), h.id); ids.add(h.id);
    assert.ok(h.title && h.ru && h.artist && h.desc, h.id);
    assert.match(h.level, /^(A1|A2|B1|B2|C1)$/, h.id);
    assert.ok(h.year >= 1976 && h.year <= 2026, h.id);
    assert.match(h.yt, /^[\w-]{11}$/, h.id);
    assert.ok(h.phrases.length >= 1 && h.phrases.length <= 3, h.id);
    for (const f of h.phrases) assert.ok(f.text && f.tr && f.note && f.text.length <= 80, h.id);
    assert.equal(hitLinks(h, { id: 'de' })[0].href, `https://www.youtube.com/watch?v=${h.yt}`);
  }
  // Rock Me Amadeus уже есть в общих хитах — в австрийских не повторяется
  assert.ok(!g.hits.some(h => h.title === 'Rock Me Amadeus'));
});

test('Австрия: австрийские фильмы и сериалы в видеоматериалах', () => {
  const av = VIDEOS.filter(v => v.id.startsWith('de-at-'));
  assert.ok(av.filter(v => v.kind === 'film').length >= 5);
  assert.ok(av.filter(v => v.kind === 'series').length >= 2);
  for (const v of av) assert.ok(/Австрия/.test(v.ru) && /^https:\/\/de\.wikipedia\.org\/wiki\/\S+$/.test(v.href), v.id);
});
