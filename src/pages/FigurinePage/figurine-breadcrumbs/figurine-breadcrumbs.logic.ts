import type Logic from '../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface FigurineBreadcrumbsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'item'>;
}
