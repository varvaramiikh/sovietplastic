import type Logic from '../../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ProfileNameFieldProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'draft' | 'setName'>;
}
