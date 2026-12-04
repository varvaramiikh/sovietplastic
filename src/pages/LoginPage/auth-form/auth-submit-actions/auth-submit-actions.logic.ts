import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AuthSubmitActionsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'busy' | 'submitLabel' | 'switchText' | 'switchMode' | 'switchLink'
  >;
}
