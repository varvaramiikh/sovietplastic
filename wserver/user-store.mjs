import pg from 'pg';
import { changeAvatar, withAvatar } from './profile-avatar.mjs';
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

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

});

export function createUserStore() {
  if (process.env.DB_HOST) {
    const pool = new pg.Pool({
      host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
      max: 5, connectionTimeoutMillis: 5000,
    });
    pool.on('error', e => console.error('PostgreSQL connection error:', e.code || 'connection closed'));
    return {
      kind: 'postgres',
      pool,
      async findById(id) { return withAvatar(normalize((await pool.query('SELECT * FROM public.users WHERE id=$1', [id])).rows[0])); },
      async findByEmail(email) { return withAvatar(normalize((await pool.query('SELECT * FROM public.users WHERE lower(email)=$1 ORDER BY id LIMIT 1', [email])).rows[0])); },
      async create({ name, email, password }) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          await client.query('LOCK TABLE public.users IN SHARE ROW EXCLUSIVE MODE');
          if ((await client.query('SELECT 1 FROM public.users WHERE lower(email)=lower($1)', [email])).rowCount) conflict();
          const legacy = (await client.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='default_currency') AS present")).rows[0].present;
          const result = await client.query(
            `INSERT INTO public.users (name,email,password,is_admin,create_date,modify_date${legacy ? ',default_currency' : ''}) VALUES ($1,$2,$3,false,now(),now()${legacy ? ',0' : ''}) RETURNING *`,
            [name, email, password],
          );
          await client.query('COMMIT');
          return normalize(result.rows[0]);
        } catch (e) { await client.query('ROLLBACK'); throw e; }
        finally { client.release(); }
      },
      async updateProfile(id, { name, avatar, passwordChange }) {
        const client = await pool.connect();
        let undoAvatar;
        try {
          await client.query('BEGIN');
          const actor = (await client.query('SELECT * FROM public.users WHERE id=$1 FOR UPDATE', [id])).rows[0];
          verifyProfileOwner(actor, actor?.is_blocked, passwordChange);
          const result = await client.query(
            'UPDATE public.users SET name=$1,modify_date=now(),modified_by=$2,password=COALESCE($4,password) WHERE id=$3 RETURNING *',
            [name, String(id), id, passwordChange?.next ?? null],
          );
          undoAvatar = await changeAvatar(id, avatar);
          await client.query('COMMIT');
          return withAvatar(normalize(result.rows[0]));
        } catch (e) {
          await client.query('ROLLBACK');
          if (undoAvatar) await undoAvatar();
          throw e;
        } finally { client.release(); }
      },
      async setPassword(id, password, previousPassword) {
        const result = await pool.query(
          'UPDATE public.users SET password=$1,modify_date=now() WHERE id=$2 AND password IS NOT DISTINCT FROM $3 AND is_blocked IS NOT TRUE',
          [password, id, previousPassword ?? null],
        );
        return result.rowCount === 1;
      },
      async check() { await pool.query('SELECT id,email,password,is_admin FROM public.users LIMIT 0'); },
      async close() { await pool.end(); },
    };
  }
  const dir = process.env.AUTH_DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const file = dir + '/users.json';
  const read = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
  const save = users => { writeFileSync(file + '.tmp', JSON.stringify(users), { mode: 0o600 }); renameSync(file + '.tmp', file); };
  const profileUpdates = new Map();
  return {
    kind: 'json',
    async findById(id) { return withAvatar(read().find(u => u.id === id)); },
    async findByEmail(email) { return withAvatar(read().find(u => String(u.email || '').toLowerCase() === email)); },
    async create(data) {
      const users = read();
      if (users.some(u => String(u.email || '').toLowerCase() === data.email)) conflict();
      const user = { ...data, id: randomBytes(16).toString('hex'), isAdmin: false };
      users.push(user); save(users); return user;
    },
    async updateProfile(id, { name, avatar, passwordChange }) {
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
