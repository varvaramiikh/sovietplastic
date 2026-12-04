import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface VerificationCodeFieldProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'codeStep' | 'code' | 'setCode'>;
}
