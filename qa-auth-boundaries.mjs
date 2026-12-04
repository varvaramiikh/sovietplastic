import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, sep, join } from 'node:path';
process.env.NODE_ENV = 'test';
delete process.env.DB_HOST;
process.env.SMTP_USER = 'TEST_mail@example.invalid';
process.env.SMTP_PASS = 'TEST_only';
const dir = mkdtempSync(join(tmpdir(), 'karbolit-qa-auth-'));
process.env.AUTH_DATA_DIR = dir;
const { server, mail } = await import('./wserver/server.mjs');
let sent;
mail.sendMail = async (m) => {
  sent = m;
  return {};
};
const realNow = Date.now,
  base = Date.now();
let offset = 0;
Date.now = () => base + offset;
const results = [];
const rec = (id, status, detail) => {
  results.push({ id, status, detail });
  console.log(id + ' ' + status);
};
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port;
const request = async (path, data, cookie) => {
  const r = await fetch(url + '/api/auth/' + path, {
    method: data ? 'POST' : 'GET',
    headers: { ...(data ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: data ? JSON.stringify(data) : undefined,
  });
  return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
};
async function test(id, fn) {
  try {
    await fn();
    rec(id, 'пройден');
  } catch (e) {
    rec(id, 'ошибка', e.message);
  }
}
try {
  const account = {
    email: 'TEST_AUTH@example.invalid',
    login: 'TEST_AUTH',
    name: 'TEST_ Кириллица',
    password: 'TestAuth1234!',
  };
  let cookie;
  await test('AUTH-BOUNDARIES', async () => {
    for (const body of [
      { ...account, password: '1234567' },
      { ...account, password: 'a'.repeat(129) },
      { ...account, login: 'я' },
      { ...account, login: 'a'.repeat(41) },
      { ...account, name: '   ' },
    ])
      assert.equal((await request('register', body)).status, 400);
    const r = await request('register', { ...account, email: '  ' + account.email + '  ' });
    assert.equal(r.status, 200);
    cookie = r.cookie;
    assert.equal(r.data.user.isAdmin, false);
    assert.equal((await request('register', { ...account, email: 'other@example.invalid' })).status, 409);
  });
  await test('SESSION-7-DAYS', async () => {
    offset = 8 * 86400000;
    assert.equal((await request('me', undefined, cookie)).status, 401);
    offset = 0;
  });
  await test('RESET-EXPIRED', async () => {
    assert.equal((await request('forgot', { email: account.email })).status, 200);
    const code = sent.text.match(/\d{6}/)[0];
    offset = 11 * 60000;
    assert.equal((await request('reset', { email: account.email, code, password: 'NewAuth1234!' })).status, 400);
  });
  await test('RESET-ATTEMPTS', async () => {
    offset = 12 * 60000;
    assert.equal((await request('forgot', { email: account.email })).status, 200);
    const code = sent.text.match(/\d{6}/)[0];
    for (let n = 0; n < 6; n++)
      assert.equal(
        (await request('reset', { email: account.email, code: '000000', password: 'NewAuth1234!' })).status,
        400,
      );
    assert.equal((await request('reset', { email: account.email, code, password: 'NewAuth1234!' })).status, 400);
  });
  await test('RESET-REUSE', async () => {
    offset = 14 * 60000;
    assert.equal((await request('forgot', { email: account.email })).status, 200);
    const code = sent.text.match(/\d{6}/)[0];
    assert.equal((await request('reset', { email: account.email, code, password: 'NewAuth1234!' })).status, 200);
    assert.equal((await request('reset', { email: account.email, code, password: 'NewAuth1234!' })).status, 400);
    assert.equal((await request('login', { email: account.email, password: 'NewAuth1234!' })).status, 200);
  });
} finally {
  Date.now = realNow;
  await new Promise((r) => server.close(r));
  const allowed = resolve(tmpdir()) + sep + 'karbolit-qa-auth-';
  if (!resolve(dir).startsWith(allowed)) throw Error('Unexpected fixture path');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync('.qa-tools/reports/qa-2026-11-23', { recursive: true });
  writeFileSync(
    '.qa-tools/reports/qa-2026-11-23/auth-boundaries.json',
    JSON.stringify(
      { mode: 'isolated JSON store, SMTP stub, controlled Date.now; no real email', results, cleaned: true },
      null,
      2,
    ),
  );
}

process.exitCode = results.some((result) => result.status === 'ошибка') ? 1 : 0;
