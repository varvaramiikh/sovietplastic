import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface PasswordFieldsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'showPassword' | 'passAuto' | 'pass' | 'setPass' | 'passHint' | 'confirmPassword' | 'pass2' | 'setPass2'
  >;
}
