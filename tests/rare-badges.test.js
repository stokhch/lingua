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
