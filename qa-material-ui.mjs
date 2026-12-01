import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import pg from 'pg';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const prefix = 'TEST_FILES_' + Date.now(),
  pass = 'TestFiles1234!',
  OUT = '.qa-tools/reports/qa-2026-11-23',
  BASE = 'http://localhost:5173';
const results = [];
mkdirSync(OUT + '/screenshots', { recursive: true });
let browser, context, p;
const ids = {};
const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
async function test(id, fn) {
  try {
    results.push({ id, status: 'пройден', detail: await fn() });
  } catch (e) {
    results.push({ id, status: 'ошибка', detail: e.message });
    await p.screenshot({ path: OUT + '/screenshots/' + id + '.png', fullPage: true });
  }
  console.log(id + ' ' + results.at(-1).status);
}
try {
  const salt = randomBytes(16).toString('hex'),
    hash = salt + ':' + scryptSync(pass, salt, 64).toString('hex');
  ids.user = (
    await pool.query(
      'INSERT INTO public.users(login,name,email,password,default_currency,is_admin,create_date,modify_date)VALUES($1,$4,$2,$3,0,true,now(),now())RETURNING id',
      [prefix, prefix.toLowerCase() + '@example.invalid', hash, prefix],
    )
  ).rows[0].id;
  ids.info = (
    await pool.query(
      "INSERT INTO public.info(name,text,info_date,create_date,modify_date)VALUES($1,'TEST_ Initial material',now(),now(),now())RETURNING id",
      [prefix + '_material'],
    )
  ).rows[0].id;
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  context = await browser.newContext();
  context.setDefaultTimeout(8000);
  p = await context.newPage();
  await p.goto(BASE + '/login');
  await p.locator('#f-email').fill(prefix.toLowerCase() + '@example.invalid');
  await p.locator('#f-pass').fill(pass);
  await p.locator('form button[type=submit]').click();
  await p.waitForURL('**/account');
  await p.goto(BASE + '/admin/figures');
  await p.waitForSelector('.workspaceToolbar');
  await p
    .locator('.adminNavi')
    .filter({ hasText: /^Материалы/ })
    .click();
  await p.getByRole('searchbox').fill(prefix);
  await p.locator('.workspaceRowTitle').click();
  await test('MATERIAL-EDIT', async () => {
    await p.getByLabel('Текст материала').fill('TEST_ Updated material\n\n<script>window.__qaXss=true</script>');
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await p.waitForTimeout(350);
    const row = (await pool.query('SELECT text FROM public.info WHERE id=$1', [ids.info])).rows[0];
    assert.ok(row.text.includes('Updated'));
    await p.reload();
    await p.waitForSelector('.workspaceToolbar');
    await p
      .locator('.adminNavi')
      .filter({ hasText: /^Материалы/ })
      .click();
    await p.getByRole('searchbox').fill(prefix);
    await p.locator('.workspaceRowTitle').click();
    assert.ok((await p.getByLabel('Текст материала').inputValue()).includes('Updated'));
  });
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEklEQVQImWNYufPSyp2XGCAUAD0aCNHd1B7EAAAAAElFTkSuQmCC',
    'base64',
  );
  await test('MATERIAL-FILE-UI', async () => {
    await p.getByRole('tab', { name: 'Фотографии и PDF', exact: true }).click();
    await p.getByLabel('Загрузить файлы').setInputFiles([
      { name: 'TEST_ фото с пробелами.png', mimeType: 'image/png', buffer: png },
      { name: 'TEST_ книга.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\nTEST_ file\n%%EOF') },
    ]);
    await p.getByText('Файлы загружены', { exact: true }).waitFor();
    assert.equal(await p.locator('.workspaceFiles article').count(), 2);
    const list = (
      await pool.query('SELECT id,file_name,mime,size_bytes FROM public.material_asset WHERE info_id=$1', [ids.info])
    ).rows;
    assert.equal(list.length, 2);
    await p.getByRole('tab', { name: 'Предпросмотр', exact: true }).click();
    const frame = p.frameLocator('iframe');
    await frame.locator('h1').waitFor();
    assert.equal(await frame.locator('img[alt="TEST_ фото с пробелами.png"]').count(), 1);
    assert.ok((await frame.locator('main').innerText()).includes('Скачать PDF: TEST_ книга.pdf'));
    await p.screenshot({ path: OUT + '/screenshots/material-with-files-preview.png', fullPage: true });
    return list;
  });
  await test('MATERIAL-FILE-DELETE-UI', async () => {
    await p.getByRole('tab', { name: 'Фотографии и PDF', exact: true }).click();
    await p.getByRole('button', { name: 'Удалить файл', exact: true }).first().click();
    await p.getByRole('button', { name: 'Удалить', exact: true }).click();
    await p.waitForTimeout(350);
    assert.equal((await pool.query('SELECT id FROM public.material_asset WHERE info_id=$1', [ids.info])).rowCount, 1);
  });
  await test('MATERIAL-DELETE-UI', async () => {
    await p.locator('form .adminDanger').click();
    await p.getByRole('button', { name: 'Удалить', exact: true }).click();
    await p.waitForTimeout(350);
    assert.equal((await pool.query('SELECT id FROM public.info WHERE id=$1', [ids.info])).rowCount, 0);
    assert.equal((await pool.query('SELECT id FROM public.material_asset WHERE info_id=$1', [ids.info])).rowCount, 0);
  });
} catch (e) {
  results.push({ id: 'FILES-HARNESS', status: 'заблокирован', detail: e.message });
} finally {
  if (context && ids.info) {
    const rows = (await pool.query('SELECT id FROM public.material_asset WHERE info_id=$1', [ids.info])).rows;
    for (const row of rows) await context.request.delete(BASE + '/api/admin/material-files/' + row.id);
  }
  await browser?.close();
  await pool.query('DELETE FROM public.info WHERE id=$1 AND name LIKE $2', [ids.info || 0, prefix + '%']);
  await pool.query('DELETE FROM public.users WHERE id=$1 AND login=$2', [ids.user || 0, prefix]);
  await pool.end();
  writeFileSync(OUT + '/material-ui.json', JSON.stringify({ prefix, results, cleaned: true }, null, 2));
}

process.exitCode = results.some((result) => result.status === 'ошибка') ? 1 : 0;
