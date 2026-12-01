import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import pg from 'pg';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
const OUT = process.env.QA_OUTPUT || '.qa-tools/reports/qa-2026-11-23',
  BASE = 'http://localhost:5173',
  API = 'http://127.0.0.1:3001';
mkdirSync(join(OUT, 'screenshots'), { recursive: true });
const prefix = 'TEST_QA_' + Date.now(),
  password = 'Test_QA_1234!';
const results = [],
  net = [],
  errors = [],
  fixtures = { users: [], records: {} };
let browser, rootCookie, adminCookie, db;
const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
const record = (id, status, detail) => {
  results.push({ id, status, detail });
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ prefix, results, errors, net, fixtures }, null, 2));
  console.log(id + ' ' + status + ' ' + JSON.stringify(detail ?? null).slice(0, 500));
};
async function test(id, fn) {
  try {
    record(id, 'пройден', await fn());
  } catch (e) {
    record(id, 'ошибка', { message: e.message, stack: e.stack?.split('\n').slice(0, 3) });
  }
}
async function api(path, body, cookie, method) {
  const r = await fetch(API + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = r.headers.get('content-type')?.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer());
  return { status: r.status, data, cookie: r.headers.get('set-cookie')?.split(';')[0] };
}
const login = async (email, pass = password) => {
  const r = await api('/api/auth/login', { email, password: pass });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.cookie;
};
const snapshot = async () => {
  const r = await api('/api/admin/data', undefined, adminCookie || rootCookie);
  assert.equal(r.status, 200);
  return r.data.db;
};
async function save(data) {
  const r = await api('/api/admin/data', { db: data }, adminCookie || rootCookie);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  db = r.data.db;
  return db;
}
async function nav(p, path) {
  await p.goto(BASE + path);
  if (path.split('?')[0] === '/admin') await p.locator('#admin-recent-heading, .adminGate [role=alert]').first().waitFor();
  else await p.locator('main,h1').first().waitFor();
}
async function shot(p, name) {
  await p.screenshot({ path: join(OUT, 'screenshots', name + '.png'), fullPage: true });
  return 'screenshots/' + name + '.png';
}
async function sign(p, email) {
  await nav(p, '/login');
  await p.locator('#f-email').fill(email);
  await p.locator('#f-pass').fill(password);
  await p.locator('form button[type=submit]').click();
  await p.waitForURL('**/account');
  await p.getByRole('heading', {name: 'Мой каталог', exact: true}).waitFor();
}
async function section(p, name) {
  await p
    .locator('.adminNavi')
    .filter({ hasText: new RegExp('^' + name) })
    .click();
}
async function openRow(p, name) {
  await p.getByRole('searchbox').fill(name);
  await p.locator('.workspaceRowTitle').first().click();
}
const next = (rows) => Math.max(0, ...rows.map((x) => x.id)) + 1;
const png =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEklEQVQImWNYufPSyp2XGCAUAD0aCNHd1B7EAAAAAElFTkSuQmCC';
async function counts() {
  const x = {};
  for (const table of [
    'users',
    'figure',
    'photo',
    'info',
    'kind',
    'author',
    'tag',
    'banner',
    'material_asset',
    'figure_tag',
    'user_note',
  ]) {
    try {
      x[table] = (await pool.query('SELECT count(*)::int AS n FROM public.' + table)).rows[0].n;
    } catch {
      x[table] = null;
    }
  }
  return x;
}
const before = await counts();
try {
  rootCookie = await login('admin@karbolit.local', 'admin1234');
  for (const kind of ['userA', 'userB', 'admin']) {
    const email = prefix.toLowerCase() + '_' + kind.toLowerCase() + '@example.invalid';
    const r = await api('/api/auth/register', {
      email,
      password,
      login: prefix + '_' + kind,
      name: prefix + ' ' + kind,
    });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    fixtures.users.push({ id: r.data.user.id, email, kind });
  }
  db = await snapshot();
  db.users.find((u) => u.id === fixtures.users[2].id).isAdmin = true;
  await save(db);
  adminCookie = await login(fixtures.users[2].email);
  db = await snapshot();
  function add(key, row) {
    const r = { id: next(db[key]), ...row };
    db[key].push(r);
    fixtures.records[key] = r.id;
    return r;
  }
  add('kinds', { name: prefix + '_kind', visible: true });
  add('authors', { name: prefix + '_author', text: 'TEST_ author', sourceText: '', sourceUrl: '' });
  add('tags', { tagText: prefix + '_tag' });
  add('figures', {
    name: prefix + '_figure',
    kindId: fixtures.records.kinds,
    authorId: fixtures.records.authors,
    visible: true,
    height: 12,
    length: 6,
    originalId: null,
    factoryName: prefix + '_factory',
    sourceText: 'TEST_ source',
    sourceUrl: 'https://example.invalid',
    final: false,
    comment: 'TEST_ private editorial',
  });
  add('photos', { figureId: fixtures.records.figures, isMain: true, picture: png, pictureCompressed: png, sort: 1 });
  db.figureTags.push({ figureId: fixtures.records.figures, tagId: fixtures.records.tags });
  add('banners', { name: prefix + '_banner', image: png, linkUrl: '/catalog', sortOrder: 999, visible: false });
  await save(db);
  const info = (
    await pool.query(
      "INSERT INTO public.info (name,text,info_date,create_date,modify_date,created_by,modified_by) VALUES ($1,$2,now(),now(),now(),'TEST_QA','TEST_QA') RETURNING id",
      [prefix + '_material', 'TEST_ Paragraph\n\n<script>window.__qaXss=true</script>'],
    )
  ).rows[0];
  fixtures.records.infos = info.id;
  record('SETUP', 'пройден', {
    prefix,
    records: fixtures.records,
    publicationAvailable: db.materialPublicationAvailable,
  });
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.QA_CHROMIUM ||
      'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  const guest = await browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    user = await browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    admin = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  for (const [role, c] of [
    ['guest', guest],
    ['user', user],
    ['admin', admin],
  ]) {
    c.setDefaultTimeout(6000);
    c.on('page', (p) => {
      p.on('pageerror', (e) => errors.push({ role, url: p.url(), message: e.message }));
      p.on('response', (r) => {
        if (r.status() >= 400) net.push({ role, url: r.url(), status: r.status() });
      });
    });
  }
  const g = await guest.newPage(),
    u = await user.newPage(),
    a = await admin.newPage();
  await test('PUB-01', async () => {
    const inventory = [];
    for (const path of [
      '/',
      '/catalog',
      '/carbolite',
      '/articles',
      '/article?id=' + info.id,
      '/figurine?id=' + fixtures.records.figures,
      '/login',
      '/account',
      '/admin',
      '/TEST_missing',
    ]) {
      await nav(g, path);
      inventory.push({
        path,
        title: await g.title(),
        headings: await g.locator('h1').allTextContents(),
        links: await g
          .locator('a')
          .evaluateAll((es) => es.map((e) => ({ text: e.innerText, href: e.getAttribute('href') }))),
      });
    }
    writeFileSync(join(OUT, 'inventory.json'), JSON.stringify(inventory, null, 2));
    assert.equal(errors.length, 0);
    return inventory.map((x) => ({ path: x.path, h1: x.headings }));
  });
  await test('PUB-02', async () => {
    for (const id of ['999999999', '-1', 'abc', '0']) {
      await nav(g, '/figurine?id=' + id);
      const h = await g.locator('h1').innerText();
      if (!/не найден/i.test(h)) {
        await shot(g, 'invalid-figure-id');
        throw new Error('id=' + id + ' открывает ' + h + ' вместо 404/не найдено');
      }
    }
  });
  await test('PUB-03', async () => {
    await nav(g, '/article?id=999999999');
    assert.match(await g.locator('h1').innerText(), /не найден/i);
  });
  await test('PUB-04', async () => {
    await nav(g, '/catalog');
    const box = g.getByRole('searchbox');
    await box.fill(prefix);
    assert.equal(await g.locator('.figureCard').count(), 1);
    assert.match(await g.locator('.figureCardTitle').innerText(), new RegExp(prefix));
    await box.fill('  ' + prefix + '  ');
    assert.equal(await g.locator('.figureCard').count(), 1);
    await box.fill('TEST_no_match_0000');
    assert.equal(await g.locator('.figureCard').count(), 0);
    await box.fill('');
    assert.equal(await g.locator('.figureCard').count(), 12);
  });
  await test('PUB-05', async () => {
    await g.getByRole('searchbox').fill(prefix);
    const href = await g.locator('.figureCardTitle a').getAttribute('href');
    await g.locator('.figureCardTitle a').click();
    assert.match(await g.locator('h1').innerText(), new RegExp(prefix));
    await g.reload();
    await g.waitForTimeout(300);
    assert.match(await g.locator('h1').innerText(), new RegExp(prefix));
    await shot(g, 'fixture-figure-desktop');
    assert.ok(
      href.includes('id=' + fixtures.records.figures),
      'Ссылка карточки ' + href + ' не содержит ID: копирование/новая сессия открывает другой объект',
    );
  });
  await test('PUB-06', async () => {
    await nav(g, '/catalog');
    await g.getByRole('button', { name: new RegExp('^' + prefix + '_tag') }).click();
    assert.equal(await g.locator('.figureCard').count(), 1);
    assert.match(await g.locator('.figureCardTitle').innerText(), new RegExp(prefix));
    return { filter: 'TEST tag', matches: 1 };
  });
  await test('PUB-07', async () => {
    await nav(g, '/catalog');
    await g.getByRole('button', { name: 'Сортировка', exact: true }).click();
    const options = await g.getByRole('listbox').innerText();
    await g
      .getByRole('option')
      .filter({ hasText: /названию/i })
      .getByRole('button')
      .click();
    const names = await g.locator('.figureCardTitle').allTextContents();
    assert.equal(names.length, 12);
    return { options, names };
  });
  await test('PUB-08', async () => {
    await nav(g, '/catalog');
    const before = await g.locator('.figureCardTitle').allTextContents();
    await shot(g, 'catalog-pagination-desktop');
    await g.getByRole('button', { name: '2', exact: true }).click();
    const after = await g.locator('.figureCardTitle').allTextContents();
    assert.notDeepEqual(after, before);
    await g.locator('.figureCardTitle a').first().click();
    await g.goBack();
    await g.locator('.figureCard').first().waitFor();
    assert.deepEqual(
      await g.locator('.figureCardTitle').allTextContents(),
      after,
      'Возврат из карточки сбрасывает страницу каталога на первую',
    );
  });
  await test('PUB-BACK', async () => {
    await nav(g, '/catalog');
    await g.getByRole('button', { name: '2', exact: true }).evaluate((el) => el.click());
    const titles = await g.locator('.figureCardTitle').allTextContents();
    await g.locator('.figureCardTitle a').first().click();
    await g.goBack();
    await g.locator('.figureCard').first().waitFor();
    assert.deepEqual(
      await g.locator('.figureCardTitle').allTextContents(),
      titles,
      'Кнопка Назад теряет страницу каталога',
    );
  });
  await test('PUB-NEWS', async () => {
    await nav(g, '/');
    const text = await g.locator('main').innerText();
    await shot(g, 'homepage-news');
    assert.ok(
      !text.includes('00 месяц 0000'),
      'Главная показывает 00 месяц 0000 и демонстрационные материалы вместо данных базы',
    );
  });
  await test('PUB-DATE', async () => {
    await pool.query('UPDATE public.info SET info_date=$1 WHERE id=$2', ['2026-11-23T00:00:00+03:00', info.id]);
    await nav(g, '/articles');
    const text = await g.locator('main').innerText();
    await nav(g, '/article?id=' + info.id);
    const detail = await g.locator('main').innerText();
    assert.ok(
      !(text.includes('22 ноября 2026') && detail.includes('23 ноября 2026')),
      'В списке дата TEST материала 22 ноября, в статье 23 ноября',
    );
  });
  await test('PUB-09', async () => {
    await nav(g, '/figurine?id=1');
    const counter = g.locator('.spGalleryStageLabel');
    await counter.waitFor();
    assert.equal(await counter.textContent(), '1');
    await g.getByRole('button', { name: 'Следующий ракурс' }).click();
    await g.waitForFunction(() => document.querySelector('.spGalleryStageLabel')?.textContent === '2');
    await g.locator('.gallerySlide').nth(1).click();
    await g.getByRole('dialog', { name: 'Фото статуэтки' }).waitFor();
    await g.getByRole('button', { name: 'Увеличить в 2 раза' }).click();
    assert.equal(await g.getByRole('button', { name: 'Показать целиком' }).count(), 1);
    await g.keyboard.press('Escape');
    await g.getByRole('button', { name: 'Предыдущий ракурс' }).click();
    await g.waitForFunction(() => document.querySelector('.spGalleryStageLabel')?.textContent === '1');
  });
  await test('PUB-10', async () => {
    await nav(g, '/catalog');
    await g.getByRole('button', { name: 'Хочу купить', exact: true }).first().click();
    assert.ok(await g.getByRole('dialog').isVisible());
    await g.keyboard.press('Escape');
    assert.equal(await g.getByRole('dialog').count(), 0, 'Escape не закрывает окно добавления в коллекцию у гостя');
  });
  await test('AUTH-01', async () => {
    await nav(u, '/login');
    await u.locator('#f-email').fill(fixtures.users[0].email);
    await u.locator('#f-pass').fill('WrongTest123');
    await u.locator('form button[type=submit]').click();
    await u.waitForTimeout(300);
    assert.match(await u.locator('form').innerText(), /Неверная почта или пароль/);
    assert.equal(await u.locator('#f-email').inputValue(), fixtures.users[0].email);
    await sign(u, fixtures.users[0].email);
    await u.reload();
    await u.waitForTimeout(350);
    assert.match(await u.locator('h1').innerText(), /мой каталог/i);
  });
  await test('AUTH-02', async () => {
    const r = await api('/api/auth/register', {
      email: fixtures.users[0].email,
      password,
      login: prefix + '_duplicate',
      name: 'TEST_ Duplicate',
    });
    assert.equal(r.status, 409);
    for (const body of [
      { email: 'bad', password },
      { email: 'test@example.invalid', password: 'short' },
      { email: prefix.toLowerCase() + 'bad@example.invalid', password, login: 'я', name: 'TEST' },
    ]) {
      const r = await api('/api/auth/register', body);
      assert.equal(r.status, 400);
    }
    return { duplicate: 409, invalid: 400 };
  });
  await test('ACL-01', async () => {
    for (const [cookie, expected] of [
      [undefined, 401],
      [await login(fixtures.users[0].email), 403],
    ]) {
      for (const path of ['/api/admin/data', '/api/auth/admin'])
        assert.equal((await api(path, undefined, cookie)).status, expected);
      assert.equal((await api('/api/admin/data', { db: {} }, cookie)).status, expected);
    }
    const d = (await api('/api/catalog')).data.db;
    assert.equal(d.users.length, 0);
    assert.equal(d.userNotes.length, 0);
    assert.ok(d.figures.every((f) => !('comment' in f)));
    assert.ok(!JSON.stringify(d).includes('scrypt'));
  });
  await test('ACL-02', async () => {
    await nav(u, '/admin');
    assert.match(await u.locator('h1').innerText(), /нет доступа/i);
    await nav(u, '/catalog');
    await u.locator('header button[aria-haspopup=menu]').click();
    assert.equal(await u.getByRole('menuitem', { name: 'Админка' }).count(), 0);
  });
  await test('ADMIN-01', async () => {
    await sign(a, fixtures.users[2].email);
    await nav(a, '/catalog');
    await a.locator('header button[aria-haspopup=menu]').click();
    assert.ok(await a.getByRole('menuitem', { name: 'Админка' }).isVisible());
    await a.getByRole('menuitem', { name: 'Админка' }).click();
    await a.getByRole('heading', { name: 'Обзор', exact: true }).waitFor();
    assert.equal(await a.locator('.adminNavi').count(), 8);
    assert.equal(await a.getByText(/экспорт/i).count(), 0);
    await shot(a, 'admin-desktop');
  });
  await test('ADMIN-02', async () => {
    await section(a, 'Метки');
    await a.getByRole('button', { name: /Добавить/ }).click();
    await a.getByLabel('Название *', { exact: true }).fill(prefix + '_ui_tag');
    await a.getByRole('button', { name: 'Создать', exact: true }).click();
    await a.waitForSelector('.workspaceSuccess');
    let d = await snapshot();
    const tag = d.tags.find((t) => t.tagText === prefix + '_ui_tag');
    assert.ok(tag);
    fixtures.uiTag = tag.id;
    await a.getByLabel('Название *', { exact: true }).fill(prefix + '_ui_tag_edit');
    await a.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await a.waitForTimeout(350);
    await a.reload();
    await a.waitForSelector('.workspaceToolbar');
    await section(a, 'Метки');
    await openRow(a, prefix + '_ui_tag_edit');
    assert.equal(await a.getByLabel('Название *', { exact: true }).inputValue(), prefix + '_ui_tag_edit');
  });
  await test('ADMIN-03', async () => {
    await a.getByLabel('Название *', { exact: true }).fill(prefix + '_UNSAVED');
    await a.getByRole('button', { name: 'Отмена', exact: true }).click();
    assert.ok(await a.getByText('Есть несохранённые изменения', { exact: true }).isVisible());
    await a.getByRole('button', { name: 'Выйти без сохранения', exact: true }).click();
    assert.ok(!(await snapshot()).tags.some((t) => t.tagText === prefix + '_UNSAVED'));
  });
  await test('ADMIN-04', async () => {
    await section(a, 'Статуэтки');
    await openRow(a, prefix + '_figure');
    await a.getByRole('tab', { name: 'Предпросмотр', exact: true }).click();
    const frame = a.frameLocator('.workspaceSitePreview');
    await frame.locator('h1').waitFor();
    assert.match(await frame.locator('h1').innerText(), new RegExp(prefix));
    await shot(a, 'figure-preview');
  });
  await test('ADMIN-05', async () => {
    await a.getByRole('tab', { name: 'Основное', exact: true }).click();
    await a.getByLabel('Название *', { exact: true }).fill(prefix + '_draft_name');
    await a.getByRole('tab', { name: 'Предпросмотр', exact: true }).click();
    await a.frameLocator('.workspaceSitePreview').locator('h1').waitFor();
    assert.match(await a.frameLocator('.workspaceSitePreview').locator('h1').innerText(), /_draft_name/i);
    assert.ok(!(await snapshot()).figures.some((f) => f.name === prefix + '_draft_name'));
    await a.getByRole('button', { name: 'Отмена', exact: true }).click();
    await a.getByRole('button', { name: 'Выйти без сохранения', exact: true }).click();
  });
  await test('ADMIN-06', async () => {
    await section(a, 'Материалы');
    if (!db.materialPublicationAvailable) {
      assert.ok(await a.getByRole('button', { name: /Добавить/ }).isDisabled());
      record('MATERIAL-PUBLICATION', 'заблокирован', 'В рабочей базе отсутствует info.visible, миграция не выполнена');
    }
    await openRow(a, prefix + '_material');
    await a.getByRole('tab', { name: 'Предпросмотр', exact: true }).click();
    await a.frameLocator('.workspaceSitePreview').locator('h1').waitFor();
    assert.match(await a.frameLocator('.workspaceSitePreview').locator('h1').innerText(), new RegExp(prefix));
    assert.ok(
      (await a.frameLocator('.workspaceSitePreview').locator('main').innerText()).includes(
        '<script>window.__qaXss=true</script>',
      ),
    );
    assert.equal(await a.locator('iframe').evaluate((el) => el.contentWindow.__qaXss), undefined);
  });
  await test('USER-01', async () => {
    await nav(u, '/catalog');
    await u.getByRole('searchbox').fill(prefix);
    await u.getByRole('button', { name: 'Хочу купить', exact: true }).click();
    await u.getByRole('dialog').waitFor();
    await u.locator('#plan-note').fill(prefix + '_PRIVATE_NOTE');
    await u.locator('#plan-price').fill('1234');
    await u
      .getByRole('dialog')
      .getByRole('button', { name: /сохранить/i })
      .click();
    await u.getByRole('button', { name: 'Есть в каталоге', exact: true }).click();
    await nav(u, '/account');
    await u.locator('.figureCard').first().waitFor();
    assert.equal(await u.locator('.figureCard').count(), 1);
    assert.match(await u.locator('.figureCardTitle').innerText(), new RegExp(prefix));
    await u.reload();
    await u.locator('.figureCard').first().waitFor();
    assert.equal(await u.locator('.figureCard').count(), 1);
    await shot(u, 'account-with-collection');
  });
  await test('USER-NOTES', async () => {
    const d = await snapshot();
    assert.ok(
      d.userNotes.some(
        (n) =>
          n.userId === fixtures.users[0].id &&
          n.figureId === fixtures.records.figures &&
          String(n.comment1).includes('_PRIVATE_NOTE'),
      ),
      'Заметка TEST_PRIVATE_NOTE сохраняется только в localStorage; в user_note нет записи и админ не может её просмотреть',
    );
  });
  await test('USER-02', async () => {
    await nav(u, '/account');
    await u.getByRole('button', { name: /редактировать/i }).click();
    await u.locator('#p-name').fill(prefix + '_PROFILE_CHANGED');
    await u.getByRole('button', { name: 'Сохранить', exact: true }).click();
    assert.match(await u.locator('main').innerText(), /_PROFILE_CHANGED/);
    await u.reload();
    await u.waitForTimeout(350);
    await shot(u, 'profile-after-refresh');
    assert.match(
      await u.locator('main').innerText(),
      /_PROFILE_CHANGED/,
      'Имя профиля после обновления возвращается к серверному значению',
    );
  });
  await test('USER-03', async () => {
    const another = await browser.newContext();
    const p = await another.newPage();
    await sign(p, fixtures.users[0].email);
    await p.locator('.figureCard').first().waitFor();
    const count = await p.locator('.figureCard').count();
    await another.close();
    assert.equal(count, 1, 'Коллекция не доступна во второй независимой сессии: ' + count);
  });
  await test('USER-04', async () => {
    const tab = await user.newPage();
    await nav(tab, '/account');
    await tab.locator('header button[aria-haspopup=menu]').click();
    await tab.getByRole('menuitem', { name: 'Выйти', exact: true }).click();
    await tab.waitForURL('**/login');
    await u.bringToFront();
    await u.waitForTimeout(450);
    const signed = await u.getByRole('heading', { name: 'Мой каталог', exact: true }).count();
    await shot(u, 'account-after-other-tab-logout');
    assert.equal(signed, 0, 'Кабинет в первой вкладке остаётся авторизованным после выхода во второй');
  });
  await test('USER-05', async () => {
    await sign(u, fixtures.users[0].email);
    await u.locator('.figureCard').first().waitFor();
    assert.equal(await u.locator('.figureCard').count(), 1, 'После выхода и повторного входа коллекция пуста');
  });
  await test('USER-06', async () => {
    await sign(u, fixtures.users[1].email);
    assert.equal(await u.locator('.figureCard').count(), 0);
    assert.ok(!(await u.locator('main').innerText()).includes('_PROFILE_CHANGED'));
  });
  await test('API-01', async () => {
    let d = await snapshot();
    const stale = structuredClone(d);
    d.figures.find((f) => f.id === fixtures.records.figures).factoryName = prefix + '_updated';
    await save(d);
    const r = await api('/api/admin/data', { db: stale }, adminCookie);
    assert.equal(r.status, 409);
    return { staleStatus: r.status };
  });
  await test('API-02', async () => {
    const d = await snapshot();
    d.figures.find((f) => f.id === fixtures.records.figures).height = -1;
    assert.equal((await api('/api/admin/data', { db: d }, adminCookie)).status, 400);
    assert.equal((await snapshot()).figures.find((f) => f.id === fixtures.records.figures).height, 12);
  });
  await test('API-03', async () => {
    const d = await snapshot();
    d.figures.find((f) => f.id === fixtures.records.figures).name = '';
    const r = await api('/api/admin/data', { db: d }, adminCookie);
    if (r.status === 200) {
      await pool.query('UPDATE public.figure SET name=$1 WHERE id=$2', [prefix + '_figure', fixtures.records.figures]);
      throw new Error('Сервер сохранил пустое обязательное название: HTTP 200');
    }
    assert.equal(r.status, 400);
  });
  await test('API-04', async () => {
    const d = await snapshot();
    d.figures.find((f) => f.id === fixtures.records.figures).sourceUrl = 'javascript:alert(1)';
    const r = await api('/api/admin/data', { db: d }, adminCookie);
    if (r.status === 200) {
      await pool.query('UPDATE public.figure SET source_url=$1 WHERE id=$2', [
        'https://example.invalid',
        fixtures.records.figures,
      ]);
      throw new Error('Сервер сохраняет sourceUrl javascript:alert(1): HTTP 200');
    }
    assert.equal(r.status, 400);
  });
  await test('API-05', async () => {
    const d = await snapshot();
    const id = next(d.tags);
    d.tags.push({ id, tagText: prefix + '_tag' });
    const r = await api('/api/admin/data', { db: d }, adminCookie);
    if (r.status === 200) {
      await pool.query('DELETE FROM public.tag WHERE id=$1 AND tag_text=$2', [id, prefix + '_tag']);
      throw new Error('API создаёт дубликат метки, хотя форма запрещает: HTTP 200');
    }
    assert.equal(r.status, 409);
  });
  await test('ACL-03', async () => {
    const d = await snapshot();
    d.figures.find((f) => f.id === fixtures.records.figures).visible = false;
    await save(d);
    const pub = (await api('/api/catalog')).data.db;
    assert.ok(!pub.figures.some((f) => f.id === fixtures.records.figures));
    assert.equal((await api('/api/photos/' + fixtures.records.photos)).status, 404);
    assert.equal((await api('/api/photos/' + fixtures.records.photos, undefined, adminCookie)).status, 200);
    await nav(g, '/figurine?id=' + fixtures.records.figures);
    const h = await g.locator('h1').innerText();
    assert.match(h, /не найден/i, 'Скрытый ID подменяется другим видимым предметом: ' + h);
  });
  await test('ACL-04', async () => {
    let d = await snapshot();
    const actor = d.users.find((x) => x.id === fixtures.users[2].id);
    actor.isAdmin = false;
    assert.equal((await api('/api/admin/data', { db: d }, adminCookie)).status, 400);
    d = await snapshot();
    d.users.find((x) => x.id === fixtures.users[0].id).name = 'TEST_forbidden';
    assert.equal((await api('/api/admin/data', { db: d }, adminCookie)).status, 403);
    d = await snapshot();
    d.userNotes.push({ id: 9999999, userId: fixtures.users[0].id, figureId: fixtures.records.figures });
    assert.equal((await api('/api/admin/data', { db: d }, adminCookie)).status, 403);
  });
  await test('ACL-05', async () => {
    const cookie = await login(fixtures.users[0].email);
    const d = await snapshot();
    d.users.find((x) => x.id === fixtures.users[0].id).isBlocked = true;
    await save(d);
    assert.equal((await api('/api/auth/me', undefined, cookie)).status, 401);
    assert.equal((await api('/api/auth/login', { email: fixtures.users[0].email, password })).status, 403);
    const fresh = await snapshot();
    fresh.users.find((x) => x.id === fixtures.users[0].id).isBlocked = false;
    await save(fresh);
  });
  await test('FILE-01', async () => {
    const pdf = Buffer.from('%PDF-1.7\nTEST_QA fixture\n%%EOF');
    const r = await fetch(
      API + '/api/admin/materials/' + info.id + '/files?name=' + encodeURIComponent('TEST_ книга пробел.pdf'),
      { method: 'POST', headers: { Cookie: adminCookie }, body: pdf },
    );
    assert.equal(r.status, 201);
    const file = (await r.json()).file;
    fixtures.asset = file.id;
    const down = await fetch(API + file.url);
    assert.equal(down.status, 200);
    assert.deepEqual(Buffer.from(await down.arrayBuffer()), pdf);
    assert.equal(
      (
        await fetch(API + '/api/admin/materials/' + info.id + '/files?name=TEST_anon.pdf', {
          method: 'POST',
          body: pdf,
        })
      ).status,
      401,
    );
  });
  await test('FILE-02', async () => {
    for (const [name, body] of [
      ['TEST_empty.pdf', Buffer.alloc(0)],
      ['TEST_bad.exe', Buffer.from('MZnotimage')],
      ['TEST_svg.svg', Buffer.from('<svg onload="alert(1)"></svg>')],
    ]) {
      const r = await fetch(API + '/api/admin/materials/' + info.id + '/files?name=' + name, {
        method: 'POST',
        headers: { Cookie: adminCookie },
        body,
      });
      assert.ok([400, 415].includes(r.status), name + ': ' + r.status);
    }
    return { invalidRejected: true };
  });
  await test('FILE-03', async () => {
    const r = await fetch(API + '/api/admin/materials/' + info.id + '/files?name=TEST_fake.png', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: Buffer.from('%PDF-1.7\nTEST_fake\n%%EOF'),
    });
    const data = await r.json();
    assert.equal(r.status, 201);
    assert.equal(data.file.mime, 'application/pdf');
    return { observation: 'MIME определён по содержимому, расширение не используется как доверенный тип', status: r.status, mime: data.file.mime };
  });
  await test('FILE-04', async () => {
    const d = await snapshot();
    const photo = d.photos.find((p) => p.id === fixtures.records.photos);
    photo.picture = 'data:image/png;base64,' + Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64');
    const r = await api('/api/admin/data', { db: d }, adminCookie);
    if (r.status === 200) throw new Error('Повреждённый PNG из 4 байт сохранён как фотография: HTTP 200');
    assert.equal(r.status, 415);
  });
  await test('NET-01', async () => {
    const c = await browser.newContext();
    const p = await c.newPage();
    await nav(p, '/login');
    await p.locator('#f-email').fill(fixtures.users[1].email);
    await p.locator('#f-pass').fill(password);
    await p.route('**/api/auth/login', (r) => r.abort());
    await p.locator('form button[type=submit]').click();
    await p.waitForTimeout(250);
    assert.ok(!(await p.locator('form button[type=submit]').isDisabled()));
    assert.match(await p.locator('form').innerText(), /Сервер недоступен/);
    assert.equal(await p.locator('#f-email').inputValue(), fixtures.users[1].email);
    await p.unroute('**/api/auth/login');
    await p.locator('form button[type=submit]').click();
    await p.waitForURL('**/account');
  await p.getByRole('heading', {name: 'Мой каталог', exact: true}).waitFor();
    await c.close();
  });
  await test('NET-02', async () => {
    await nav(a, '/admin');
    await section(a, 'Метки');
    await openRow(a, prefix + '_tag');
    await a.getByLabel('Название *', { exact: true }).fill(prefix + '_network_draft');
    await a.route('**/api/admin/data', async (r) => {
      if (r.request().method() === 'POST') await r.abort();
      else await r.continue();
    });
    await a.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await a.waitForTimeout(300);
    assert.ok(!(await a.getByRole('button', { name: 'Сохранить', exact: true }).isDisabled()));
    assert.equal(await a.getByLabel('Название *', { exact: true }).inputValue(), prefix + '_network_draft');
    assert.equal(await a.locator('.workspaceSuccess').count(), 0);
    await a.unroute('**/api/admin/data');
    await a.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await a.waitForTimeout(350);
    assert.ok((await snapshot()).tags.some((t) => t.tagText === prefix + '_network_draft'));
  });
  for (const [width, height] of [
    [1440, 1000],
    [768, 1024],
    [390, 844],
  ])
    await test('UI-' + width, async () => {
      await g.setViewportSize({ width, height });
      const layouts = [];
      for (const path of ['/', '/catalog', '/figurine?id=1', '/articles', '/login']) {
        await nav(g, path);
        const layout = await g.evaluate(() => ({
          width: innerWidth,
          scroll: document.documentElement.scrollWidth,
          grid: [...document.querySelectorAll('.figureCard')].slice(0, 2).map((x) => {
            const b = x.getBoundingClientRect();
            const f = x.querySelector('figure').getBoundingClientRect();
            return { width: b.width, frameWidth: f.width, frameHeight: f.height };
          }),
          overflow: [...document.querySelectorAll('body *')]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return r.width > 0 && r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed';
            })
            .slice(0, 6)
            .map((e) => ({ tag: e.tagName, cls: e.className, right: e.getBoundingClientRect().right })),
        }));
        layouts.push({ path, ...layout });
        if (width === 390) await shot(g, 'mobile-' + path.split('?')[0].replaceAll('/', '_'));
      }
      writeFileSync(join(OUT, 'layout-' + width + '.json'), JSON.stringify(layouts, null, 2));
      assert.ok(
        layouts.every((x) => x.scroll <= width + 1),
        'Горизонтальное переполнение: ' + JSON.stringify(layouts.filter((x) => x.scroll > width + 1)),
      );
      return layouts;
    });
  await test('UI-ADMIN-MOBILE', async () => {
    await a.setViewportSize({ width: 390, height: 844 });
    await nav(a, '/admin');
    await shot(a, 'admin-mobile');
    const layout = await a.evaluate(() => ({
      viewport: innerWidth,
      width: document.documentElement.scrollWidth,
      main: document.querySelector('main').getBoundingClientRect().toJSON(),
      nav: document.querySelector('nav').getBoundingClientRect().toJSON(),
    }));
    assert.ok(layout.width <= 392, JSON.stringify(layout));
    return layout;
  });
  await test('UI-ZOOM-200', async () => {
    await g.setViewportSize({ width: 720, height: 500 });
    await nav(g, '/catalog');
    await shot(g, 'catalog-effective-200-percent');
    assert.ok(await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    return { method: 'Viewport 720 CSS px simulates 200% on 1440 screen; native browser zoom not tested' };
  });
  await test('TECH-01', async () => {
    assert.equal(errors.length, 0, JSON.stringify(errors));
    return { pageErrors: errors, networkFailures: net.length };
  });
  await test('CLEANUP-UI', async () => {
    await a.setViewportSize({ width: 1440, height: 1000 });
    await section(a, 'Метки');
    await openRow(a, prefix + '_ui_tag_edit');
    await a.getByRole('button', { name: /Удалить метка/ }).click();
    await a.getByRole('button', { name: 'Удалить', exact: true }).click();
    await a.locator('form').waitFor({ state: 'detached' });
    assert.ok(!(await snapshot()).tags.some((t) => t.id === fixtures.uiTag));
  });
} catch (e) {
  record('HARNESS', 'заблокирован', { message: e.message, stack: e.stack });
} finally {
  await browser?.close();
  const cleanup = {};
  try {
    const assets = (
      await pool.query(
        'SELECT a.id,a.storage_key FROM public.material_asset a JOIN public.info i ON i.id=a.info_id WHERE i.name LIKE $1',
        [prefix + '%'],
      )
    ).rows;
    for (const asset of assets) {
      const r = await api('/api/admin/material-files/' + asset.id, undefined, adminCookie, 'DELETE');
      cleanup['asset' + asset.id] = r.status;
    }
    if (fixtures.records.figures) {
      await pool.query('DELETE FROM public.figure_tag WHERE figure_id=$1', [fixtures.records.figures]);
      await pool.query('DELETE FROM public.photo WHERE figure_id=$1', [fixtures.records.figures]);
      await pool.query('DELETE FROM public.user_note WHERE figure_id=$1', [fixtures.records.figures]);
      await pool.query('DELETE FROM public.figure WHERE id=$1', [fixtures.records.figures]);
    }
    for (const [table, col] of [
      ['banner', 'name'],
      ['info', 'name'],
      ['tag', 'tag_text'],
      ['author', 'name'],
      ['kind', 'name'],
    ])
      cleanup[table] = (
        await pool.query('DELETE FROM public.' + table + ' WHERE ' + col + ' LIKE $1', [prefix + '%'])
      ).rowCount;
    for (const user of fixtures.users) for (const file of ['wserver/data/collections/'+user.id+'.json','wserver/uploads/avatars/'+user.id+'.jpg']) { try { unlinkSync(file); } catch(e) { if (e.code !== 'ENOENT') throw e; } }
    cleanup.users = (await pool.query('DELETE FROM public.users WHERE login LIKE $1', [prefix + '%'])).rowCount;
    const after = await counts();
    cleanup.before = before;
    cleanup.after = after;
    cleanup.countsRestored = JSON.stringify(before) === JSON.stringify(after);
    record('CLEANUP', 'пройден', cleanup);
  } catch (e) {
    record('CLEANUP', 'ошибка', e.message);
  }
  await pool.end();
  writeFileSync(
    join(OUT, 'results.json'),
    JSON.stringify({ prefix, results, errors, net, fixtures, cleanup }, null, 2),
  );
}

process.exitCode = results.some((result) => result.status === 'ошибка') ? 1 : 0;
