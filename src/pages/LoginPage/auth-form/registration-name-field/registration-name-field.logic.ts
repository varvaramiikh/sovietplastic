import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface RegistrationNameFieldProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'isReg' | 'name' | 'setName'>;
}
