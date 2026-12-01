import { test } from 'node:test';
import { registerTestAccount } from './test-email.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { randomBytes } from 'node:crypto';

test('Own profile: persistence, duplicates, roles, identity and private avatars', async () => {
  process.env.NODE_ENV = 'test';
  const directory = mkdtempSync(join(tmpdir(), 'karbolit-profile-'));
  process.env.AUTH_DATA_DIR = join(directory, 'users');
  process.env.UPLOADS_DIR = join(directory, 'uploads');
  const { server, userStore, mail } = await import('./server.mjs');
  const suffix = randomBytes(6).toString('hex');
  const password = 'Test_Profile1234!';
  const accounts = ['A', 'B'].map((role) => ({
    login: `TEST_P_${suffix}_${role}`,
    name: `TEST_ Profile ${role}`,
    email: `test_p_${suffix}_${role.toLowerCase()}@example.invalid`,
    password,
  }));
  const ids = [];
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, cookie) => {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return {
      status: response.status,
      data: response.headers.get('content-type')?.includes('json')
        ? await response.json()
        : Buffer.from(await response.arrayBuffer()),
      cookie: response.headers.get('set-cookie')?.split(';')[0],
      headers: response.headers,
    };
  };
  try {
    const a = await registerTestAccount(base, accounts[0], mail);
    const b = await registerTestAccount(base, accounts[1], mail);
    assert.equal(a.status, 200);
    ids.push(a.data.user.id);
    assert.equal(b.status, 200);
    ids.push(b.data.user.id);
    let cookie = a.cookie;
    const profile = { name: 'TEST_ Новое имя' };
    assert.equal((await call('/api/auth/profile', profile)).status, 401);
    assert.equal((await call('/api/auth/profile', { ...profile, ownerId: ids[1] }, cookie)).status, 403);
    const originalA = await userStore.findById(ids[0]);
    const originalB = await userStore.findById(ids[1]);
    const updated = await call(
      '/api/auth/profile',
      { ...profile, name: '  ' + profile.name + '  ' },
      cookie,
    );
    assert.equal(updated.status, 200, JSON.stringify(updated.data));
    assert.equal(updated.data.user.name, profile.name);
    assert.equal(updated.data.user.email, accounts[0].email);
    assert.equal(updated.data.user.login, undefined);
    assert.equal(updated.data.user.currency, undefined);
    assert.equal(updated.data.user.isAdmin, false);
    assert.equal(updated.data.user.password, undefined);
    assert.equal((await userStore.findById(ids[0])).password, originalA.password);
    assert.deepEqual(await userStore.findById(ids[1]), originalB);
    const reread = await call('/api/auth/me', undefined, cookie);
    assert.equal(reread.data.user.name, profile.name);
    assert.equal(reread.data.user.email, accounts[0].email);
    await call('/api/auth/logout', {}, cookie);
    const signed = await call('/api/auth/login', { email: accounts[0].email, password });
    assert.equal(signed.status, 200);
    cookie = signed.cookie;
    assert.equal(signed.data.user.name, profile.name);
    for (const extra of [
      { id: ids[1] },
      { userId: ids[1] },
      { isAdmin: true },
      { isBlocked: false },
      { password: 'Overwrite1234!' },
    ])
      assert.equal((await call('/api/auth/profile', { ...profile, ...extra }, cookie)).status, 400);
    for (const bad of [
      { name: '' },
      { name: ' '.repeat(10) },
      { name: 'a'.repeat(101) },
      { login: 'я' },
      { login: 'a'.repeat(41) },
      { email: 'bad' },
      { currency: 'BTC' },
      { avatar: 'data:image/svg+xml;base64,PHN2Zz4=' },
      { avatar: null },
    ])
      assert.equal((await call('/api/auth/profile', { ...profile, ...bad }, cookie)).status, 400, JSON.stringify(bad));
    assert.equal((await userStore.findById(ids[0])).name, profile.name);
    const jpeg = readFileSync(new URL('./fixtures/profile-avatar.jpg', import.meta.url));
    const withImage = await call(
      '/api/auth/profile',
      { ...profile, avatar: 'data:image/jpeg;base64,' + jpeg.toString('base64') },
      cookie,
    );
    assert.equal(withImage.status, 200, JSON.stringify(withImage.data));
    assert.match(withImage.data.user.avatar, /^\/api\/auth\/avatar\?v=/);
    assert.deepEqual((await call(withImage.data.user.avatar, undefined, cookie)).data, jpeg);
    assert.equal((await call(withImage.data.user.avatar)).status, 401);
    assert.equal(
      (await call(withImage.data.user.avatar, undefined, b.cookie)).status,
      404,
      'Other account cannot read this avatar through its URL',
    );
    assert.equal((await call('/api/auth/profile', { ...profile, name: 'TEST_ Edited again' }, cookie)).status, 200);
    assert.deepEqual(
      (await call('/api/auth/avatar', undefined, cookie)).data,
      jpeg,
      'Ordinary profile edit keeps the avatar',
    );
    assert.equal(
      (await call('/api/auth/profile', { ...profile, email: accounts[1].email, avatar: '' }, cookie)).status,
      400,
    );
    assert.deepEqual(
      (await call('/api/auth/avatar', undefined, cookie)).data,
      jpeg,
      'Conflicting save leaves the avatar intact',
    );
    const current = (await call('/api/auth/me', undefined, cookie)).data.user;
    await call('/api/auth/logout', {}, cookie);
    const again = await call('/api/auth/login', { email: current.email, password });
    assert.equal(again.status, 200);
    assert.ok(again.data.user.avatar);
    assert.deepEqual(
      (await call(again.data.user.avatar, undefined, again.cookie)).data,
      jpeg,
      'Avatar survives logout and login',
    );
    const cleared = await call(
      '/api/auth/profile',
      { name: current.name, avatar: '' },
      again.cookie,
    );
    assert.equal(cleared.status, 200);
    assert.equal(cleared.data.user.avatar, '');
    assert.equal((await call('/api/auth/avatar', undefined, again.cookie)).status, 404);

    const otherSession = await call('/api/auth/login', { email: current.email, password });
    assert.equal(otherSession.status, 200);
    const newPassword = 'Test_ProfileNew1234!';
    const changedProfile = { name: 'TEST_ Password change', newPassword };
    assert.equal((await call('/api/auth/profile', changedProfile, again.cookie)).status, 400);
    assert.equal(
      (await call('/api/auth/profile', { ...changedProfile, currentPassword: 'Incorrect123!' }, again.cookie)).status,
      400,
    );
    assert.equal((await call('/api/auth/me', undefined, again.cookie)).data.user.name, current.name);
    assert.equal((await userStore.findById(ids[0])).password, originalA.password);

    const changed = await call('/api/auth/profile', { ...changedProfile, currentPassword: password }, again.cookie);
    assert.equal(changed.status, 200, JSON.stringify(changed.data));
    assert.equal(changed.data.user.name, changedProfile.name);
    assert.equal(changed.data.user.password, undefined);
    assert.equal((await call('/api/auth/me', undefined, again.cookie)).status, 200);
    assert.equal((await call('/api/auth/me', undefined, otherSession.cookie)).status, 401);
    assert.equal((await call('/api/auth/login', { email: current.email, password })).status, 401);
    assert.equal((await call('/api/auth/login', { email: current.email, password: newPassword })).status, 200);
  } finally {
    if (userStore.pool && ids.length)
      await userStore.pool.query('DELETE FROM public.users WHERE id=ANY($1::int[])', [ids]);
    await new Promise((done) => server.close(done));
    if (!resolve(directory).startsWith(resolve(tmpdir()) + sep + 'karbolit-profile-'))
      throw new Error('Unexpected fixture path');
    rmSync(directory, { recursive: true, force: true });
  }
});
