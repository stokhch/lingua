import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RARE_BADGES, BADGE_TITLES, isRareBadge, badgeIcon, badgeEmoji, rareAttrs } from '../public/js/kudos.js';

test('Редкие достижения: у каждого своя иконка, и все они существуют', () => {
  const ui = fs.readFileSync(new URL('../public/js/ui.js', import.meta.url), 'utf8');
  const ids = Object.keys(RARE_BADGES);
  assert.ok(ids.length >= 4);
  for (const id of ids) {
    assert.ok(BADGE_TITLES[id], `нет такого достижения: ${id}`);
    assert.ok(new RegExp(`\\n  ${RARE_BADGES[id].icon}: '`).test(ui), `нет иконки ${RARE_BADGES[id].icon}`);
  }
  const icons = ids.map(badgeIcon);
  assert.equal(new Set(icons).size, icons.length, 'иконки не повторяются');
  assert.ok(!icons.includes('trophy'));
});

test('Редкие достижения: обычные остаются с кубком', () => {
  assert.equal(isRareBadge('first-word'), false);
  assert.equal(badgeIcon('first-word'), 'trophy');
  assert.equal(badgeEmoji('first-word'), '🏆');
  assert.equal(rareAttrs('first-word'), '');
  assert.equal(badgeIcon('streak-30'), 'fire');
  assert.match(rareAttrs('streak-30'), /data-rare style="--rare1:#[0-9a-f]{6};--rare2:#[0-9a-f]{6}"/);
  assert.equal(isRareBadge('toString'), false);
});

test('Объёмные картинки: у каждого редкого свой предмет, у обычных — кубок, id градиентов не повторяются', async () => {
  const { badgeArt, BADGE_ART_KINDS } = await import('../public/js/badge-art.js');
  for (const id of Object.keys(RARE_BADGES)) assert.ok(BADGE_ART_KINDS.includes(badgeIcon(id)), `нет картинки для ${id}`);
  assert.ok(BADGE_ART_KINDS.includes('trophy'));
  const a = badgeArt('first-word'), b = badgeArt('first-word');
  assert.match(a, /^<svg class="badge-art/);
  const ids = s => [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.ok(ids(a).length > 0);
  assert.equal(ids(a).filter(x => ids(b).includes(x)).length, 0);
  for (const s of [a, badgeArt('streak-30')]) for (const ref of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids(s).includes(ref[1]), `нет градиента ${ref[1]}`);
});
