import { routePath, isStaticDemo } from '@/shared/lib/urls';
import CollectionStatus from '@/features/collection/ui/collection-status/collection-status.tsx';
import DemoNotice from '@/widgets/demo-notice/demo-notice.tsx';
import { lazy, Suspense, useState } from 'react';
import { pageFor } from './App';
import NotFound from '@/pages/NotFoundPage/index.tsx';
import LoadingLine from '@/shared/ui/loading-line/loading-line';
import './App.css';
const PreviewRecord = lazy(() => import('@/pages/AdminPage/preview-record/preview-record'));

function CatalogError({ retry }: { retry: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);
  return (
    <main className="pageContainer">
      <h1>Не удалось загрузить данные сайта</h1>
      <button
        type="button"
        className="siteBtn"
        disabled={loading}
        onClick={async () => {
          setLoading(true);
          try {
            await retry();
          } finally {
            setLoading(false);
          }
        }}
      >
        {loading ? 'Загрузка…' : 'Повторить'}
      </button>
    </main>
  );
}

export default function App({ retryCatalog }: { retryCatalog?: () => Promise<void> }) {
  if (retryCatalog) return <CatalogError retry={retryCatalog} />;
  const query = new URLSearchParams(window.location.search);
  if (query.get('adminPreview') === '1' && window.parent !== window && query.get('previewMode') === 'card') {
    return <Suspense fallback={<LoadingLine />}><PreviewRecord /></Suspense>;
  }
  const path = routePath(window.location.pathname);
  const Page = pageFor(path);
  if (!Page) return <NotFound />;
  return (
    <Suspense fallback={<LoadingLine />}>
      {isStaticDemo && <DemoNotice />}
      <Page />
      <CollectionStatus />
    </Suspense>
  );
}
