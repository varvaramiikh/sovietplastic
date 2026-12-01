import { requestCatalog, requestCatalogTypesVisibility } from '@/api/catalog';
import { isStaticDemo } from '@/shared/lib/urls';

let catalog: any = null;
let administration: any = null;
export function readServerDb(admin = false) {
  return admin ? administration : catalog;
}
export async function loadServerDb(admin = false) {
  if (isStaticDemo) return null;
  const db = await requestCatalog(admin ? '/api/admin/data' : '/api/catalog');
  if (admin) administration = db; else catalog = db;
  return db;
}
export async function saveServerDb(db: any) {
  const saved = await requestCatalog('/api/admin/data', db);
  administration = saved;
  notifyCatalogUpdated();
  return saved;
}

export async function saveCatalogTypesVisibility(showCatalogTypes: boolean) {
  const saved = await requestCatalogTypesVisibility(showCatalogTypes);
  if (administration) administration = { ...administration, showCatalogTypes: saved };
  if (catalog) catalog = { ...catalog, showCatalogTypes: saved };
  notifyCatalogUpdated();
  return saved;
}

function notifyCatalogUpdated() {
  try { localStorage.setItem('sp-catalog-updated', String(Date.now())); } catch {}
  window.dispatchEvent(new Event('sp-catalog-updated'));
}

export function setPreviewDb(db: any) { catalog = db; }
