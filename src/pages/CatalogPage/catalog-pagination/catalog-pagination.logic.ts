import type Logic from '../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CatalogPaginationProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'hasPages' | 'noPrev' | 'prev' | 'pages' | 'noNext' | 'next' | 'pageSummary'
  >;
}
