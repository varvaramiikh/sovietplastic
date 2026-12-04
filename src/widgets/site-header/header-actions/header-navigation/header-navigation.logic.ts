import type Logic from '../../site-header.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface HeaderNavigationProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'links'>;
}
