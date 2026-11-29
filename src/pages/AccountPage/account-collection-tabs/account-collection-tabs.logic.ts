import type Logic from '../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AccountCollectionTabsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'wantTabCls'
    | 'wantSel'
    | 'toWant'
    | 'budgetText'
    | 'wantCount'
    | 'haveTabCls'
    | 'haveSel'
    | 'toHave'
    | 'haveText'
    | 'haveCount'
  >;
}
