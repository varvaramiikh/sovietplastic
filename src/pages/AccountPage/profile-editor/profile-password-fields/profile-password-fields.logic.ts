import type Logic from '../../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ProfilePasswordFieldsProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'pass' | 'setPass' | 'pass2' | 'setPass2'>;
}
