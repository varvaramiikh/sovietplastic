import type Logic from '../main.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface FeaturedFigurinesProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'picks'>;
}
