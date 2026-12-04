import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = process.env.QA_OUTPUT || '.qa-tools/reports/qa-2026-11-23';
mkdirSync(OUT + '/screenshots', {recursive:true});
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const logs = [],
  requests = [],
  broken = [],
  pages = [];
p.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) logs.push({ type: m.type(), text: m.text() });
});
p.on('pageerror', (e) => logs.push({ type: 'pageerror', text: e.message }));
p.on('response', (r) => {
  if (r.status() >= 400) requests.push({ url: r.url(), status: r.status() });
});
try {
  await p.goto('http://localhost:5173/catalog');
  await p.locator('.figureCard').first().waitFor();
  const count = Number((await p.locator('.sitePageSummary').innerText()).match(/из (\d+)/)[1]);
  for (let n = 1; n <= count; n++) {
    if (n > 1) await p.getByRole('button', { name: String(n), exact: true }).evaluate((e) => e.click());
    await p.waitForFunction(() => [...document.querySelectorAll('.figureCard img')].every((i) => i.complete));
    const cards = await p
      .locator('.figureCard')
      .evaluateAll((es) =>
        es.map((e) => ({
          title: e.querySelector('h3')?.innerText,
          src: e.querySelector('img')?.getAttribute('src'),
          width: e.querySelector('img')?.naturalWidth,
          height: e.querySelector('img')?.naturalHeight,
        })),
      );
    pages.push({ page: n, count: cards.length });
    broken.push(...cards.filter((x) => !x.width).map((c) => ({ page: n, ...c })));
  }
  for (const path of [
    '/',
    '/articles',
    '/article?id=1',
    '/article?id=2',
    '/article?id=3',
    '/carbolite',
    '/login',
    '/account',
    '/TEST_missing',
  ]) {
    await p.goto('http://localhost:5173' + path);
    await p.waitForTimeout(120);
    if (path === '/article?id=1')
      await p.screenshot({ path: OUT + '/screenshots/legacy-article.png', fullPage: true });
  }
  console.log(
    JSON.stringify({
      pages: pages.length,
      cards: pages.reduce((n, p) => n + p.count, 0),
      broken,
      logs: logs.length,
      failedRequests: requests.length,
    }),
  );
  writeFileSync(
    OUT + '/resources.json',
    JSON.stringify(
      {
        browserVersion: browser.version(),
        method: 'All public catalog pages traversed; image decode checked in Chromium',
        pages,
        broken,
        logs,
        requests,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
