import { routePath, isStaticDemo } from '@/shared/lib/urls';
import CollectionStatus from '@/features/collection/ui/collection-status/collection-status.tsx';
import DemoNotice from '@/widgets/demo-notice/demo-notice.tsx';
import { lazy, Suspense } from 'react';
import { pageFor } from './App';
import NotFound from '@/pages/NotFoundPage/index.tsx';
import './App.css';
const PreviewRecord = lazy(() => import('@/pages/AdminPage/preview-record/preview-record'));

export default function App() {
  const query = new URLSearchParams(window.location.search);
  if (query.get('adminPreview') === '1' && window.parent !== window && query.get('previewMode') === 'card') {
    return <Suspense fallback={null}><PreviewRecord /></Suspense>;
  }
  const path = routePath(window.location.pathname);
  const Page = pageFor(path);
  if (!Page) return <NotFound />;
  return (
    <Suspense fallback={null}>
      {isStaticDemo && <DemoNotice />}
      <Page />
      <CollectionStatus />
    </Suspense>
  );
}
