import type Logic from '../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AuthTabsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'loginTabCls' | 'loginSel' | 'toLogin' | 'regTabCls' | 'regSel' | 'toReg'
  >;
}
