import type Logic from '../materials.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface MaterialResultsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'empty' | 'items'>;
}
