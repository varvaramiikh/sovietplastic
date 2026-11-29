import type Logic from '../../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CategoryFilterProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'kinds'>;
}
