import { isStaticDemo } from '@/shared/lib/urls';
import { createRoot } from 'react-dom/client';
import '@fontsource/onest/200.css';
import '@fontsource/onest/300.css';
import '@fontsource/onest/400.css';
import '@fontsource/onest/500.css';
import '@fontsource/onest/600.css';
import App from '@/app/App.tsx';
import { authRequest } from '@/api/auth';
import { cacheUser } from '@/features/auth/model/auth';
import { loadCollection } from '@/features/collection/model/collection';
import { loadServerDb, setPreviewDb } from '@/data/serverDb';
import { startMetrika } from '@/shared/lib/metrika';

async function start() {
  if (new URLSearchParams(location.search).get('adminPreview') === '1' && window.parent !== window) {
    try {
      await authRequest('admin');
      const root = createRoot(document.getElementById('root')!);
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
        root.render(<App key={++version} />);
      });
      window.parent.postMessage({ type: 'karbolit-preview-ready' }, location.origin);
    } catch {
      document.getElementById('root')!.textContent = 'Для предпросмотра войдите в аккаунт администратора.';
    }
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
    try { await loadCollection(); } catch {  }
    try {
      await loadServerDb();
    } catch {
      const root = document.getElementById('root')!;
      root.textContent =
        'Не удалось загрузить данные сайта. Проверьте PostgreSQL и сервер (npm.cmd run server), затем обновите страницу.';
      return;
    }
  }
  createRoot(document.getElementById('root')!).render(<App />);
}
startMetrika();
void start();
