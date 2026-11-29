import type Logic from '../main.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface RecentMaterialsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'posts'>;
}
