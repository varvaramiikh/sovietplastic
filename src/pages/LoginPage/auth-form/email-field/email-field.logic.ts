import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface EmailFieldProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'showEmail' | 'email' | 'setEmail'>;
}
