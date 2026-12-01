import type Logic from '../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AccountHeadingProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'hasAvatar'
    | 'avatar'
    | 'noAvatar'
    | 'displayName'
    | 'displayEmail'
    | 'openEdit'
  >;
}
