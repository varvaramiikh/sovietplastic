import type Logic from '../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface FigurineDetailsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'item' | 'specs' | 'tags' | 'itemPlan'>;
}
