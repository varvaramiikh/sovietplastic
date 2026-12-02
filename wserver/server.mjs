import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { lookup } from 'node:dns/promises';
import { randomBytes, randomInt, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import nodemailer from 'nodemailer';
import { validateAvatar } from './profile-avatar.mjs';
import { createUserStore } from './user-store.mjs';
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
const sessions = new Map(), codes = new Map(), grants = new Map(), limits = new Map();
const trustLocalProxy = process.env.TRUST_LOCAL_PROXY === 'true';
const trustedProxyHost = process.env.TRUST_PROXY_HOST;
async function clientIp(req) {
  const address = req.socket.remoteAddress;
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
const configured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);
export const mail = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.yandex.ru', port: Number(process.env.SMTP_PORT || 465), secure: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }, connectionTimeout: 10000, socketTimeout: 15000 });
const cookie = token => `sp_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
const tokenFrom = req => /(?:^|; )sp_session=([^;]*)/.exec(req.headers.cookie || '')?.[1];
async function sessionUser(req) {
  const session = sessions.get(digest(tokenFrom(req) || ''));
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
setInterval(() => { const now = Date.now(); for(const map of [sessions, codes, grants, limits]) for(const [key,value] of map) if(value.expires < now) map.delete(key); }, 60000).unref();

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
      const updated = await userStore.updateProfile(user.id, { name, avatar: body.avatar, passwordChange });
      if (passwordChange) {
        const session = sessions.get(digest(tokenFrom(req) || ''));
        if (session) session.passwordDigest = digest(updated.password);
      }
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
    if(path === '/api/auth/logout') { sessions.delete(digest(tokenFrom(req) || '')); return reply(200, {}, { 'Set-Cookie': 'sp_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' }); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Некорректные данные.');
    if (['/api/auth/register/verify', '/api/auth/reset/verify'].includes(path)) {
      const purpose = path.includes('/register/') ? 'register' : 'reset';
      const entry = codes.get(String(body.challengeId || ''));
      if (!entry || entry.purpose !== purpose || entry.used || entry.expires <= Date.now() || ++entry.tries > 5 || !/^\d{6}$/.test(String(body.code || '')) || entry.hash !== digest(String(body.code)))
        fail(400, 'Код неверен или истёк. Запросите новый код.');
      const current = await userStore.findByEmail(entry.email);
      if (entry.used || entry.expires <= Date.now()) fail(400, 'Код уже использован или истёк.');
      if (purpose === 'reset' && (!current || current.isBlocked || current.id !== entry.userId)) fail(400, 'Код неверен или истёк. Запросите новый код.');
      if (purpose === 'register' && current) fail(409, 'Почта уже используется. Войдите в аккаунт.');
      entry.used = true;
      const verificationToken = randomBytes(32).toString('hex');
      grants.set(digest(verificationToken), { purpose, email: entry.email, userId: current?.id, passwordDigest: current ? digest(current.password || '') : null, expires: entry.expires, busy: false });
      return reply(200, { verificationToken, message: purpose === 'register' ? 'Почта подтверждена. Заполните данные аккаунта.' : 'Код подтверждён. Задайте новый пароль.' });
    }
    const completion = ['/api/auth/register', '/api/auth/reset'].includes(path);
    const grantKey = digest(String(body.verificationToken || ''));
    const grant = completion ? grants.get(grantKey) : null;
    if (completion && (!grant || grant.purpose !== (path.endsWith('/register') ? 'register' : 'reset') || grant.expires <= Date.now() || grant.busy)) fail(400, 'Сначала подтвердите код из письма. Если срок истёк, запросите новый код.');
    const email = completion ? grant.email : String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if(!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) fail(400, 'Проверьте электронную почту.');
    let user = await userStore.findByEmail(email);
    if(path === '/api/auth/forgot' || path === '/api/auth/register/start') {
      if(!configured()) fail(503, 'Отправка писем ещё не настроена.');
      const purpose = path.endsWith('/start') ? 'register' : 'reset';
      if (purpose === 'register' && user) fail(409, 'Почта уже используется. Войдите в аккаунт.');
      const previous = [...codes.values()].find(entry => entry.email === email && entry.purpose === purpose && Date.now() - entry.created < 60000);
      if(previous) fail(429, 'Повторный код можно запросить через минуту.');
      for (const [id, entry] of codes) if (entry.email === email && entry.purpose === purpose) codes.delete(id);
      for (const [id, entry] of grants) if (entry.email === email && entry.purpose === purpose) grants.delete(id);
      const code = String(randomInt(100000, 1000000));
      const challengeId = randomBytes(32).toString('hex');
      const entry = { purpose, email, userId: user?.id, hash: digest(code), created: Date.now(), expires: Date.now() + 600000, tries: 0, used: false };
      codes.set(challengeId, entry);
      if(purpose === 'register' || (user && !user.isBlocked)) {
        const action = purpose === 'register' ? 'подтверждения почты' : 'восстановления пароля';
        try { await mail.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: email, subject: `${purpose === 'register' ? 'Подтверждение почты' : 'Код восстановления'} — Советский пластик`, text: `Код для ${action}: ${code}\nКод действует 10 минут. Если вы не запрашивали ${purpose === 'register' ? 'регистрацию' : 'восстановление'}, проигнорируйте письмо.` }); }
        catch { codes.delete(challengeId); fail(502, 'Не удалось отправить письмо. Попробуйте позже.'); }
      }
      return reply(200, { challengeId, message: purpose === 'register' ? 'Код отправлен. Он действует 10 минут.' : 'Если аккаунт с такой почтой существует, код отправлен. Он действует 10 минут.' });
    }
    if(path === '/api/auth/reset') {
      if (!user || user.isBlocked || user.id !== grant.userId || digest(user.password || '') !== grant.passwordDigest) fail(400, 'Подтверждение устарело. Запросите новый код.');
      if(password.length < 8 || password.length > 128) fail(400, 'Пароль должен содержать от 8 до 128 символов.');
      if (grant.busy || grants.get(grantKey) !== grant) fail(400, 'Подтверждение уже используется.');
      grant.busy = true;
      try {
        if (!(await userStore.setPassword(user.id, hash(password), user.password)))
          fail(400, 'Подтверждение устарело. Запросите новый код.');
        grants.delete(grantKey);
      }
      finally { grant.busy = false; }
      for(const [token, session] of sessions) if(session.userId === user.id) sessions.delete(token);
      return reply(200, { message: 'Пароль изменён. Войдите с новым паролем.' });
    }
    if(password.length < 8 || password.length > 128) fail(400, 'Пароль должен содержать от 8 до 128 символов.');
    if(path.endsWith('/register')) {
      const name = String(body.name || '').trim();
      if (!name || name.length > 100) fail(400, 'Имя должно содержать от 1 до 100 символов.');
      if(user) fail(409, 'Почта уже используется.');
      if (grant.busy || grants.get(grantKey) !== grant) fail(400, 'Подтверждение уже используется.');
      grant.busy = true;
      try { user = await userStore.create({ email, name, password: hash(password) }); grants.delete(grantKey); }
      finally { grant.busy = false; }
    } else if(!user || !verify(password, user.password)) fail(401, 'Неверная почта или пароль.');
    if(user.isBlocked) fail(403, 'Аккаунт заблокирован администратором.');
    const token = randomBytes(32).toString('hex'); sessions.set(digest(token), { userId: user.id, passwordDigest: digest(user.password || ''), expires: Date.now() + 604800000 });
    reply(200, { user: publicUser(user) }, { 'Set-Cookie': cookie(token) });
  } catch(e) { if(!e.status) console.error('API request failed:', e.code || 'internal error'); if (!res.headersSent) reply(e.status || 500, { message: e.status ? e.message : 'Ошибка сервера. Попробуйте позже.' }); else res.destroy(); }
});
server.requestTimeout = 30 * 60 * 1000;
server.on('close', () => { void userStore.close(); });
if(process.env.NODE_ENV !== 'test') {
  try {
    await userStore.check();
    server.listen(Number(process.env.AUTH_PORT || 3001), process.env.AUTH_HOST || '127.0.0.1', () => console.log(`Auth API: http://127.0.0.1:${process.env.AUTH_PORT || 3001} (${userStore.kind})`));
  } catch (e) {
    console.error('Не удалось подключить хранилище пользователей:', e.code === 'STORAGE_MIGRATION_REQUIRED' ? e.message : e.code || 'connection error');
    await userStore.close(); process.exitCode = 1;
  }
}
