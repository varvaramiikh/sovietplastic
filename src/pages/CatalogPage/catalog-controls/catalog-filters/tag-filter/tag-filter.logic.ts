import type Logic from '../../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface TagFilterProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'tagOpts'>;
}
