import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = process.env.QA_OUTPUT || '.qa-tools/reports/qa-2026-11-25/remaining-fixes';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.QA_CHROMIUM ||
    'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const errors = [],
  warnings = [],
  results = [];
const context = await browser.newContext({ timezoneId: 'Europe/Moscow' });
const p = await context.newPage();
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => {
  if (['warning', 'error'].includes(m.type())) warnings.push(m.text());
});
const nav = async (path) => {
  await p.goto('http://localhost:5173' + path);
  await p.locator('main').waitFor();
};
async function test(name, run) {
  try {
    await run();
    results.push({ name, passed: true });
    console.log('PASS', name);
  } catch (e) {
    results.push({ name, passed: false, error: e.message });
    console.log('FAIL', name, e.message);
  }
}
try {
  await test('Invalid IDs ignore stale local selection', async () => {
    await nav('/catalog');
    await p.locator('.figureCard').first().waitFor();
    await p.evaluate(() => localStorage.setItem('sp-item', '1'));
    for (const id of ['', '0', '-1', 'abc', '999999999999999999999']) {
      await nav('/figurine?id=' + id);
      await p.getByRole('heading', { name: 'Статуэтка не найдена', exact: true }).waitFor();
    }
  });
  await test('Search, sort and page survive reload and Back', async () => {
    await nav('/catalog?q=а&sort=title&page=2');
    await p.locator('.figureCard').first().waitFor();
    const titles = await p.locator('.figureCardTitle').allTextContents();
    const search = new URL(p.url()).search;
    await p.reload();
    await p.locator('.figureCard').first().waitFor();
    assert.deepEqual(await p.locator('.figureCardTitle').allTextContents(), titles);
    await p.locator('.figureCardTitle a').first().click();
    await p.locator('h1').waitFor();
    await p.goBack();
    await p.locator('.figureCard').first().waitFor();
    assert.equal(new URL(p.url()).search, search);
    assert.deepEqual(await p.locator('.figureCardTitle').allTextContents(), titles);
  });
  await test('Guest dialog traps focus and restores trigger', async () => {
    await nav('/catalog');
    const trigger = p.getByRole('button', { name: 'Хочу купить', exact: true }).first();
    await trigger.click();
    await p.getByRole('dialog').waitFor();
    for (const key of [...Array(15).fill('Tab'), ...Array(15).fill('Shift+Tab')]) {
      await p.keyboard.press(key);
      assert.ok(await p.evaluate(() => !!document.activeElement?.closest('[role=dialog]')));
    }
    await p.keyboard.press('Escape');
    await p.getByRole('dialog').waitFor({ state: 'detached' });
    assert.ok(await trigger.evaluate((el) => el === document.activeElement));
    assert.equal(await p.locator('[inert]').count(), 0);
  });
  await test('Sort keyboard selection and Escape focus', async () => {
    await nav('/catalog');
    const trigger = p.getByRole('button', { name: 'Сортировка', exact: true });
    await trigger.click();
    await p.keyboard.press('ArrowUp');
    assert.ok(
      await p
        .getByRole('option')
        .last()
        .getByRole('button')
        .evaluate((el) => el === document.activeElement),
    );
    await p.keyboard.press('Home');
    assert.ok(
      await p
        .getByRole('option')
        .first()
        .getByRole('button')
        .evaluate((el) => el === document.activeElement),
    );
    await p.keyboard.press('End');
    await p.keyboard.press('Enter');
    await p.getByRole('listbox').waitFor({ state: 'detached' });
    assert.equal(new URL(p.url()).searchParams.get('sort'), 'title');
    await trigger.click();
    await p.keyboard.press('Escape');
    assert.ok(await trigger.evaluate((el) => el === document.activeElement));
  });
  await test('Home materials and dates are timezone independent', async () => {
    await nav('/');
    const articles = await p
      .locator('main article')
      .evaluateAll((es) =>
        es
          .map((el) => ({
            href: el.querySelector('h3 a')?.getAttribute('href'),
            title: el.querySelector('h3')?.textContent.trim(),
            date: el.querySelector('p')?.textContent.trim(),
          }))
          .filter((x) => x.href?.startsWith('/article?')),
      );
    assert.ok(articles.length > 0);
    const west = await browser.newContext({ timezoneId: 'America/Los_Angeles' });
    const page = await west.newPage();
    try {
      await page.goto('http://localhost:5173/');
      await page.locator('main article').first().waitFor();
      for (const article of articles) {
        assert.equal(
          await page
            .locator('main article')
            .filter({ has: page.locator('h3 a[href="' + article.href + '"]') })
            .locator('p')
            .first()
            .innerText(),
          article.date,
        );
        await nav(article.href);
        assert.equal((await p.locator('h1').textContent()).trim(), article.title);
        assert.ok((await p.locator('main').innerText()).includes(article.date));
      }
    } finally {
      await west.close();
    }
  });
  await test('No runtime errors or React ref warnings', async () => {
    assert.deepEqual(errors, []);
    assert.deepEqual(
      warnings.filter((x) => /ref|function components|uncaught/i.test(x)),
      [],
    );
  });
} finally {
  await browser.close();
  writeFileSync(OUT + '/navigation.json', JSON.stringify({ results, errors, warnings }, null, 2));
}
if (results.some((x) => !x.passed)) process.exitCode = 1;
