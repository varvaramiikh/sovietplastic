import { spawn } from 'node:child_process';
import { chromium } from '../.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import assert from 'node:assert/strict';

const out = '.qa-tools/reports/qa-2026-11-27/material-cover';
mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5181'], { stdio: 'ignore', env: { ...process.env, VITE_STATIC_DEMO: 'false' } });
const base = 'http://127.0.0.1:5181';
const results = [], errors = [];
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  assert.ok(ready, 'Vite did not start');
  const png = await sharp({ create: { width: 480, height: 320, channels: 3, background: '#a9b9d2' } }).png().toBuffer();
  const image = 'data:image/png;base64,' + png.toString('base64');
  const db = {
    v: 2, figures: [], kinds: [], authors: [], tags: [], figureTags: [], photos: [], banners: [],
    infos: [
      { id: 1, name: 'Материал с фотографией', text: 'Первый абзац статьи.\n\nВторой абзац статьи.', visible: true, infoDate: '2026-11-27' },
      { id: 2, name: 'Материал без изображения', text: 'Только текст материала.', visible: true, infoDate: '2026-11-26' },
    ],
    materialFiles: [
      { id: 10, infoId: 1, mime: 'application/pdf', fileName: 'Книга.pdf', url: '/api/material-files/10', sizeBytes: 1024 },
      { id: 11, infoId: 1, mime: 'image/png', fileName: 'Обложка.png', url: image, sizeBytes: png.length },
      { id: 12, infoId: 1, mime: 'image/png', fileName: 'Дополнительное фото.png', url: image, sizeBytes: png.length },
    ],
  };
  browser = await chromium.launch({ headless: true, executablePath: process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe' });
  const context = await browser.newContext();
  await context.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ status: route.request().url().includes('/auth/') ? 401 : 200, json: route.request().url().includes('/auth/') ? { message: 'Войдите в аккаунт.' } : { db } }));
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(base + '/articles');
    const card = page.locator('.contentRow').first();
    await card.waitFor();
    const listBreadcrumbs = await page.getByRole('navigation', { name: 'Навигационная цепочка' }).boundingBox();
    assert.equal(await card.locator('img').getAttribute('src'), image);
    const layout = await card.evaluate(el => {
      const image = el.querySelector('figure').getBoundingClientRect(), text = el.querySelector('h2').getBoundingClientRect();
      return { imageRight: image.right, textLeft: text.left, imageTop: image.top, textTop: text.top, scroll: document.documentElement.scrollWidth, width: innerWidth };
    });
    assert.ok(layout.imageRight < layout.textLeft, JSON.stringify(layout));
    assert.ok(Math.abs(layout.imageTop - layout.textTop) < 100, JSON.stringify(layout));
    assert.ok(layout.scroll <= width + 1, JSON.stringify(layout));
    await page.screenshot({ path: `${out}/list-${width}.png`, fullPage: true });
    results.push({ scenario: 'First attached image beside list text', width, passed: true });
    await card.click();
    await page.locator('.articleCover img').waitFor();
    const breadcrumbs = page.getByRole('navigation', { name: 'Навигационная цепочка' });
    assert.equal((await breadcrumbs.textContent()).replace(/\s*\/\s*/g, ' / ').trim(), 'Главная / Материалы / Материал с фотографией');
    assert.equal(await breadcrumbs.getByRole('link', { name: 'Главная', exact: true }).getAttribute('href'), '/');
    assert.equal(await breadcrumbs.getByRole('link', { name: 'Материалы', exact: true }).getAttribute('href'), '/articles');
    const articleBreadcrumbs = await breadcrumbs.boundingBox();
    assert.ok(Math.abs(articleBreadcrumbs.x - listBreadcrumbs.x) < 1, 'Breadcrumbs must share the list page left margin');
    assert.ok(Math.abs(articleBreadcrumbs.y - listBreadcrumbs.y) < 1, 'Breadcrumbs must share the list page vertical position');
    assert.equal(await page.getByAltText('Обложка.png', { exact: true }).count(), 1);
    assert.equal(await page.getByAltText('Дополнительное фото.png', { exact: true }).count(), 1);
    assert.equal(await page.getByRole('link', { name: /Скачать PDF: Книга.pdf/ }).count(), 1);
    const order = await page.locator('article').evaluate(el => {
      const cover = el.querySelector('.articleCover'), text = [...el.querySelectorAll('p')].find(p => p.textContent === 'Первый абзац статьи.');
      return !!(cover.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    assert.ok(order, 'Cover must precede article text');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: `${out}/article-${width}.png`, fullPage: true });
    results.push({ scenario: 'Cover before article body, no duplicate, other attachments retained', width, passed: true });
  }
  await page.goto(base + '/article?id=2');
  await page.getByRole('heading', { name: 'Материал без изображения', exact: true }).waitFor();
  assert.equal(await page.locator('.articleCover').count(), 0);
  assert.ok((await page.locator('article').innerText()).includes('Только текст материала.'));
  results.push({ scenario: 'Article without image remains readable', passed: true });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ passed: results.length, errors }, null, 2));
} catch (e) {
  results.push({ passed: false, error: e.message });
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
  writeFileSync(out + '/results.json', JSON.stringify({ method: 'Browser API fixtures; no database writes', results, errors }, null, 2));
}
