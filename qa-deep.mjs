import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import pg from 'pg';
import { randomBytes, scryptSync } from 'node:crypto';
import { writeFileSync, readFileSync, mkdirSync, unlinkSync } from 'node:fs';
import assert from 'node:assert/strict';
const OUT = process.env.QA_OUTPUT || '.qa-tools/reports/qa-2026-11-23',
  BASE = 'http://localhost:5173',
  prefix = 'TEST_DEEP_' + Date.now(),
  pass = 'Test_Deep_1234!';
const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
const salt = randomBytes(16).toString('hex'),
  hash = salt + ':' + scryptSync(pass, salt, 64).toString('hex');
mkdirSync(OUT+'/screenshots',{recursive:true});
const results = [],
  evidence = [],
  ids = {};
let browser, context, p;
const rec = (id, status, detail) => {
  results.push({ id, status, detail });
  writeFileSync(OUT + '/deep-results.json', JSON.stringify({ prefix, ids, results, evidence }, null, 2));
  console.log(id + ' ' + status + ' ' + JSON.stringify(detail ?? null).slice(0, 400));
};
async function test(id, fn) {
  try {
    rec(id, 'пройден', await fn());
  } catch (e) {
    if (p) await p.screenshot({ path: OUT + '/screenshots/' + id + '.png', fullPage: true }).catch(() => {});
    rec(id, 'ошибка', e.message);
  }
}
async function nav(path) {
  await p.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(250);
}
async function section(n) {
  await p
    .locator('.adminNavi')
    .filter({ hasText: new RegExp('^' + n) })
    .click();
  await p.waitForTimeout(80);
  if (await p.getByRole('button', { name: 'Выйти без сохранения', exact: true }).count())
    await p.getByRole('button', { name: 'Выйти без сохранения', exact: true }).click();
}
async function row(n) {
  await p.getByRole('searchbox').fill(n);
  await p.locator('.workspaceRowTitle').first().click();
}
async function data() {
  const r = await context.request.get(BASE + '/api/admin/data');
  assert.equal(r.status(), 200);
  return (await r.json()).db;
}
async function save(d) {
  const r = await context.request.post(BASE + '/api/admin/data', { data: { db: d } });
  return { status: r.status(), ...(await r.json()) };
}
const png1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEklEQVQImWNYufPSyp2XGCAUAD0aCNHd1B7EAAAAAElFTkSuQmCC',
  'base64',
);
try {
  ids.user = (
    await pool.query(
      'INSERT INTO public.users (login,name,email,password,default_currency,is_admin,create_date,modify_date) VALUES ($1,$4,$2,$3,0,true,now(),now()) RETURNING id',
      [prefix, prefix.toLowerCase() + '@example.invalid', hash, prefix],
    )
  ).rows[0].id;
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  context.setDefaultTimeout(8000);
  p = await context.newPage();
  await nav('/login');
  await p.locator('#f-email').fill(prefix.toLowerCase() + '@example.invalid');
  await p.locator('#f-pass').fill(pass);
  await p.locator('form button[type=submit]').click();
  await p.waitForURL('**/account');
  await nav('/admin/figures');
  await p.waitForSelector('.workspaceToolbar');
  for (const [key, name] of [
    ['kinds', 'Типы статуэток'],
    ['authors', 'Авторы'],
    ['banners', 'Баннеры'],
  ])
    await test('CRUD-' + key, async () => {
      await section(name);
      await p.getByRole('button', { name: /Добавить/ }).click();
      await p.getByLabel(key === 'authors' ? 'Имя *' : 'Название *', { exact: true }).fill(prefix + '_' + key);
      if (key === 'kinds') await p.getByLabel('Показывать на сайте', { exact: true }).check();
      if (key === 'banners') {
        await p
          .getByLabel('Изображение баннера')
          .setInputFiles({ name: 'TEST_banner.png', mimeType: 'image/png', buffer: png1 });
        await p.getByLabel('Ссылка при нажатии').fill('/catalog');
      }
      await p.getByRole('button', { name: 'Создать', exact: true }).click();
      await p.locator('.workspaceSuccess').waitFor();
      const d = await data();
      ids[key] = d[key].find((x) => x.name === prefix + '_' + key).id;
      await p
        .getByLabel(key === 'authors' ? 'Имя *' : 'Название *', { exact: true })
        .fill(prefix + '_' + key + '_edit');
      await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
      await p.waitForTimeout(250);
      await p.reload();
      await p.waitForSelector('.workspaceToolbar');
      await section(name);
      await row(prefix + '_' + key + '_edit');
      assert.equal(
        await p.getByLabel(key === 'authors' ? 'Имя *' : 'Название *', { exact: true }).inputValue(),
        prefix + '_' + key + '_edit',
      );
      return { id: ids[key] };
    });
  await test('BANNER-PUBLIC', async () => {
    await p.getByLabel('Показывать баннер на сайте').check();
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await p.waitForTimeout(250);
    const tab = await context.newPage();
    await tab.goto(BASE + '/');
    await tab.waitForTimeout(300);
    assert.ok((await tab.locator('main').innerText()).includes(prefix + '_banners_edit'));
    await tab.close();
  });
  await test('CRUD-figure', async () => {
    await section('Статуэтки');
    await p.getByRole('button', { name: /Добавить/ }).click();
    await p.getByLabel('Название *', { exact: true }).fill(prefix + '_figure');
    await p.locator('.workspaceGrid select').nth(0).selectOption(String(ids.kinds));
    await p.locator('.workspaceGrid select').nth(1).selectOption(String(ids.authors));
    await p.getByLabel('Высота, см').fill('12,5');
    await p.getByLabel('Длина, см').fill('0');
    await p.getByLabel('Показывать на сайте', { exact: true }).check();
    await p.getByRole('button', { name: 'Создать', exact: true }).click();
    await p.locator('.workspaceSuccess').waitFor();
    const d = await data();
    const f = d.figures.find((x) => x.name === prefix + '_figure');
    ids.figure = f.id;
    assert.equal(f.height, 12.5);
    assert.equal(f.length, null);
    return { figure: f.id, zeroRoundTrip: f.length };
  });
  await test('PHOTO-UI', async () => {
    await p.getByRole('tab', { name: 'Фотографии', exact: true }).click();
    await p.getByLabel('Добавить фотографии').setInputFiles([
      { name: 'TEST_portrait.png', mimeType: 'image/png', buffer: png1 },
      { name: 'TEST_second.png', mimeType: 'image/png', buffer: png1 },
    ]);
    await p.waitForTimeout(900);
    const photos = (await data()).photos.filter((x) => x.figureId === ids.figure);
    assert.equal(photos.length, 2);
    ids.photos = photos.map((x) => x.id);
    await p.locator('.workspacePhoto').nth(1).getByRole('checkbox').click();
    await p.waitForTimeout(400);
    const current = (await data()).photos.filter((x) => x.figureId === ids.figure);
    assert.equal(current.filter((x) => x.isMain).length, 1);
    assert.equal(current.find((x) => x.isMain).id, ids.photos[1]);
  });
  await test('PREVIEW-MAIN-PHOTO', async () => {
    const d = await data();
    const photos = d.photos.filter((x) => x.figureId === ids.figure);
    assert.equal(photos.length, 2);
    if (!photos[1].isMain) {
      for (const ph of photos) ph.isMain = ph.id === photos[1].id;
      assert.equal((await save(d)).status, 200);
      await nav('/admin/figures');
      await p.waitForSelector('.workspaceToolbar');
      await row(prefix + '_figure');
      await p.getByRole('tab', { name: 'Фотографии', exact: true }).click();
    }
    await nav('/admin/figures');
    await p.waitForSelector('.workspaceToolbar');
    await row(prefix + '_figure');
    await p.getByRole('tab', { name: 'Фотографии', exact: true }).click();
    const first = (await data()).photos.filter((x) => x.figureId === ids.figure)[0];
    await p.locator('.workspacePhoto input:not(:checked)').first().click();
    await p.waitForTimeout(350);
    await p.getByRole('tab', { name: 'Предпросмотр', exact: true }).click();
    const frame = p.frameLocator('.workspaceSitePreview');
    await frame.locator('h1').waitFor();
    await p.waitForTimeout(1000);
    const src = await frame
      .locator('.photoGallery .isActiveLayer')
      .evaluateAll((es) => es.map((e) => e.getAttribute('src')));
    const persisted = (await data()).photos.find((x) => x.figureId === ids.figure && x.isMain);
    evidence.push({ test: 'PREVIEW-MAIN-PHOTO', src, mainId: persisted.id });
    assert.ok(
      src.some((s) => s.includes('/api/photos/' + persisted.id + '?')),
      'Предпросмотр показывает старую главную фотографию: ' + JSON.stringify({ src, main: persisted.id }),
    );
  });
  await test('RELATION-KIND-DELETE', async () => {
    await section('Типы статуэток');
    await row(prefix + '_kinds_edit');
    await p.getByRole('button', { name: 'Удалить тип статуэтки', exact: true }).click();
    await p.getByRole('button', { name: 'Удалить', exact: true }).click();
    await p.waitForTimeout(250);
    assert.match(await p.locator('.workspaceError').innerText(), /Тип используется/);
    assert.ok((await data()).kinds.some((k) => k.id === ids.kinds));
  });
  await test('RELATION-AUTHOR-DELETE', async () => {
    await section('Авторы');
    await row(prefix + '_authors_edit');
    await p.getByRole('button', { name: 'Удалить автор', exact: true }).click();
    await p.getByRole('button', { name: 'Удалить', exact: true }).click();
    await p.waitForTimeout(300);
    assert.equal((await data()).figures.find((f) => f.id === ids.figure).authorId, null);
  });
  await test('PHOTO-MULTIPLE-MAIN', async () => {
    const d = await data();
    const ph = d.photos.filter((x) => x.figureId === ids.figure);
    assert.equal(ph.length, 2);
    ph.forEach((x) => (x.isMain = true));
    const r = await save(d);
    evidence.push({
      test: 'PHOTO-MULTIPLE-MAIN',
      status: r.status,
      mainPhotos: r.db?.photos.filter((x) => x.figureId === ids.figure && x.isMain).map((x) => x.id),
    });
    assert.equal(r.status, 400, 'API принимает две главные фотографии одновременно: HTTP ' + r.status);
  });
  await test('SESSION-EXPIRE', async () => {
    await nav('/admin/figures');
    await p.waitForSelector('.workspaceToolbar');
    await section('Баннеры');
    await row(prefix + '_banners_edit');
    await p.getByLabel('Название *', { exact: true }).fill(prefix + '_EXPIRED_DRAFT');
    await context.clearCookies();
    const expiredResponse = Promise.race([
      p
        .waitForResponse((r) => r.url().endsWith('/api/admin/data') && r.request().method() === 'POST')
        .then(async (r) => ({ status: r.status(), body: (await r.text()).slice(0, 200) })),
      p
        .waitForEvent('requestfailed', (r) => r.url().endsWith('/api/admin/data'))
        .then((r) => ({ error: r.failure()?.errorText })),
    ]);
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click();
    const expired = await expiredResponse;
    evidence.push({ test: 'SESSION-EXPIRE', ...expired });
    await p.waitForTimeout(300);
    assert.match(await p.locator('.workspaceError').innerText(), /Войдите/);
    assert.ok(!(await p.getByRole('button', { name: 'Сохранить', exact: true }).isDisabled()));
    assert.equal(await p.getByLabel('Название *', { exact: true }).inputValue(), prefix + '_EXPIRED_DRAFT');
  });
  await test('A11Y-MODAL-FOCUS', async () => {
    await nav('/catalog');
    await p.getByRole('button', { name: 'Хочу купить', exact: true }).first().click();
    const focus = await p.evaluate(() => ({
      inDialog: !!document.activeElement?.closest('[role=dialog]'),
      active: document.activeElement?.outerHTML.slice(0, 150),
    }));
    await p.keyboard.press('Tab');
    const next = await p.evaluate(() => !!document.activeElement?.closest('[role=dialog]'));
    assert.ok(
      focus.inDialog && next,
      'Фокус не переносится в модальное окно: ' + JSON.stringify(focus) + ', после Tab внутри=' + next,
    );
  });
  await test('A11Y-SORT-ESCAPE', async () => {
    await nav('/catalog');
    await p.getByRole('button', { name: 'Сортировка', exact: true }).click();
    await p.keyboard.press('Escape');
    assert.equal(await p.getByRole('listbox').count(), 0, 'Escape не закрывает список сортировки');
  });
  await test('A11Y-HEADER-ESCAPE', async () => {
    await nav('/login');
    await p.locator('#f-email').fill(prefix.toLowerCase() + '@example.invalid');
    await p.locator('#f-pass').fill(pass);
    await p.locator('form button[type=submit]').click();
    await p.waitForURL('**/account');
    await p.getByRole('button', { name: 'Профиль', exact: true }).click();
    await p.keyboard.press('Escape');
    assert.equal(await p.getByRole('menu').count(), 0, 'Escape не закрывает меню профиля');
  });
  await test('BROWSER-LINK-ISOLATION', async () => {
    await nav('/catalog');
    await p.getByRole('searchbox').fill(prefix + '_figure');
    const href = await p.locator('.figureCardTitle a').getAttribute('href');
    const incognito = await browser.newContext();
    const tab = await incognito.newPage();
    await tab.goto(BASE + href);
    await tab.waitForTimeout(300);
    const title = await tab.locator('h1').innerText();
    await incognito.close();
    evidence.push({ test: 'BROWSER-LINK-ISOLATION', href, title, expected: prefix + '_figure' });
    assert.match(title, new RegExp(prefix), 'Скопированная ссылка открывает другой предмет');
  });
  await test('EMPTY-CATALOG', async () => {
    const c = await browser.newContext();
    const tab = await c.newPage();
    await tab.route('**/api/catalog', async (r) => {
      const d = await (await context.request.get(BASE + '/api/catalog')).json();
      d.db.figures = [];
      d.db.photos = [];
      d.db.figureTags = [];
      await r.fulfill({ json: d });
    });
    const errors = [];
    tab.on('pageerror', (e) => errors.push(e.message));
    await tab.goto(BASE + '/catalog');
    await tab.waitForTimeout(300);
    assert.equal(await tab.locator('.figureCard').count(), 0);
    assert.equal(errors.length, 0);
    await c.close();
  });
  await test('API-FAILURE-STARTUP', async () => {
    const c = await browser.newContext();
    const tab = await c.newPage();
    await tab.route('**/api/catalog', (r) => r.fulfill({ status: 500, json: { message: 'TEST_ server error' } }));
    await tab.goto(BASE + '/catalog');
    await tab.waitForTimeout(300);
    assert.match(await tab.locator('body').innerText(), /Не удалось загрузить данные/);
    await c.close();
  });
  await test('SLOW-DOUBLE-SUBMIT', async () => {
    const c = await browser.newContext();
    const tab = await c.newPage();
    let posts = 0;
    await tab.route('**/api/auth/login', async (r) => {
      posts++;
      await new Promise((res) => setTimeout(res, 500));
      await r.fulfill({ status: 401, json: { message: 'TEST_ controlled error' } });
    });
    await tab.goto(BASE + '/login');
    await tab.locator('#f-email').fill(prefix.toLowerCase() + '@example.invalid');
    await tab.locator('#f-pass').fill(pass);
    await tab.locator('form button[type=submit]').dblclick();
    await tab.waitForTimeout(650);
    const enabled = !(await tab.locator('form button[type=submit]').isDisabled());
    await c.close();
    assert.equal(posts, 1);
    assert.ok(enabled);
    return { posts };
  });

  await test('PHOTO-REPLACE-DELETE', async () => {
    await nav('/admin/figures');
    await p.waitForSelector('.workspaceToolbar');
    await row(prefix + '_figure');
    await p.getByRole('tab', { name: 'Фотографии', exact: true }).click();
    await p
      .locator('.workspacePhoto')
      .first()
      .getByLabel('Заменить файл')
      .setInputFiles({ name: 'TEST_replaced.png', mimeType: 'image/png', buffer: png1 });
    await p.waitForTimeout(400);
    await p.locator('.workspacePhoto').first().getByRole('button', { name: 'Удалить фото', exact: true }).click();
    await p.getByRole('button', { name: 'Удалить', exact: true }).click();
    await p.waitForTimeout(350);
    assert.equal((await data()).photos.filter((x) => x.figureId === ids.figure).length, 1);
  });
  await test('CRUD-DELETE-UI', async () => {
    for (const [name, title] of [
      ['Статуэтки', prefix + '_figure'],
      ['Баннеры', prefix + '_banners_edit'],
      ['Типы статуэток', prefix + '_kinds_edit'],
    ]) {
      await section(name);
      await row(title);
      await p.locator('form .adminDanger').click();
      await p.getByRole('button', { name: 'Удалить', exact: true }).click();
      await p.locator('form').waitFor({ state: 'detached' });
      assert.equal(await p.locator('form').count(), 0);
    }
    const d = await data();
    assert.ok(!d.figures.some((x) => x.id === ids.figure));
    assert.ok(!d.banners.some((x) => x.id === ids.banners));
    assert.ok(!d.kinds.some((x) => x.id === ids.kinds));
  });
} catch (e) {
  rec('DEEP-HARNESS', 'заблокирован', e.message);
} finally {
  await browser?.close();
  try {
    if (ids.figure) {
      await pool.query('DELETE FROM public.figure_tag WHERE figure_id=$1', [ids.figure]);
      await pool.query('DELETE FROM public.photo WHERE figure_id=$1', [ids.figure]);
      await pool.query('DELETE FROM public.figure WHERE id=$1 AND name LIKE $2', [ids.figure, prefix + '%']);
    }
    for (const t of ['banner', 'author', 'kind'])
      await pool.query('DELETE FROM public.' + t + ' WHERE name LIKE $1', [prefix + '%']);
    await pool.query('DELETE FROM public.users WHERE login=$1', [prefix]);
      if (ids.user) for (const file of ['wserver/data/collections/'+ids.user+'.json','wserver/uploads/avatars/'+ids.user+'.jpg']) { try { unlinkSync(file); } catch(e) { if (e.code !== 'ENOENT') throw e; } }
    rec('DEEP-CLEANUP', 'пройден', { prefix, removed: true });
  } catch (e) {
    rec('DEEP-CLEANUP', 'ошибка', e.message);
  }
  await pool.end();
}

process.exitCode = results.some((result) => result.status === 'ошибка') ? 1 : 0;
