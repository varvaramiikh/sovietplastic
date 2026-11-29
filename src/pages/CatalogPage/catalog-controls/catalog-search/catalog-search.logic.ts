import type Logic from '../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CatalogSearchProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'q' | 'setQ'>;
}
