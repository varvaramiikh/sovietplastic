export const ROUTES = {
  Main: '/',
  Catalog: '/catalog',
  Figurine: '/figurine',
  Carbolite: '/carbolite',
  Materials: '/articles',
  Article: '/article',
  Login: '/login',
  Account: '/account',
  Admin: '/admin',
} as const;

export const DESIGN_ROUTES = {
  SiteHeader: '/_design/site-header',
  SiteFooter: '/_design/site-footer',
} as const;

export function toRoute(href: string): string {
  const m = href.match(/^(?:\.\/|\/)?([A-Z][A-Za-z]*)\.dc\.html(#.*)?$/);
  if (!m) return href;
  const base = (ROUTES as Record<string, string>)[m[1]];
  if (!base) return href;
  return m[2] ? (base === '/' ? '/' + m[2] : base + m[2]) : base;
}
