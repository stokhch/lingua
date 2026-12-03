import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanAvatar, avatarView, avatarPhoto, sanitizeStateAvatar, PHOTO_MAX } from '../avatar.js';
import { avatarHtml, ownAvatar, initials, AVATAR_BGS, AVATAR_FRAMES } from '../public/js/avatar.js';
import { studentsList } from '../students.js';

const PNG = 'data:image/png;base64,' + Buffer.from('fake-png-bytes').toString('base64');

test('аватарка: пропускаем только известные фон и рамку и настоящие эмодзи', () => {
  assert.deepEqual(cleanAvatar({ bg: 'sky', emoji: '🦊', frame: 'gold' }), { bg: 'sky', emoji: '🦊', frame: 'gold' });
  assert.deepEqual(cleanAvatar({ emoji: '👍🏽' }), { emoji: '👍🏽' });
  assert.deepEqual(cleanAvatar({ emoji: '🏳️‍🌈' }), { emoji: '🏳️‍🌈' });
  assert.equal(cleanAvatar({ bg: 'red;}', emoji: '<img>', frame: 'none' }), null);
  assert.equal(cleanAvatar({ emoji: 'ab' }), null);
  assert.equal(cleanAvatar(null), null);
  assert.equal(cleanAvatar('x'), null);
});

test('аватарка: фото — только data-URL картинки и не больше лимита', () => {
  assert.equal(cleanAvatar({ photo: PNG }).photo, PNG);
  assert.equal(cleanAvatar({ photo: 'javascript:alert(1)' }), null);
  assert.equal(cleanAvatar({ photo: 'data:text/html;base64,PGI+' }), null);
  assert.equal(cleanAvatar({ photo: 'data:image/png;base64,' + 'A'.repeat(PHOTO_MAX) }), null);
});

test('аватарка: чужим — ссылка на фото по хешу, а не само фото', () => {
  const v = avatarView({ avatar: { photo: PNG, frame: 'rainbow' } });
  assert.equal(v.frame, 'rainbow');
  assert.match(v.img, /^api\/avatar\/[A-Za-z0-9_-]{22}$/);
  assert.equal(JSON.stringify(v).includes('base64'), false);
  const p = avatarPhoto(v.img.split('/').pop());
  assert.equal(p.type, 'image/png');
  assert.equal(p.buf.toString(), 'fake-png-bytes');
  assert.equal(avatarPhoto('../../etc/passwd'), null);
  assert.equal(avatarView({}), undefined);
});

test('аватарка: после перезапуска фото находится по ученикам', () => {
  const photo = 'data:image/jpeg;base64,' + Buffer.from('другое фото').toString('base64');
  const users = { a: { state: { avatar: { photo } } } };
  const key = avatarView(users.a.state).img.split('/').pop();
  assert.ok(avatarPhoto(key, users));
});

test('аватарка: сохранение прогресса чистит неверное', () => {
  const s = sanitizeStateAvatar({ xp: 1, avatar: { bg: 'nope', emoji: '🐼', extra: 1 } });
  assert.deepEqual(s.avatar, { emoji: '🐼' });
  assert.equal('avatar' in sanitizeStateAvatar({ avatar: { bg: 'nope' } }), false);
});

test('аватарка в списке учеников', () => {
  const users = { a: { id: 'a', name: 'Аня', state: { avatar: { emoji: '🦉', bg: 'grape' } } }, b: { id: 'b', name: 'Боря', state: {} } };
  const r = studentsList(users, 'a', () => 0);
  assert.deepEqual(r.students.find(s => s.name === 'Аня').avatar, { emoji: '🦉', bg: 'grape' });
  assert.equal(r.students.find(s => s.name === 'Боря').avatar, undefined);
});

test('разметка аватарки: фото, эмодзи, инициалы, рамка; имя экранируется', () => {
  assert.match(avatarHtml({ name: 'Аня', avatar: { img: 'api/avatar/x' } }), /<img src="api\/avatar\/x"/);
  assert.match(avatarHtml({ name: 'Аня', avatar: { emoji: '🦊', bg: 'sky', frame: 'gold' } }, 50), /av-f-gold.*--av:50px;--av-a:#8fd0ff.*🦊/);
  const plain = avatarHtml({ name: '<b>Анна Петрова' });
  assert.match(plain, /av-hue/); assert.match(plain, /&lt;П/);
  assert.equal(avatarHtml({ name: 'x', avatar: { img: '"><script>' } }).includes('<script>'), false);
  assert.equal(avatarHtml({ name: 'x', avatar: { frame: 'evil' } }).includes('av-f-'), false);
  assert.deepEqual(ownAvatar({ photo: PNG, bg: 'sun' }), { bg: 'sun', img: PNG });
  assert.equal(initials('su'), 'S');
});

test('наборы фонов и рамок на сервере и в браузере совпадают', async () => {
  const { BGS, FRAMES } = await import('../avatar.js');
  assert.deepEqual(BGS, Object.keys(AVATAR_BGS));
  assert.deepEqual(FRAMES, Object.keys(AVATAR_FRAMES));
});
