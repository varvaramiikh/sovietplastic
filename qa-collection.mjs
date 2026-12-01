import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import assert from 'node:assert/strict';
const BASE = 'http://localhost:5173',
  API = 'http://127.0.0.1:3001',
  OUT = '.qa-tools/reports/qa-2026-11-23/collection-fix';
mkdirSync(OUT, { recursive: true });
const prefix = 'TEST_COL_' + randomBytes(5).toString('hex'),
  password = 'TestCollection1234!',
  ids = [],
  checks = [],
  errors = [];
let browser, kind, figure;
const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
const ok = (id, detail) => {
  checks.push({ id, status: 'пройден', detail });
  console.log(id + ' OK');
  writeFileSync(OUT + '/checks.json', JSON.stringify({ prefix, checks, errors }, null, 2));
};
async function until(fn, message) {
  const end = Date.now() + 8000;
  while (Date.now() < end) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error(message);
}
try {
  const accounts = ['A', 'B', 'ADMIN', 'LEGACY', 'LEGACY_STRING'].map((v) => ({
    login: prefix + '_' + v,
    name: 'TEST_ Collection ' + v,
    email: prefix.toLowerCase() + '_' + v.toLowerCase() + '@example.invalid',
    password,
  }));
  for (const account of accounts) {
    const r = await fetch(API + '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(account),
    });
    const d = await r.json();
    assert.equal(r.status, 200, JSON.stringify(d));
    ids.push(d.user.id);
  }
  await pool.query('UPDATE public.users SET is_admin=true WHERE id=$1', [ids[2]]);
  kind = (
    await pool.query(
      'INSERT INTO public.kind(name,visible,create_date,modify_date)VALUES($1,true,now(),now())RETURNING id',
      [prefix],
    )
  ).rows[0].id;
  figure = (
    await pool.query(
      'INSERT INTO public.figure(name,kind_id,visible,height,lenght,create_date,modify_date)VALUES($1,$2,true,10,5,now(),now())RETURNING id',
      [prefix, kind],
    )
  ).rows[0].id;
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.QA_CHROMIUM ||
      'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  const guest = await browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    user = await browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    other = await browser.newContext(),
    admin = await browser.newContext();
  for (const c of [guest, user, other, admin]) {
    c.setDefaultTimeout(8000);
    c.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
  }
  const g = await guest.newPage(),
    u = await user.newPage(),
    b = await other.newPage(),
    a = await admin.newPage();
  async function login(p, account) {
    await p.goto(BASE + '/login');
    await p.locator('#f-email').fill(account.email);
    await p.locator('#f-pass').fill(password);
    await p.locator('form button[type=submit]').click();
    await p.waitForURL('**/account');
    await p.getByRole('heading', { name: 'Мой каталог', exact: true }).waitFor();
  }
  for (const width of [1440, 768, 390, 320]) {
    await g.setViewportSize({ width, height: 1000 });
    await g.goto(BASE + '/catalog');
    await g.locator('.figureCard').first().waitFor();
    const before = await g.locator('.figureCardTitle').allTextContents();
    const nav = g.getByRole('navigation', { name: 'Страницы каталога' });
    const count = await nav.getByRole('button').count();
    assert.ok(count <= 9);
    const max = Math.max(...(await nav.getByRole('button').allTextContents()).map((x) => Number(x) || 0));
    await nav.getByRole('button', { name: '2', exact: true }).click();
    assert.equal(await nav.locator('[aria-current=page]').innerText(), '2');
    assert.notDeepEqual(await g.locator('.figureCardTitle').allTextContents(), before);
    await nav.getByRole('button', { name: String(max), exact: true }).click();
    assert.equal(await nav.locator('[aria-current=page]').innerText(), String(max));
    assert.ok(await nav.getByRole('button', { name: 'Следующая страница', exact: true }).isDisabled());
    await nav.getByRole('button', { name: 'Предыдущая страница', exact: true }).click();
    assert.equal(await nav.locator('[aria-current=page]').innerText(), String(max - 1));
    const rects = await nav.getByRole('button').evaluateAll((es) =>
      es.map((e) => {
        const r = e.getBoundingClientRect();
        return { left: r.left, right: r.right };
      }),
    );
    assert.ok(
      rects.every((r) => r.left >= 0 && r.right <= width + 1),
      JSON.stringify(rects),
    );
    await g.screenshot({ path: OUT + '/pagination-' + width + '.png', fullPage: true });
    ok('PAGINATION-' + width, { pages: max, buttons: count });
  }
  await login(u, accounts[0]);
  await u.goto(BASE + '/catalog');
  await u.getByRole('searchbox').fill(prefix);
  await u.getByRole('button', { name: 'Хочу купить', exact: true }).click();
  await u.getByRole('dialog').waitFor();
  await u.locator('#plan-note').fill('TEST_ Initial private note');
  await u.locator('#plan-price').fill('1234');
  await u.getByRole('dialog').getByRole('button', { name: 'Сохранить', exact: true }).click();
  await u.getByRole('dialog').waitFor({ state: 'detached' });
  await u.getByRole('button', { name: 'Есть в каталоге', exact: true }).click();
  await until(
    async () =>
      (await u.getByRole('button', { name: 'Есть в каталоге', exact: true }).getAttribute('aria-pressed')) === 'true',
    'Have mark not saved',
  );
  let note = (
    await pool.query('SELECT comment1,price FROM public.user_note WHERE user_id=$1 AND figure_id=$2', [ids[0], figure])
  ).rows;
  assert.equal(note.length, 1);
  assert.equal(note[0].comment1, 'TEST_ Initial private note');
  assert.equal(Number(note[0].price), 1234);
  ok('NOTES-IN-POSTGRES', note[0]);
  await u.goto(BASE + '/account');
  await u.locator('.figureCard').waitFor();
  assert.equal(await u.locator('.figureCard').count(), 1);
  assert.equal(await u.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Initial private note');
  await u.reload();
  await u.locator('.figureCard').waitFor();
  ok('COLLECTION-RELOAD', 'Both marks and note present after reload');
  await u.locator('.purchasePlan input').nth(0).fill('TEST_ Inline edited note');
  await u.locator('.purchasePlan input').nth(1).fill('2345');
  await until(async () => {
    const r = (
      await pool.query('SELECT comment1,price FROM public.user_note WHERE user_id=$1 AND figure_id=$2', [
        ids[0],
        figure,
      ])
    ).rows[0];
    return r?.comment1 === 'TEST_ Inline edited note' && Number(r.price) === 2345;
  }, 'Inline edits not saved');
  await until(async () => (await u.locator('.collection-status').count()) === 0, 'Saving indicator stuck');
  ok('INLINE-AUTOSAVE', 'Note and price persisted after typing');
  await u.getByRole('button', { name: 'Профиль', exact: true }).click();
  await u.getByRole('menuitem', { name: 'Выйти', exact: true }).click();
  await u.waitForURL('**/login');
  await login(u, accounts[0]);
  await u.locator('.figureCard').waitFor();
  assert.equal(await u.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Inline edited note');
  assert.equal(await u.locator('.purchasePlan input').nth(1).inputValue(), '2345');
  ok('COLLECTION-RELOGIN', 'Both marks, note and price survive logout/login');
  const fresh = await browser.newContext();
  const f = await fresh.newPage();
  await login(f, accounts[0]);
  await f.locator('.figureCard').waitFor();
  assert.equal(await f.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Inline edited note');
  ok('COLLECTION-INDEPENDENT-SESSION', 'New browser context reads server state');
  await login(b, accounts[1]);
  assert.equal(await b.locator('.figureCard').count(), 0);
  assert.ok(!(await b.locator('main').innerText()).includes('Inline edited note'));
  const denied = await other.request.post(BASE + '/api/account/notes', {
    data: { ownerId: ids[0], figureId: figure, note: 'TEST_ forbidden' },
  });
  assert.equal(denied.status(), 403);
  ok('COLLECTION-ISOLATION', 'Other user has no marks/notes; forged owner rejected');
  const tab = await user.newPage();
  await tab.goto(BASE + '/account');
  await tab.locator('.figureCard').waitFor();
  await u.locator('.purchasePlan input').nth(1).fill('3456');
  await until(
    async () => (await tab.locator('.purchasePlan input').nth(1).inputValue()) === '3456',
    'Other tab did not refresh',
  );
  await f.bringToFront();
  await f.evaluate(() => window.dispatchEvent(new Event('focus')));
  await until(
    async () => (await f.locator('.purchasePlan input').nth(1).inputValue()) === '3456',
    'Independent session did not refresh on focus',
  );
  ok('COLLECTION-SYNC', 'Shared tabs refresh through storage; independent session refreshes on focus');
  await u.route('**/api/account/notes', (r) => r.abort());
  await u.locator('.purchasePlan input').nth(0).fill('TEST_ Offline draft');
  await u.locator('.collection-status[role=alert]').waitFor();
  assert.equal(await u.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Offline draft');
  await u.screenshot({ path: OUT + '/offline-draft.png', fullPage: true });
  await u.unroute('**/api/account/notes');
  await u.getByRole('button', { name: 'Повторить', exact: true }).click();
  await until(
    async () =>
      (await pool.query('SELECT comment1 FROM public.user_note WHERE user_id=$1 AND figure_id=$2', [ids[0], figure]))
        .rows[0]?.comment1 === 'TEST_ Offline draft',
    'Retry did not save note',
  );
  await until(async () => (await u.locator('.collection-status').count()) === 0, 'Retry indicator stuck');
  ok('COLLECTION-NETWORK-RETRY', 'Offline draft retained; explicit retry writes DB');
  await u.locator('.purchasePlan input').nth(0).fill('TEST_ Reload draft');
  u.once('dialog', (d) => d.accept());
  await u.reload();
  await u.locator('.figureCard').waitFor();
  await until(
    async () =>
      (await pool.query('SELECT comment1 FROM public.user_note WHERE user_id=$1 AND figure_id=$2', [ids[0], figure]))
        .rows[0]?.comment1 === 'TEST_ Reload draft',
    'Reload draft lost',
  );
  ok('COLLECTION-DRAFT-RELOAD', 'Pending owner-bound draft restored and saved after reload');
  await login(a, accounts[2]);
  await a.goto(BASE + '/admin/figures');
  await a.locator('.workspaceToolbar').waitFor();
  await a.getByRole('searchbox').fill(prefix);
  await a.locator('.workspaceRowTitle').click();
  await a.getByRole('tab', { name: 'Заметки пользователей', exact: true }).click();
  assert.ok((await a.locator('.workspaceNotes').innerText()).includes('TEST_ Reload draft'));
  await a.screenshot({ path: OUT + '/admin-figure-notes.png', fullPage: true });
  await a
    .locator('.adminNavi')
    .filter({ hasText: /^Пользователи/ })
    .click();
  await a.getByRole('searchbox').fill(accounts[0].login);
  await a.getByRole('button', { name: accounts[0].login, exact: true }).click();
  assert.ok((await a.locator('.workspaceNotes').innerText()).includes('TEST_ Reload draft'));
  ok('ADMIN-NOTES', 'Persisted note visible for its figure and its user');
  await u.getByRole('button', { name: 'Хочу купить', exact: true }).click();
  await until(async () => (await u.locator('.figureCard').count()) === 0, 'Want removal not reflected');
  await u.locator('.siteStat').nth(1).click();
  await u.locator('.figureCard').waitFor();
  await u.getByRole('button', { name: 'Есть в каталоге', exact: true }).click();
  await until(async () => (await u.locator('.figureCard').count()) === 0, 'Have removal not reflected');
  await u.reload();
  await u.getByRole('heading', { name: 'Мой каталог', exact: true }).waitFor();
  assert.equal(await u.locator('.figureCard').count(), 0);
  ok('COLLECTION-REMOVE', 'Both flags removable independently; empty state persists');
  await u.goto(BASE + '/catalog');
  await u.getByRole('searchbox').fill(prefix);
  await u.getByRole('button', { name: 'Хочу купить', exact: true }).click();
  await u.getByRole('dialog').waitFor();
  const switchTab = await user.newPage();
  await login(switchTab, accounts[1]);
  await u.getByRole('dialog').waitFor({ state: 'detached' });
  await until(
    async () =>
      (await u.getByRole('button', { name: 'Хочу купить', exact: true }).getAttribute('aria-pressed')) === 'false',
    'Previous owner marks leaked after account switch',
  );
  assert.ok(!(await u.locator('main').innerText()).includes('TEST_ Reload draft'));
  ok(
    'COLLECTION-ACCOUNT-SWITCH',
    'Open plan closes and previous owner data disappears when another tab signs in as a different user',
  );
  const legacy = await browser.newContext();
  await legacy.request.post(BASE + '/api/auth/login', { data: accounts[3] });
  await legacy.addInitScript(
    ({ id, email, figure }) => {
      if (!localStorage.getItem('sp-collection-migrated:' + id)) {
        localStorage.setItem('sp-auth', '1');
        localStorage.setItem('sp-profile', JSON.stringify({ id, email }));
        localStorage.setItem('sp-want', JSON.stringify({ [figure]: { note: 'TEST_ Legacy note', price: '999' } }));
        localStorage.setItem('sp-have', JSON.stringify({ [figure]: true }));
      }
    },
    { id: ids[3], email: accounts[3].email, figure },
  );
  const l = await legacy.newPage();
  await l.goto(BASE + '/account');
  await l.locator('.figureCard').waitFor();
  assert.equal(await l.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Legacy note');
  assert.equal(
    (await pool.query('SELECT comment1 FROM public.user_note WHERE user_id=$1', [ids[3]])).rows[0].comment1,
    'TEST_ Legacy note',
  );
  ok(
    'COLLECTION-LEGACY-UPGRADE',
    'Existing browser-only marks/note imported once without overwriting a server collection',
  );
  await pool.query('UPDATE public.users SET default_currency=1 WHERE id=$1', [ids[4]]);
  const oldString = await browser.newContext();
  await oldString.request.post(BASE + '/api/auth/login', { data: accounts[4] });
  await oldString.addInitScript(
    ({ id, email, figure }) => {
      localStorage.setItem('sp-auth', '1');
      localStorage.setItem('sp-profile', JSON.stringify({ id, email, currency: 'USD' }));
      localStorage.setItem(
        'sp-want',
        JSON.stringify({
          [figure]: 'TEST_ Legacy string note',
          TEST_INVALID_ID: true,
          '999999999999999999999999': true,
        }),
      );
    },
    { id: ids[4], email: accounts[4].email, figure },
  );
  const oldPage = await oldString.newPage();
  await oldPage.goto(BASE + '/account');
  await oldPage.locator('.figureCard').waitFor();
  assert.equal(await oldPage.locator('.purchasePlan input').nth(0).inputValue(), 'TEST_ Legacy string note');
  const oldNote = (await pool.query('SELECT comment1,currency FROM public.user_note WHERE user_id=$1', [ids[4]]))
    .rows[0];
  assert.equal(oldNote.comment1, 'TEST_ Legacy string note');
  assert.equal(oldNote.currency, 1);
  ok('COLLECTION-LEGACY-STRING', 'Older string notes retain their currency; invalid legacy IDs do not block migration');
  assert.equal(errors.length, 0, JSON.stringify(errors));
  ok('NO-PAGE-ERRORS', 'No unhandled JS errors');
} catch (e) {
  checks.push({ id: 'FAILURE', status: 'ошибка', detail: e.message, stack: e.stack });
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (ids.length) await pool.query('DELETE FROM public.user_note WHERE user_id=ANY($1::int[])', [ids]);
  if (figure) await pool.query('DELETE FROM public.figure WHERE id=$1', [figure]);
  if (kind) await pool.query('DELETE FROM public.kind WHERE id=$1', [kind]);
  if (ids.length) await pool.query('DELETE FROM public.users WHERE id=ANY($1::int[])', [ids]);
  for (const id of ids) {
    try {
      unlinkSync('wserver/data/collections/' + id + '.json');
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
  const remaining = (await pool.query('SELECT count(*)::int n FROM public.users WHERE login LIKE $1', [prefix + '%']))
    .rows[0].n;
  await pool.end();
  writeFileSync(
    OUT + '/checks.json',
    JSON.stringify({ prefix, checks, errors, cleanup: { remainingTestUsers: remaining } }, null, 2),
  );
}
