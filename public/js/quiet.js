// «Не могу сейчас говорить»: 15 минут тишины. Упражнения со звуком — говорение («Скажи вслух»)
// и прослушивание («Послушай и выбери», «Аудирование», «Диктант») — не предлагаем, а меняем на беззвучные.
// Отметка хранится в localStorage и переживает перезагрузку страницы.
export const QUIET_MS = 15 * 60 * 1000;
export const QUIET_KEY = 'lingva-quiet-until';
export const SOUND_KINDS = ['speak', 'lsel', 'au', 'dict'];

const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const until = (st = ls()) => { try { return Number(st?.getItem(QUIET_KEY)) || 0; } catch { return 0; } };

export function startQuiet(now = Date.now(), st = ls()) { try { st?.setItem(QUIET_KEY, String(now + QUIET_MS)); } catch {} }
export function stopQuiet(st = ls()) { try { st?.removeItem(QUIET_KEY); } catch {} }
export const quietLeft = (now = Date.now(), st = ls()) => Math.max(0, until(st) - now);
export const isQuiet = (now = Date.now(), st = ls()) => quietLeft(now, st) > 0;
export const quietMinutes = (now = Date.now(), st = ls()) => Math.ceil(quietLeft(now, st) / 60000);

// Беззвучная замена задания со звуком; lettersLen — длина слова для конструктора (≤ 14 букв)
export function quietStep(step, lettersLen = 0) {
  const { q, word } = step;
  if (q === 'speak') return { ...step, q: word?.phrase ? 'trans' : 'tw' };
  if (q === 'lsel') return { ...step, q: 'fallback' };
  if (q === 'au') return { ...step, q: lettersLen && lettersLen <= 14 ? 'co' : 'tw' };
  if (q === 'dict') return { ...step, q: 'phrase' };
  return step;
}
