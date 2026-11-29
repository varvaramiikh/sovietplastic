import type Logic from '../login.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AuthFormProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'submit'
    | 'isReg'
    | 'name'
    | 'setName'
    | 'showEmail'
    | 'email'
    | 'setEmail'
    | 'showPassword'
    | 'passAuto'
    | 'pass'
    | 'setPass'
    | 'passHint'
    | 'confirmPassword'
    | 'pass2'
    | 'setPass2'
    | 'codeStep'
    | 'code'
    | 'setCode'
    | 'message'
    | 'mode'
    | 'busy'
    | 'toForgot'
    | 'canRestart'
    | 'resend'
    | 'editEmail'
    | 'hasError'
    | 'error'
    | 'submitLabel'
    | 'switchText'
    | 'switchMode'
    | 'switchLink'
  >;
}
