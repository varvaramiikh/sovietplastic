import type Logic from '../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AccountCollectionResultsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'isEmpty' | 'emptyTitle' | 'emptyText' | 'shown'>;
}
