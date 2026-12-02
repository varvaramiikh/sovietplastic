import { isStaticDemo, routePath } from '@/shared/lib/urls';
import { authRequest } from '@/api/auth';
import { cacheUser } from '@/features/auth/model/auth';
import { loadCollection } from '@/features/collection/model/collection';
import { loadServerDb, setPreviewDb } from '@/data/serverDb';

export async function start(render: (version?: number, retryCatalog?: () => Promise<void>) => void) {
  if (new URLSearchParams(location.search).get('adminPreview') === '1' && window.parent !== window) {
    try {
      await authRequest('admin');
      document.addEventListener(
        'click',
        (event) => {
          const target = event.target instanceof Element ? event.target : null;
          const anchor = target?.closest('a');
          const download = anchor?.getAttribute('href')?.startsWith('/api/material-files/');
          if ((anchor && !download) || target?.closest('header button, .collectionAction, .modalTextButton')) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        true,
      );
      let version = 0;
      window.addEventListener('message', (event) => {
        if (
          event.origin !== location.origin ||
          event.source !== window.parent ||
          event.data?.type !== 'karbolit-preview'
        )
          return;
        setPreviewDb(event.data.db);
        render(++version);
      });
      window.parent.postMessage({ type: 'karbolit-preview-ready' }, location.origin);
    } catch {
      document.getElementById('root')!.textContent = 'Для предпросмотра войдите в аккаунт администратора.';
    }
    return;
  }
  if (routePath(location.pathname) === '/login') {
    render();
    return;
  }
  if (!isStaticDemo) {
    try {
      const { user } = await authRequest('me');
      cacheUser(user);
    } catch {
      localStorage.removeItem('sp-auth');
      localStorage.removeItem('sp-admin');
    }
    try {
      await loadCollection();
    } catch {}
    const loadCatalog = async () => {
      try {
        await loadServerDb();
        render();
      } catch {
        render(undefined, loadCatalog);
      }
    };
    await loadCatalog();
    return;
  }
  render();
}
