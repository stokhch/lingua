// Проверка ответов в тренировках «Скажи вслух» и «Собери перевод» — без DOM, чтобы покрыть тестами.

// Расстояние Левенштейна между строками (по символам)
export function distance(a, b) {
  a = [...a]; b = [...b];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// Похожесть от 0 до 1
export function similarity(a, b) {
  if (!a && !b) return 1;
  return 1 - distance(a, b) / Math.max([...a].length, [...b].length);
}

// Нормализация произнесённого/написанного: регистр, ударения и огласовки, пунктуация, лишние пробелы
export function speechNorm(s, lower = x => x.toLowerCase()) {
  return lower(String(s || '')).normalize('NFD').replace(/[̀-ًͯ-ٰٟـ]/g, '').normalize('NFC')
    .replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();
}

// Распознанные варианты речи совпадают с образцом? Для короткого слова — почти точно, для фразы — 80% похожести.
export function spokenMatch(heard, target, lower) {
  const t = speechNorm(target, lower);
  let best = 0;
  for (const h of heard) {
    const v = speechNorm(h, lower);
    if (v === t || v.split(' ').includes(t) && !t.includes(' ')) return { ok: true, score: 1, said: h };
    best = Math.max(best, similarity(v, t));
  }
  const need = [...t].length <= 4 ? 0.75 : 0.8;
  return { ok: best >= need, score: best, said: heard[0] || '' };
}

// Русский перевод фразы — убираем пояснения в скобках
export const cleanRu = s => String(s).replace(/\s*\([^)]*\)/g, '').trim();
// Слова-плитки перевода: без пунктуации; первое слово — со строчной, чтобы заглавная буква не подсказывала порядок
export function ruTokens(s) {
  return cleanRu(s).replace(/[.,!?;:«»"—–…]/g, ' ').split(/\s+/).filter(Boolean)
    .map((w, i) => (i ? w : w[0].toLowerCase() + w.slice(1)));
}
// Совпадение собранного перевода с образцом (без учёта регистра и «е/ё»)
export const sameTokens = (a, b) => a.map(x => x.toLowerCase().replace(/ё/g, 'е')).join(' ') === b.map(x => x.toLowerCase().replace(/ё/g, 'е')).join(' ');
