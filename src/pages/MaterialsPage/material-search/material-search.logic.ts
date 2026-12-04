import type Logic from '../materials.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface MaterialSearchProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'q' | 'search' | 'count'>;
}
