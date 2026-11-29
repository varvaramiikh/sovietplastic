import type Logic from '../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CatalogControlsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'kinds'
    | 'tagOpts'
    | 'foundText'
    | 'hasFilters'
    | 'reset'
    | 'sortOpen'
    | 'closeSort'
    | 'sortExpanded'
    | 'toggleSort'
    | 'sortLabel'
    | 'sortOptions'
    | 'q'
    | 'setQ'
  >;
}
