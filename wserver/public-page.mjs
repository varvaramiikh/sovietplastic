import { readFileSync } from 'node:fs';

const shellPath = process.env.APP_SHELL_PATH;
const shell = shellPath ? readFileSync(shellPath, 'utf8') : null;
const escapeHtml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export async function servePublicPage(req, res, dataStore) {
  if (!shell || (req.method !== 'GET' && req.method !== 'HEAD')) return false;
  const url = new URL(req.url, 'http://localhost');
  const kind = url.pathname.replace(/\/$/, '').slice(1);
  if (kind !== 'figurine' && kind !== 'article') return false;

  if (!dataStore) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : 'Страница временно недоступна.');
    return true;
  }

  const name = await dataStore.readPublicPageName(kind, url.searchParams.get('id'));
  const figurine = kind === 'figurine';
  const missing = figurine ? 'Статуэтка не найдена' : 'Материал не найден';
  const back = figurine ? '<a href="/catalog">Вернуться в каталог</a>' : '<a href="/articles">Вернуться к материалам</a>';
  const title = escapeHtml(name ?? missing);
  const meta = name ? `<meta property="og:title" content="${title}" />` : '<meta name="robots" content="noindex" />';
  let html = shell.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>\n    ${meta}`);
  if (!name) {
    html = html.replace(/(<div id="root">)[\s\S]*?(<\/div>\s*<\/body>)/,
      (_match, root, ending) => `${root}<main><h1>${title}</h1>${back}</main>${ending}`);
  }
  res.writeHead(name ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(req.method === 'HEAD' ? undefined : html);
  return true;
}
