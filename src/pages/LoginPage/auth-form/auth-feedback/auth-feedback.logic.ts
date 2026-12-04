import type Logic from '../../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AuthFeedbackProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'message' | 'mode' | 'busy' | 'toForgot' | 'canRestart' | 'resend' | 'editEmail' | 'hasError' | 'error'
  >;
}
