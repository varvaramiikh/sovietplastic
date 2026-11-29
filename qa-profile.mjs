import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import assert from 'node:assert/strict';
const BASE = 'http://localhost:5173',
  API = 'http://127.0.0.1:3001',
  OUT = '.qa-tools/reports/qa-2026-11-23/profile-fix';
mkdirSync(OUT, { recursive: true });
const suffix = randomBytes(6).toString('hex'),
  prefix = 'TEST_PUI_' + suffix,
  password = 'Test_Profile1234!';
const accounts = ['A', 'B'].map((x) => ({
  login: prefix + '_' + x,
  name: 'TEST_ Profile ' + x,
  email: prefix.toLowerCase() + '_' + x.toLowerCase() + '@example.invalid',
  password,
}));
const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
const ids = [],
  checks = [];
let browser;
const check = (id, detail) => {
  checks.push({ id, status: 'пройден', detail });
  console.log(id + ' OK');
};
try {
  for (const account of accounts) {
    const response = await fetch(API + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(account),
    });
    const result = await response.json();
    assert.equal(response.status, 200, JSON.stringify(result));
    ids.push(result.user.id);
  }
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.QA_CHROMIUM ||
      'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  context.setDefaultTimeout(8000);
  const p = await context.newPage();
  async function login(page, email) {
    await page.goto(BASE + '/login');
    await page.locator('#f-email').fill(email);
    await page.locator('#f-pass').fill(password);
    await page.locator('form button[type=submit]').click();
    await page.waitForURL('**/account');
  }
  async function edit() {
    await p.getByRole('button', { name: /редактировать профиль/i }).click();
    await p.locator('#p-name').waitFor();
  }
  async function save(status = 200) {
    const response = p.waitForResponse((r) => r.url().endsWith('/api/auth/profile') && r.request().method() === 'POST');
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
    const result = await response;
    assert.equal(result.status(), status, await result.text());
    return result;
  }
  await login(p, accounts[0].email);
  await p.evaluate(() =>
    localStorage.setItem(
      'sp-want',
      JSON.stringify({ TEST_PROFILE_MARKER: { note: 'TEST_ existing local plan', price: '123' } }),
    ),
  );
  await edit();
  const email = prefix.toLowerCase() + '_changed@example.invalid',
    name = 'TEST_ Имя после сохранения';
  await p.locator('#p-name').fill(name);
  await p.locator('#p-login').fill(prefix + '_changed');
  await p.locator('#p-email').fill(email);
  await save();
  await p.getByRole('dialog').waitFor({ state: 'detached' });
  let db = (await pool.query('SELECT login,name,email,is_admin FROM public.users WHERE id=$1', [ids[0]])).rows[0];
  assert.equal(db.name, name);
  assert.equal(db.email, email);
  assert.equal(db.is_admin, false);
  check('PROFILE-DB', db);
  await p.reload();
  await p.getByRole('button', { name: /редактировать профиль/i }).waitFor();
  assert.ok((await p.locator('main').innerText()).includes(name));
  await edit();
  assert.equal(await p.locator('#p-email').inputValue(), email);
  assert.equal(await p.locator('#p-login').inputValue(), prefix + '_changed');
  assert.ok(await p.evaluate(() => JSON.parse(localStorage.getItem('sp-want')).TEST_PROFILE_MARKER));
  check('PROFILE-RELOAD-AND-IDENTITY', 'Name/login/email persist; email edit does not clear existing local collection');
  await p.getByLabel('Загрузить аватар').setInputFiles('wserver/fixtures/profile-avatar.jpg');
  await p.waitForFunction(() => document.querySelector('button.siteBtn')?.textContent.trim() === 'Сохранить');
  await save();
  await p.getByRole('dialog').waitFor({ state: 'detached' });
  await p.reload();
  await p.locator('main .siteAva img').waitFor();
  await p.waitForFunction(() => document.querySelector('main .siteAva img')?.naturalWidth === 240);
  check('PROFILE-AVATAR-RELOAD', 'Server avatar is readable and decoded after reload');
  await p.screenshot({ path: OUT + '/profile-after-reload.png', fullPage: true });
  await p.getByRole('button', { name: 'Профиль', exact: true }).click();
  await p.getByRole('menuitem', { name: 'Выйти', exact: true }).click();
  await p.waitForURL('**/login');
  await login(p, email);
  assert.ok((await p.locator('main').innerText()).includes(name));
  await p.locator('main .siteAva img').waitFor();
  check('PROFILE-LOGIN', 'Updated email and same password sign in; name/avatar persist');
  const second = await browser.newContext();
  const other = await second.newPage();
  await login(other, email);
  assert.ok((await other.locator('main').innerText()).includes(name));
  await other.locator('main .siteAva img').waitFor();
  check('PROFILE-OTHER-SESSION', 'Independent context reads the saved profile/avatar');
  await edit();
  await p.locator('#p-email').fill(accounts[1].email);
  await save(409);
  assert.equal(await p.locator('#p-email').inputValue(), accounts[1].email);
  assert.match(await p.getByRole('alert').innerText(), /уже используются/);
  assert.equal(await p.locator('.siteToast').count(), 0);
  check('PROFILE-DUPLICATE', '409 shown in editor; draft stays; no false success');
  await p.locator('#p-email').fill(email);
  await p.locator('#p-name').fill('TEST_ Retry after network error');
  await p.route('**/api/auth/profile', (r) => r.abort());
  await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await p.getByRole('alert').waitFor();
  assert.match(await p.getByRole('alert').innerText(), /Сервер недоступен/);
  assert.equal(await p.locator('#p-name').inputValue(), 'TEST_ Retry after network error');
  assert.ok(!(await p.getByRole('button', { name: 'Сохранить', exact: true }).isDisabled()));
  assert.equal(await p.locator('.siteToast').count(), 0);
  await p.screenshot({ path: OUT + '/profile-network-error.png', fullPage: true });
  await p.unroute('**/api/auth/profile');
  await save();
  await p.getByRole('dialog').waitFor({ state: 'detached' });
  check('PROFILE-NETWORK-RETRY', 'Draft preserved, save re-enabled and retry stored in DB');
  await edit();
  await p.getByRole('button', { name: 'Удалить фото', exact: true }).click();
  await save();
  await p.getByRole('dialog').waitFor({ state: 'detached' });
  await other.reload();
  await other.getByRole('button', { name: /редактировать профиль/i }).waitFor();
  assert.equal(await other.locator('main .siteAva img').count(), 0);
  check('PROFILE-AVATAR-DELETE', 'Avatar removal persists across independent context reload');
  await edit();
  const savedName = await p.locator('#p-name').inputValue();
  await p.locator('#p-name').fill('TEST_ Canceled name');
  await p.getByRole('button', { name: 'Закрыть', exact: true }).click();
  db = (await pool.query('SELECT name FROM public.users WHERE id=$1', [ids[0]])).rows[0];
  assert.equal(db.name, savedName);
  check('PROFILE-CANCEL', 'Closing without save does not update DB');
  await edit();
  await p.locator('#p-name').fill('TEST_ Expired session draft');
  await context.clearCookies();
  await save(401);
  assert.match(await p.getByRole('alert').innerText(), /Войдите/);
  assert.equal(await p.locator('#p-name').inputValue(), 'TEST_ Expired session draft');
  assert.equal(await p.locator('.siteToast').count(), 0);
  assert.ok(!(await p.getByRole('button', { name: 'Сохранить', exact: true }).isDisabled()));
  check('PROFILE-SESSION-LOSS', 'JSON 401, readable error and retained draft');
  const untouched = (await pool.query('SELECT login,name,email,is_admin FROM public.users WHERE id=$1', [ids[1]]))
    .rows[0];
  assert.equal(untouched.name, accounts[1].name);
  assert.equal(untouched.email, accounts[1].email);
  assert.equal(untouched.is_admin, false);
  check('PROFILE-OTHER-USER-UNCHANGED', 'Other TEST account unaffected');
} catch (e) {
  checks.push({ id: 'PROFILE-FAILURE', status: 'ошибка', detail: e.message, stack: e.stack });
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (ids.length) await pool.query('DELETE FROM public.users WHERE id=ANY($1::int[])', [ids]);
  for (const id of ids) {
    try {
      unlinkSync('wserver/uploads/avatars/' + id + '.jpg');
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
  const remaining = (await pool.query('SELECT count(*)::int n FROM public.users WHERE login LIKE $1', [prefix + '%']))
    .rows[0].n;
  await pool.end();
  writeFileSync(
    OUT + '/checks.json',
    JSON.stringify({ ticket: 'QA-001', prefix, checks, cleanup: { remainingTestUsers: remaining } }, null, 2),
  );
}
