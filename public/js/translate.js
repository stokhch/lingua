// Перевод слова: сначала встроенный словарь текущего языка, затем (если запущен сервер) онлайн-перевод через /api/translate.
import { L } from './lang.js';
import { store } from './store.js';
import { cleanWordTranslation } from './word-translation.js';
import { isMtNotice } from './mt-notice.js';
import { updateWord } from './game.js';

// Служебный ответ сервиса (например, «MYMEMORY WARNING…» о лимите) — не перевод
const clean = t => (typeof t === 'string' && !isMtNotice(t) ? t.trim() : '');

// Перевод целого предложения (только через сервер). Пустая строка — если перевести не удалось.
const sentCache = new Map();
export async function translateSentence(text) {
  const q = String(text).replace(/\s+/g, ' ').trim().slice(0, 450);
  if (!q || !store.serverAvailable || L().online === false) return '';
  const key = L().id + ':' + q;
  if (sentCache.has(key)) return sentCache.get(key);
  try {
    const j = await (await fetch(`api/translate-sentence?lang=${L().id}&q=` + encodeURIComponent(q))).json();
    const tr = clean(j.translation);
    if (tr) sentCache.set(key, tr);
    return tr;
  } catch { return ''; }
}

export async function translateWord(raw) {
  const r = L().lookup(raw);
  if (r.translation) return { ...r, translation: cleanWordTranslation(r.word || raw, r.translation), source: 'dict' };
  if (store.serverAvailable && r.word && L().online !== false) {
    try {
      const j = await (await fetch(`api/translate?lang=${L().id}&q=` + encodeURIComponent(r.word))).json();
      const tr = cleanWordTranslation(r.word, clean(j.translation));
      if (tr) return { word: r.word, translation: tr, source: 'online' };
      if (j.unavailable) return { ...r, source: 'none', unavailable: true };
    } catch { return { ...r, source: 'none', unavailable: true }; }
  }
  return { ...r, source: 'none' };
}

// Слова словаря без перевода (например, после удаления сохранённого «MYMEMORY WARNING…»):
// подбираем перевод заново — из встроенного словаря или онлайн. Остальные ученик впишет сам.
let repairing = false;
export async function repairWords(limit = 30) {
  if (repairing || !store.state) return 0;
  repairing = true;
  let fixed = 0;
  try {
    const lang = store.state.lang;
    const empty = Object.values(store.state.words || {}).filter(w => !w.t).slice(0, limit);
    for (const w of empty) {
      const r = await translateWord(w.w);
      if (store.state.lang !== lang) break;
      if (r.unavailable) break; // онлайн-перевод сейчас недоступен — попробуем в другой раз
      if (r.translation && store.state.words[w.w] && !store.state.words[w.w].t) { updateWord(w.w, { t: r.translation }); fixed++; }
    }
  } finally { repairing = false; }
  return fixed;
}
