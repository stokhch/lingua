// Сброс забытого пароля по ссылке из письма.
//   POST /api/password/forgot {email}            -> {ok} — ответ один и тот же, есть такой аккаунт или нет
//   POST /api/password/reset  {token, password}  -> {token, user} — новый пароль и сразу вход
// Письма уходят через HTTP API Brevo: бесплатный тариф Render не пропускает SMTP.
// В базе лежит только хеш ссылки (user.reset): копия базы не даёт сменить чужой пароль.
import crypto from 'node:crypto';
import { RateLimit, hashToken } from './security.js';

export const RESET_TTL = 60 * 60_000; // ссылка действует час

/** Отправка писем; null, если ключ или адрес отправителя не заданы. */
export function createMailer({ env = process.env, fetch = globalThis.fetch } = {}) {
  const key = String(env.BREVO_API_KEY || '').trim(), from = String(env.MAIL_FROM || '').trim();
  if (!key || !from) return null;
  return async ({ to, subject, text }) => {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', signal: AbortSignal.timeout(15_000),
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ sender: { name: 'Лингва', email: from }, to: [{ email: to }], subject, textContent: text })
    });
    if (!r.ok) {
      const { code = '' } = await r.json().catch(() => ({}));
      throw new Error(`Brevo ${r.status} ${code}`.trim());
    }
  };
}

/** Адрес сайта для ссылки. Не из заголовка Host: его может подделать тот, кто запрашивает письмо. */
export function siteUrl(env = process.env) {
  return String(env.LINGVA_URL || env.RENDER_EXTERNAL_URL || `http://localhost:${env.PORT || 3000}`).trim().replace(/\/+$/, '');
}

export function createPasswordReset({ getDb, persist, send, readJson, mailer, site, authLimit, passwordError, setPassword, signIn }) {
  const perEmail = new RateLimit(3, 60 * 60_000);
  const perDay = new RateLimit(200, 24 * 60 * 60_000); // у Brevo бесплатно 300 писем в день

  async function forgot(req, res, ip) {
    if (!mailer) return send(res, 503, { error: 'Восстановление пароля пока не настроено' });
    if (authLimit.hit(ip)) return send(res, 429, { error: 'Слишком много попыток, подождите минуту' });
    const email = String((await readJson(req)).email || '').trim().toLowerCase();
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: 'Введите корректный e-mail' });
    if (perEmail.hit(email)) return send(res, 429, { error: 'Письмо уже отправляли несколько раз. Проверьте папку «Спам» или попробуйте через час' });
    const user = Object.values(getDb().users).find(u => u.email === email);
    if (user && perDay.hit('all')) console.error('Сброс пароля: исчерпан дневной лимит писем');
    else if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.reset = { hash: hashToken(token), expires: Date.now() + RESET_TTL };
      persist();
      // Отправку не ждём: иначе по времени ответа было бы видно, есть ли такой аккаунт
      mailer({
        to: user.email, subject: 'Новый пароль для Лингвы',
        text: `Здравствуйте!\n\nЧтобы задать новый пароль для Лингвы, откройте ссылку. Она действует один час и срабатывает один раз:\n\n${site}/#reset-${token}\n\nЕсли вы не просили сменить пароль, ничего не делайте: старый пароль продолжит работать.`
      }).catch(e => console.error('Сброс пароля: письмо не отправлено:', e.message));
    }
    return send(res, 200, { ok: true });
  }

  async function reset(req, res, ip) {
    if (authLimit.hit(ip)) return send(res, 429, { error: 'Слишком много попыток, подождите минуту' });
    const { token = '', password = '' } = await readJson(req);
    const hash = hashToken(token);
    const user = Object.values(getDb().users).find(u => u.reset?.hash === hash && u.reset.expires > Date.now());
    if (!user) return send(res, 400, { error: 'Ссылка устарела или уже использована. Запросите новое письмо' });
    const error = passwordError(password);
    if (error) return send(res, 400, { error });
    delete user.reset;
    setPassword(user, String(password));
    // Выходим на всех устройствах: старым паролем мог пользоваться кто-то чужой
    const { sessions } = getDb();
    for (const [k, s] of Object.entries(sessions)) if (s.userId === user.id) delete sessions[k];
    persist();
    return send(res, 200, signIn(user));
  }

  return {
    enabled: !!mailer,
    async handle(route, req, res, ip) {
      if (route === 'POST /api/password/forgot') return forgot(req, res, ip);
      if (route === 'POST /api/password/reset') return reset(req, res, ip);
      return false;
    }
  };
}
