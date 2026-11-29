import type Logic from '../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CatalogResultsSummaryProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'foundText' | 'hasFilters' | 'reset'>;
}
