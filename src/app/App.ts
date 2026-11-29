import { lazy, type ComponentType } from 'react';
import { ROUTES, DESIGN_ROUTES } from './routes';

type Loader = () => Promise<{ default: ComponentType }>;

const PAGES: Record<string, Loader> = {
  [ROUTES.Main]: () => import('@/pages/MainPage/index.tsx'),
  [ROUTES.Catalog]: () => import('@/pages/CatalogPage/index.tsx'),
  [ROUTES.Figurine]: () => import('@/pages/FigurinePage/index.tsx'),
  [ROUTES.Carbolite]: () => import('@/pages/CarbolitePage/index.tsx'),
  [ROUTES.Materials]: () => import('@/pages/MaterialsPage/index.tsx'),
  [ROUTES.Article]: () => import('@/pages/ArticlePage/index.tsx'),
  [ROUTES.Login]: () => import('@/pages/LoginPage/index.tsx'),
  [ROUTES.Account]: () => import('@/pages/AccountPage/index.tsx'),
  [ROUTES.Admin]: () => import('@/pages/AdminPage/index.tsx'),
  [DESIGN_ROUTES.SiteHeader]: () => import('@/widgets/site-header/site-header.tsx'),
  [DESIGN_ROUTES.SiteFooter]: () => import('@/widgets/site-footer/site-footer.tsx'),
};

const cache = new Map<string, ComponentType>();
export function pageFor(path: string): ComponentType | null {
  const load = PAGES[path];
  if (!load) return null;
  let C = cache.get(path);
  if (!C) {
    C = lazy(load);
    cache.set(path, C);
  }
  return C;
}

