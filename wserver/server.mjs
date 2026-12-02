import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { lookup } from 'node:dns/promises';
import { randomBytes, randomInt, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import nodemailer from 'nodemailer';
import { validateAvatar } from './profile-avatar.mjs';
import { createUserStore } from './user-store.mjs';
import { createAuthStore } from './auth-store.mjs';
import { createCollectionStore } from './collection-store.mjs';
import { createDataStore } from './data-store.mjs';
import { createMaterialFiles } from './material-files.mjs';
import { servePublicPage } from './public-page.mjs';

export const userStore = createUserStore();
export const collectionStore = userStore.pool ? createCollectionStore(userStore.pool) : null;
export const dataStore = userStore.pool ? createDataStore(userStore.pool) : null;
export const materialFiles = userStore.pool ? createMaterialFiles(userStore.pool) : null;
const digest = value => createHash('sha256').update(value).digest('hex');
const hash = password => { const salt = randomBytes(16).toString('hex'); return salt + ':' + scryptSync(password, salt, 64).toString('hex'); };
const verify = (password, stored) => { if (typeof stored !== 'string' || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) return false; const [salt, key] = stored.split(':'); return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(key, 'hex')); };
const publicUser = ({ id, name, email, isAdmin, avatar }) => ({ id, name, email, isAdmin: !!isAdmin, avatar: avatar || '' });
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
async function withCatalogSettings(snapshot) {
  const [db, showCatalogTypes] = await Promise.all([snapshot, dataStore.readCatalogTypesVisibility()]);
  return { db: { ...db, showCatalogTypes } };
}
const authStore = createAuthStore(userStore.pool);
const limits = new Map();
const trustLocalProxy = process.env.TRUST_LOCAL_PROXY === 'true';
const trustedProxyHost = process.env.TRUST_PROXY_HOST;
async function clientIp(req) {
  const address = req.socket.remoteAddress?.replace(/^::ffff:(?=\d)/, '');
  const forwarded = req.headers['x-real-ip'];
  if (trustLocalProxy && address === '127.0.0.1' && typeof forwarded === 'string' && isIP(forwarded)) {
    return forwarded;
  }
  if (trustedProxyHost && typeof forwarded === 'string' && isIP(forwarded)) {
    const proxies = await lookup(trustedProxyHost, { all: true }).catch(() => []);
    if (proxies.some(proxy => proxy.address === address)) return forwarded;
  }
  return address;
}

function checkAuthRate(key) {
  const now = Date.now();
  let limit = limits.get(key);
  if (!limit || limit.expires <= now) {
    limit = { count: 0, expires: now + 600000 };
    limits.set(key, limit);
  }
  if (++limit.count > 60) fail(429, 'Слишком много запросов. Попробуйте через 10 минут.');
}
const useMailpit = process.env.SMTP_MAILPIT === 'true';
if (useMailpit && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(process.env.APP_ORIGIN || '')) {
  throw new Error('Mailpit доступен только на локальном HTTP-стенде.');
}
const mailConfigured = () => useMailpit || !!(process.env.SMTP_USER && process.env.SMTP_PASS);
const smtpPort = Number(process.env.SMTP_PORT || 465);
export const mail = nodemailer.createTransport({
  ...(useMailpit
    ? { host: 'mailpit', port: 1025 }
    : { host: process.env.SMTP_HOST || 'smtp.yandex.ru', port: smtpPort, secure: smtpPort === 465,
        requireTLS: smtpPort !== 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }),
  connectionTimeout: 10000,
  socketTimeout: 15000,
});
const cookie = (token, maxAge = 604800) => `sp_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
const tokenFrom = req => /(?:^|; )sp_session=([^;]*)/.exec(req.headers.cookie || '')?.[1];
async function sessionUser(req) {
  const token = tokenFrom(req);
  if (!/^[a-f0-9]{64}$/.test(token || '')) return null;
  const session = await authStore.findSession(digest(token));
  if (!session || session.expires <= Date.now()) return null;
  const user = await userStore.findById(session.userId);
  return user && !user.isBlocked && session.passwordDigest === digest(user.password || '') ? user : null;
}
const appOrigins = new Set(process.env.APP_ORIGIN ? [process.env.APP_ORIGIN] : []);
if (process.env.APP_ORIGIN) {
  const localOrigin = new URL(process.env.APP_ORIGIN);
  if (localOrigin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(localOrigin.hostname)) {
    localOrigin.hostname = localOrigin.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
    appOrigins.add(localOrigin.origin);
  }
}
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, limit] of limits) if (limit.expires <= now) limits.delete(key);
  void authStore.prune(now).catch(error => console.error('Auth cleanup failed:', error.code || 'internal error'));
}, 60000);
cleanup.unref();
const invalidCode = 'Код неверен или истёк. Запросите новый код.';
const invalidGrant = 'Сначала подтвердите код из письма. Если срок истёк, запросите новый код.';

async function startVerification(purpose, email) {
  if (!mailConfigured()) fail(503, 'Отправка писем временно недоступна.');
  const challengeId = randomBytes(32).toString('hex');
  const challengeHash = digest(challengeId);
  const code = String(randomInt(100000, 1000000));
  const shouldSend = await authStore.verification({ purpose, email }, async (row, client) => {
    const user = await userStore.findByEmail(email, client);
    if (purpose === 'register' && user) fail(409, 'Почта уже используется. Войдите в аккаунт.');
    const now = Date.now();
    if (now - row.state.created < 60000) fail(429, 'Повторный код можно запросить через минуту.');
    return {
      save: {
        ...row, challengeHash, grantHash: null, expires: now + 600000,
        state: { created: now, tries: 0, codeHash: digest(challengeId + code), userId: user?.id },
      },
      value: purpose === 'register' || Boolean(user && !user.isBlocked),
    };
  });
  if (shouldSend) {
    const register = purpose === 'register';
    try {
      await mail.sendMail({
        from: useMailpit ? 'karbolit@example.invalid' : process.env.SMTP_FROM || process.env.SMTP_USER, to: email,
        subject: (register ? 'Подтверждение почты' : 'Код восстановления') + ' — Советский пластик',
        text: 'Код для ' + (register ? 'подтверждения почты' : 'восстановления пароля') + ': ' + code +
          '\nКод действует 10 минут. Если вы не запрашивали ' + (register ? 'регистрацию' : 'восстановление') + ', проигнорируйте письмо.',
      });
    } catch {
      await authStore.verification({ purpose, field: 'challengeHash', hash: challengeHash }, row => ({ remove: !!row }));
      fail(502, 'Не удалось отправить письмо. Попробуйте позже.');
    }
  }
  return {
    challengeId,
    message: purpose === 'register' ? 'Код отправлен. Он действует 10 минут.' :
      'Если аккаунт с такой почтой существует, код отправлен. Он действует 10 минут.',
  };
}

async function verifyCode(purpose, body) {
  const challengeId = String(body.challengeId || '');
  const code = String(body.code || '');
  const verificationToken = await authStore.verification(
    { purpose, field: 'challengeHash', hash: digest(challengeId) },
    async (row, client) => {
      if (!row || row.expires <= Date.now() || row.state.tries >= 5) return {};
      row.state.tries += 1;
      if (!/^\d{6}$/.test(code) || row.state.codeHash !== digest(challengeId + code)) return { save: row };
      const user = await userStore.findByEmail(row.email, client);
      if (row.expires <= Date.now() || (purpose === 'reset' && (!user || user.isBlocked || user.id !== row.state.userId))) return {};
      if (purpose === 'register' && user) fail(409, 'Почта уже используется. Войдите в аккаунт.');
      const token = randomBytes(32).toString('hex');
      row.challengeHash = null;
      row.grantHash = digest(token);
      delete row.state.codeHash;
      if (user) row.state.passwordDigest = digest(user.password || '');
      return { save: row, value: token };
    },
  );
  if (!verificationToken) fail(400, invalidCode);
  return {
    verificationToken,
    message: purpose === 'register' ? 'Почта подтверждена. Заполните данные аккаунта.' : 'Код подтверждён. Задайте новый пароль.',
  };
}

async function completeVerification(purpose, body, password) {
  return authStore.verification(
    { purpose, field: 'grantHash', hash: digest(String(body.verificationToken || '')) },
    async (row, client) => {
      if (!row || row.expires <= Date.now()) fail(400, invalidGrant);
      const user = await userStore.findByEmail(row.email, client);
      if (purpose === 'reset' && (!user || user.isBlocked || user.id !== row.state.userId ||
          digest(user.password || '') !== row.state.passwordDigest)) {
        fail(400, 'Подтверждение устарело. Запросите новый код.');
      }
      if (password.length < 8 || password.length > 128) fail(400, 'Пароль должен содержать от 8 до 128 символов.');
      if (purpose === 'reset') {
        if (!(await userStore.setPassword(user.id, hash(password), user.password, client))) {
          fail(400, 'Подтверждение устарело. Запросите новый код.');
        }
        row.grantHash = null;
        row.state = { created: row.state.created };
        return { save: row };
      }
      const name = String(body.name || '').trim();
      if (!name || name.length > 100) fail(400, 'Имя должно содержать от 1 до 100 символов.');
      if (user) fail(409, 'Почта уже используется.');
      const created = await userStore.create({ email: row.email, name, password: hash(password) }, client);
      return { remove: true, value: { user: created, token: await openSession(created, client) } };
    },
  );
}

async function openSession(user, client) {
  const token = randomBytes(32).toString('hex');
  await authStore.saveSession(digest(token), {
    userId: user.id, passwordDigest: digest(user.password || ''), expires: Date.now() + 604800000,
  }, client);
  return token;
}

export const server = createServer(async (req, res) => {
  const reply = (status, data, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(data)); };
  try {
    if(req.headers.origin && req.headers.origin !== `http://${req.headers.host}` && !appOrigins.has(req.headers.origin)) fail(403, 'Недопустимый источник запроса.');
    const path = req.url?.split('?')[0];
    if (/^\/(figurine|article)\/?$/.test(path || '') && await servePublicPage(req, res, dataStore)) return;
    if (path === '/api/account/collection' || path === '/api/account/notes') {
      let body;
      if (req.method === 'POST') {
        const chunks = []; let size = 0;
        for await (const chunk of req) { size += chunk.length; if (size > 32768) fail(413, 'Слишком большая заметка.'); chunks.push(chunk); }
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { fail(400, 'Некорректные данные.'); }
      }
      const user = await sessionUser(req);
      if (!user) fail(401, 'Войдите в аккаунт.');
      if (!collectionStore) fail(503, 'Для коллекции и заметок настройте PostgreSQL.');
      if (req.method === 'GET' && path === '/api/account/collection') return reply(200, { collection: await collectionStore.read(user) });
      if (req.method === 'POST') return reply(200, { collection: await collectionStore[path.endsWith('/notes') ? 'setNote' : 'setFlags'](body, user) });
      fail(405, 'Метод не поддерживается.');
    }
    const uploadRoute = path?.match(/^\/api\/admin\/materials\/(\d+)\/files$/);
    const fileRoute = path?.match(/^\/api\/(admin\/)?material-files\/(\d+)$/);
    if (uploadRoute || fileRoute) {
      if (!materialFiles) fail(503, 'Настройте PostgreSQL для загрузки файлов.');
      if (uploadRoute || fileRoute[1]) {
        const user = await sessionUser(req);
        if (!user) fail(401, 'Войдите в аккаунт.');
        if (!user.isAdmin) fail(403, 'Требуются права администратора.');
        if (uploadRoute && req.method === 'POST') return reply(201, { file: await materialFiles.upload(req, Number(uploadRoute[1]), new URL(req.url, 'http://localhost').searchParams.get('name'), user) });
        if (fileRoute && req.method === 'DELETE') { await materialFiles.remove(Number(fileRoute[2])); return reply(200, { ok: true }); }
      } else if (req.method === 'GET') { await materialFiles.serve(Number(fileRoute[2]), res, !!(await sessionUser(req))?.isAdmin); return; }
      fail(405, 'Метод не поддерживается.');
    }
    if (path === '/api/admin/catalog-settings') {
      const user = await sessionUser(req);
      if (!user) fail(401, 'Войдите в аккаунт.');
      if (!user.isAdmin) fail(403, 'Требуются права администратора.');
      if (req.method !== 'POST') fail(405, 'Метод не поддерживается.');
      if (!dataStore) fail(503, 'Для настройки каталога подключите PostgreSQL.');
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1024) fail(413, 'Слишком большой запрос.');
        chunks.push(chunk);
      }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { fail(400, 'Некорректные данные.'); }
      if (typeof body?.showCatalogTypes !== 'boolean') fail(400, 'Укажите, нужно ли показывать фильтр «Типы».');
      await dataStore.saveCatalogTypesVisibility(body.showCatalogTypes);
      return reply(200, { showCatalogTypes: body.showCatalogTypes });
    }
    if (path === '/api/catalog' || path === '/api/admin/data' || /^\/api\/(photos\/\d+|figures\/\d+\/image|banners\/\d+\/image)$/.test(path || '')) {
      if (!dataStore) fail(503, 'Для данных сайта настройте PostgreSQL в wserver/.env.');
      if (path === '/api/catalog' && req.method === 'GET') return reply(200, await withCatalogSettings(dataStore.snapshot(false)));
      let adminRaw;
      if (path === '/api/admin/data' && req.method === 'POST') {
        const chunks = []; let size = 0;
        for await (const chunk of req) { size += chunk.length; if (size > 30 * 1024 * 1024) fail(413, 'Слишком большой запрос. Загружайте меньше фото за один раз.'); chunks.push(chunk); }
        adminRaw = Buffer.concat(chunks);
      }
      const user = await sessionUser(req);
      if (path === '/api/admin/data') {
        if (!user) fail(401, 'Войдите в аккаунт.');
        if (!user.isAdmin) fail(403, 'Требуются права администратора.');
        if (req.method === 'GET') return reply(200, await withCatalogSettings(dataStore.snapshot(true)));
        if (req.method === 'POST') {
          let body; try { body = JSON.parse(adminRaw.toString('utf8')); } catch { fail(400, 'Некорректные данные.'); }
          const db = await dataStore.save(body?.db, user);
          return reply(200, await withCatalogSettings(db));
        }
      } else if (req.method === 'GET' && path !== '/api/catalog') {
        const isPhoto = path.startsWith('/api/photos/'), isBanner = path.startsWith('/api/banners/');
        const imageId = Number(path.split('/')[3]);
        const photo = await dataStore.image(isPhoto ? 'photo' : isBanner ? 'banner' : 'figure', imageId, new URL(req.url, 'http://localhost').searchParams.get('small') === '1', user?.isAdmin);
        res.writeHead(200, { 'Content-Type': photo.type, 'Content-Length': photo.bytes.length, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
        return res.end(photo.bytes);
      }
      fail(405, 'Метод не поддерживается.');
    }
    if (req.method === 'GET' && path === '/api/auth/avatar') {
      const user = await sessionUser(req);
      if (!user) fail(401, 'Войдите в аккаунт.');
      let bytes;
      try { bytes = await userStore.avatarBytes(user.id); } catch (e) { if (e.code === 'ENOENT') fail(404, 'Аватар не найден.'); throw e; }
      if (!bytes) fail(404, 'Аватар не найден.');
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': bytes.length, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
      return res.end(bytes);
    }
    if (req.method === 'POST' && path === '/api/auth/profile') {
      const chunks = []; let size = 0;
      for await (const chunk of req) { size += chunk.length; if (size > 768 * 1024) fail(413, 'Данные профиля слишком большие.'); chunks.push(chunk); }
      const user = await sessionUser(req);
      if (!user) fail(401, 'Войдите в аккаунт.');
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { fail(400, 'Некорректные данные.'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Некорректные данные профиля.');
      const allowed = ['name', 'avatar', 'ownerId', 'currentPassword', 'newPassword'];
      if ('ownerId' in body && String(body.ownerId) !== String(user.id)) fail(403, 'Аккаунт изменился. Обновите страницу перед сохранением.');
      if (Object.keys(body).some(key => !allowed.includes(key))) fail(400, 'Можно менять только поля собственного профиля.');
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 100) fail(400, 'Имя должно содержать от 1 до 100 символов.');
      validateAvatar(body.avatar);
      let passwordChange;
      if ('currentPassword' in body || 'newPassword' in body) {
        if (typeof body.currentPassword !== 'string' || !body.currentPassword)
          fail(400, 'Введите текущий пароль.');
        if (typeof body.newPassword !== 'string' || body.newPassword.length < 8 || body.newPassword.length > 128)
          fail(400, 'Новый пароль должен содержать от 8 до 128 символов.');
        checkAuthRate(await clientIp(req));
        if (body.currentPassword.length > 128 || !verify(body.currentPassword, user.password))
          fail(400, 'Текущий пароль введён неверно.');
        passwordChange = { previous: user.password, next: hash(body.newPassword) };
      }
      const updateSession = passwordChange && (client =>
        authStore.updateSession(digest(tokenFrom(req)), digest(passwordChange.next), client));
      const updated = await userStore.updateProfile(user.id, { name, avatar: body.avatar, passwordChange }, updateSession);
      return reply(200, { user: publicUser(updated) });
    }
    if(req.method === 'GET' && (path === '/api/auth/me' || path === '/api/auth/admin')) {
      const user = await sessionUser(req);
      if(!user) fail(401, 'Войдите в аккаунт.');
      if(path === '/api/auth/admin' && !user.isAdmin) fail(403, 'Требуются права администратора.');
      return reply(200, { user: publicUser(user) });
    }
    if(req.method !== 'POST') fail(404, 'Адрес не найден.');
    if (![
      '/api/auth/logout', '/api/auth/login', '/api/auth/register', '/api/auth/register/start',
      '/api/auth/register/verify', '/api/auth/forgot', '/api/auth/reset', '/api/auth/reset/verify',
    ].includes(path)) fail(404, 'Адрес не найден.');
    checkAuthRate(await clientIp(req));
    let raw = ''; for await (const chunk of req) { raw += chunk; if(Buffer.byteLength(raw) > 16384) fail(413, 'Слишком большой запрос.'); }
    let body; try { body = JSON.parse(raw || '{}'); } catch { fail(400, 'Некорректные данные.'); }
    if (path === '/api/auth/logout') {
      const token = tokenFrom(req);
      if (token) await authStore.deleteSession(digest(token));
      return reply(200, {}, { 'Set-Cookie': cookie('', 0) });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Некорректные данные.');
    if (path === '/api/auth/register/verify' || path === '/api/auth/reset/verify') {
      return reply(200, await verifyCode(path.split('/')[3], body));
    }
    const password = String(body.password || '');
    if (path === '/api/auth/register' || path === '/api/auth/reset') {
      const result = await completeVerification(path.split('/')[3], body, password);
      if (path === '/api/auth/reset') return reply(200, { message: 'Пароль изменён. Войдите с новым паролем.' });
      return reply(200, { user: publicUser(result.user) }, { 'Set-Cookie': cookie(result.token) });
    }
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) fail(400, 'Проверьте электронную почту.');
    if (path === '/api/auth/forgot' || path === '/api/auth/register/start') {
      return reply(200, await startVerification(path.endsWith('/start') ? 'register' : 'reset', email));
    }
    if (password.length < 8 || password.length > 128) fail(400, 'Пароль должен содержать от 8 до 128 символов.');
    const user = await userStore.findByEmail(email);
    if (!user || !verify(password, user.password)) fail(401, 'Неверная почта или пароль.');
    if (user.isBlocked) fail(403, 'Аккаунт заблокирован администратором.');
    const token = await openSession(user);
    reply(200, { user: publicUser(user) }, { 'Set-Cookie': cookie(token) });
  } catch(e) { if(!e.status) console.error('API request failed:', e.code || 'internal error'); if (!res.headersSent) reply(e.status || 500, { message: e.status ? e.message : 'Ошибка сервера. Попробуйте позже.' }); else res.destroy(); }
});
server.requestTimeout = 30 * 60 * 1000;
server.on('close', () => { clearInterval(cleanup); void userStore.close(); });
if(process.env.NODE_ENV !== 'test') {
  try {
    await userStore.check();
    server.listen(Number(process.env.AUTH_PORT || 3001), process.env.AUTH_HOST || '127.0.0.1', () => console.log(`Auth API: http://127.0.0.1:${process.env.AUTH_PORT || 3001} (${userStore.kind})`));
  } catch (e) {
    console.error('Не удалось подключить хранилище пользователей:', e.code === 'STORAGE_MIGRATION_REQUIRED' ? e.message : e.code || 'connection error');
    await userStore.close(); process.exitCode = 1;
  }
}
