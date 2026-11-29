import { test } from 'node:test';
import { registerTestAccount } from './test-email.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import pg from 'pg';

test('PostgreSQL accounts: login, roles, session, registration and logout', { skip: !process.env.DB_HOST }, async () => {
  process.env.NODE_ENV = 'test';
  const { server, mail } = await import('./server.mjs');
  const pool = new pg.Pool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
  const credentials = readFileSync(new URL('../database/import/prototype-accounts.txt', import.meta.url), 'utf8');
  const account = login => {
    const block = credentials.split(/\r?\n\r?\n/).find(b => b.split(/\r?\n/).includes('Логин: ' + login));
    assert.ok(block, 'Local test account credentials are required');
    return { email: block.match(/^Почта: (.+)$/m)[1], password: block.match(/^Пароль: (.+)$/m)[1] };
  };
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/auth/`;
  const call = async (path, body, cookie) => {
    const response = await fetch(url + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  };
  const suffix = randomBytes(8).toString('hex');
  const temporary = { login: 'TEST_' + suffix, name: 'TEST_ Temporary integration test', email: `test_${suffix}@example.invalid`, password: randomBytes(20).toString('hex'), isAdmin: true };
  try {
    assert.equal((await call('me')).status, 401);
    assert.equal((await call('admin')).status, 401);
    const ordinary = account('user_demo'), admin = account('admin_demo');
    assert.equal((await call('login', { ...ordinary, password: 'WrongPassword123' })).status, 401);
    const signed = await call('login', { ...ordinary, email: ordinary.email.toUpperCase(), isAdmin: true });
    assert.equal(signed.status, 200);
    assert.equal(signed.data.user.isAdmin, false);
    assert.equal(signed.data.user.password, undefined);
    assert.equal((await call('me', undefined, signed.cookie)).data.user.isAdmin, false);
    assert.equal((await call('admin', undefined, signed.cookie)).status, 403);
    const privileged = await call('login', admin);
    assert.equal(privileged.status, 200);
    assert.equal(privileged.data.user.isAdmin, true);
    assert.equal((await call('admin', undefined, privileged.cookie)).status, 200);
    assert.equal((await call('logout', {}, signed.cookie)).status, 200);
    assert.equal((await call('me', undefined, signed.cookie)).status, 401);
    assert.equal((await call('register', { ...ordinary, login: 'different_login', name: 'Duplicate' })).status, 400);
    const created = await registerTestAccount(url.replace(/\/api\/auth\/$/, ''), temporary, mail);
    assert.equal(created.status, 200);
    assert.equal(created.data.user.isAdmin, false, 'Registration cannot grant administrator rights');
    const stored = (await pool.query('SELECT password,is_admin FROM public.users WHERE id=$1', [created.data.user.id])).rows[0];
    assert.equal(stored.is_admin, false);
    assert.notEqual(stored.password, temporary.password);
    assert.match(stored.password, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
    assert.equal((await call('login', temporary)).status, 200);
    const duplicates = await Promise.all([call('register', temporary), call('register', temporary)]);
    assert.deepEqual(duplicates.map(r => r.status), [400, 400]);
    await pool.query('UPDATE public.users SET password=NULL WHERE id=$1', [created.data.user.id]);
    assert.equal((await call('login', temporary)).status, 401, 'Missing legacy passwords fail cleanly');
    assert.equal((await call('me', undefined, created.cookie)).status, 401, 'Password changes invalidate existing sessions');
    await call('logout', {}, privileged.cookie);
  } finally {
    await pool.query('DELETE FROM public.users WHERE email=$1', [temporary.email]);
    await pool.end();
    await new Promise(resolve => server.close(resolve));
  }
});
