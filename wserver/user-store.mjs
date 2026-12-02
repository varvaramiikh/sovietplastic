import pg from 'pg';
import { avatarBytes as testAvatarBytes, changeAvatar, withAvatar } from './profile-avatar.mjs';
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID } from 'node:crypto';

const conflict = () => { throw Object.assign(new Error('Почта уже используется.'), { status: 409 }); };
function verifyProfileOwner(user, blocked, passwordChange) {
  if (!user || blocked) throw Object.assign(new Error('Войдите в аккаунт.'), { status: 401 });
  if (passwordChange && user.password !== passwordChange.previous)
    throw Object.assign(new Error('Пароль уже изменился. Войдите заново.'), { status: 409 });
}
const normalize = row => row && ({
  id: row.id, name: row.name, email: row.email,
  password: row.password, isAdmin: !!row.is_admin,
  isBlocked: !!row.is_blocked,
  avatar: row.avatar_version ? `/api/auth/avatar?v=${row.id}-${row.avatar_version}` : '',
});

export function createUserStore() {
  if (process.env.DB_HOST) {
    const pool = new pg.Pool({
      host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
      max: 5, connectionTimeoutMillis: 5000,
    });
    pool.on('error', e => console.error('PostgreSQL connection error:', e.code || 'connection closed'));
    const userQuery = `SELECT u.id,u.name,u.email,u.password,u.is_admin,u.is_blocked,a.version AS avatar_version
      FROM public.users u LEFT JOIN public.user_avatar a ON a.user_id=u.id`;
    return {
      kind: 'postgres',
      pool,
      async findById(id) { return normalize((await pool.query(userQuery + ' WHERE u.id=$1', [id])).rows[0]); },
      async findByEmail(email, db = pool) { return normalize((await db.query(userQuery + ' WHERE lower(u.email)=$1 ORDER BY u.id LIMIT 1', [email])).rows[0]); },
      async avatarBytes(id) { return (await pool.query('SELECT image FROM public.user_avatar WHERE user_id=$1', [id])).rows[0]?.image; },
      async create({ name, email, password }, client) {
        // Registration consumes the verification grant in the same transaction.
        await client.query('LOCK TABLE public.users IN SHARE ROW EXCLUSIVE MODE');
        if ((await client.query('SELECT 1 FROM public.users WHERE lower(email)=lower($1)', [email])).rowCount) conflict();
        const legacy = (await client.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='default_currency') AS present")).rows[0].present;
        const result = await client.query(
          `INSERT INTO public.users (name,email,password,is_admin,create_date,modify_date${legacy ? ',default_currency' : ''}) VALUES ($1,$2,$3,false,now(),now()${legacy ? ',0' : ''}) RETURNING *`,
          [name, email, password],
        );
        return normalize(result.rows[0]);
      },
      async updateProfile(id, { name, avatar, passwordChange }, updateSession) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const actor = (await client.query('SELECT * FROM public.users WHERE id=$1 FOR UPDATE', [id])).rows[0];
          verifyProfileOwner(actor, actor?.is_blocked, passwordChange);
          await client.query(
            'UPDATE public.users SET name=$1,modify_date=now(),modified_by=$2,password=COALESCE($4,password) WHERE id=$3',
            [name, String(id), id, passwordChange?.next ?? null],
          );
          if (avatar === '') {
            await client.query('DELETE FROM public.user_avatar WHERE user_id=$1', [id]);
          } else if (avatar !== undefined) {
            const bytes = Buffer.from(avatar.slice(avatar.indexOf(',') + 1), 'base64');
            await client.query(
              `INSERT INTO public.user_avatar (user_id,version,image) VALUES ($1,$2,$3)
               ON CONFLICT (user_id) DO UPDATE SET version=EXCLUDED.version,image=EXCLUDED.image`,
              [id, randomUUID(), bytes],
            );
          }
          const user = normalize((await client.query(userQuery + ' WHERE u.id=$1', [id])).rows[0]);
          await updateSession?.(client);
          await client.query('COMMIT');
          return user;
        } catch (e) {
          await client.query('ROLLBACK');
          throw e;
        } finally { client.release(); }
      },
      async setPassword(id, password, previousPassword, db = pool) {
        const result = await db.query(
          'UPDATE public.users SET password=$1,modify_date=now() WHERE id=$2 AND password IS NOT DISTINCT FROM $3 AND is_blocked IS NOT TRUE',
          [password, id, previousPassword ?? null],
        );
        return result.rowCount === 1;
      },
      async check() {
        const { rows } = await pool.query(`SELECT to_regclass('public.user_avatar') IS NOT NULL
          AND to_regclass('public.user_collection_flag') IS NOT NULL
          AND to_regclass('public.material_asset_chunk') IS NOT NULL AS ready,
          to_regclass('public.auth_session') IS NOT NULL
          AND to_regclass('public.auth_verification') IS NOT NULL AS auth_ready`);
        if (!rows[0].ready)
          throw Object.assign(new Error('Подключите базу с таблицами профиля и отметок коллекции.'), { code: 'STORAGE_MIGRATION_REQUIRED' });
        if (!rows[0].auth_ready)
          throw Object.assign(new Error('Выполните миграцию database/migrations/001-auth-state.sql.'), { code: 'STORAGE_MIGRATION_REQUIRED' });
        await pool.query(userQuery + ' LIMIT 0');
      },
      async close() { await pool.end(); },
    };
  }
  if (process.env.NODE_ENV !== 'test')
    throw new Error('Укажите настройки PostgreSQL в wserver/.env.');
  const dir = process.env.AUTH_DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const file = dir + '/users.json';
  const read = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
  const save = users => { writeFileSync(file + '.tmp', JSON.stringify(users), { mode: 0o600 }); renameSync(file + '.tmp', file); };
  const profileUpdates = new Map();
  return {
    kind: 'json',
    avatarBytes: testAvatarBytes,
    async findById(id) { return withAvatar(read().find(u => u.id === id)); },
    async findByEmail(email) { return withAvatar(read().find(u => String(u.email || '').toLowerCase() === email)); },
    async create(data) {
      const users = read();
      if (users.some(u => String(u.email || '').toLowerCase() === data.email)) conflict();
      const user = { ...data, id: randomBytes(16).toString('hex'), isAdmin: false };
      users.push(user); save(users); return user;
    },
    async updateProfile(id, { name, avatar, passwordChange }, updateSession) {
      const previous = profileUpdates.get(id) || Promise.resolve();
      const update = previous.catch(() => {}).then(async () => {
        const owner = read().find(u => u.id === id);
        verifyProfileOwner(owner, owner?.isBlocked, passwordChange);
        const undo = await changeAvatar(id, avatar);
        let user;
        try {
          const users = read();
          user = users.find(u => u.id === id);
          verifyProfileOwner(user, user?.isBlocked, passwordChange);
          user.name = name;
          if (passwordChange) user.password = passwordChange.next;
          save(users);
          await updateSession?.();
        } catch (e) {
          await undo();
          throw e;
        }
        return withAvatar(user);
      });
      profileUpdates.set(id, update);
      try { return await update; }
      finally { if (profileUpdates.get(id) === update) profileUpdates.delete(id); }
    },
    async setPassword(id, password, previousPassword) {
      const users = read(), user = users.find(u => u.id === id);
      if (!user || user.isBlocked || user.password !== previousPassword) return false;
      user.password = password;
      save(users);
      return true;
    },
    async check() {}, async close() {},
  };
}
