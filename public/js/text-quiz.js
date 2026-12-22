// Вопросы на понимание текста: где лежат, как загружаются и как считается результат.
// Файлы data/questions/<язык>-<уровень>.json: { id текста: [[вопрос, верный ответ, неверный, неверный], …] }.
// Они не входят в офлайн-список (см. precache.js): браузер берёт один небольшой файл, когда открывают текст
// этого языка и уровня, а service worker оставляет его в кэше.

// Уровни, к текстам которых уже есть вопросы (у всех текстов без вопросов остаётся кнопка «Я прочитал(а) текст»)
export const QUIZ_LEVELS = {
  en: ['A1', 'A2'], tr: ['A0', 'A1', 'A2'], de: ['A0', 'A1', 'A2'],
  el: ['A0', 'A1', 'A2'], ar: ['A0', 'A1', 'A2'], krc: ['A0', 'A1', 'A2']
};

export const quizFile = (lang, t) => !t.own && !t.sight && QUIZ_LEVELS[lang]?.includes(t.level) ? `js/data/questions/${lang}-${t.level}.json` : null;

const files = {};
// Вопросы к тексту или null: вопросов нет, нет связи, файл не загрузился
export async function loadQuiz(lang, t, get = fetch) {
  const file = quizFile(lang, t);
  if (!file) return null;
  try {
    files[file] ||= get(file).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    return (await files[file])[t.id] || null;
  } catch { delete files[file]; return null; }
}

// Ход ответов: ошибку можно исправить, но «с первого раза» считается только ответ без ошибок
export function createQuiz(items) {
  const state = items.map(() => ({ done: false, missed: false }));
  return {
    answer(i, text) {
      const s = state[i];
      if (s.done) return true;
      const ok = text === items[i][1];
      if (ok) s.done = true; else s.missed = true;
      return ok;
    },
    get complete() { return state.every(s => s.done); },
    get first() { return state.filter(s => s.done && !s.missed).length; },
    total: items.length
  };
}

// Режим «Сначала послушать». Если голоса языка в системе нет, звук идёт с сервера (mp3) —
// длинные тексты так не предлагаем, чтобы не расходовать трафик: у них остаётся озвучка по абзацам.
export const ONLINE_LISTEN_MAX = 1500;
export const canListenFirst = (t, { speech, systemVoice, quiet }) =>
  !!speech && !quiet && !['song', 'poem'].includes(t.kind) && !t.yt && !t.video && (systemVoice || t.body.length <= ONLINE_LISTEN_MAX);
