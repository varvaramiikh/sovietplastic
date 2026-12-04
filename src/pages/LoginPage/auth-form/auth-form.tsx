import RegistrationNameField from './registration-name-field/registration-name-field';
import EmailField from './email-field/email-field';
import PasswordFields from './password-fields/password-fields';
import VerificationCodeField from './verification-code-field/verification-code-field';
import AuthFeedback from './auth-feedback/auth-feedback';
import AuthSubmitActions from './auth-submit-actions/auth-submit-actions';
import { type AuthFormProps } from './auth-form.logic';
import './auth-form.module.css';

export default function AuthForm({ model: $v }: AuthFormProps) {
  return (
    <>
      <form className="spAuthForm" onSubmit={$v?.submit}>
        {' '}
        <RegistrationNameField model={{ isReg: $v?.isReg, name: $v?.name, setName: $v?.setName }} />
        <EmailField model={{ showEmail: $v?.showEmail, email: $v?.email, setEmail: $v?.setEmail }} />
        <PasswordFields
          model={{
            showPassword: $v?.showPassword,
            passAuto: $v?.passAuto,
            pass: $v?.pass,
            setPass: $v?.setPass,
            passHint: $v?.passHint,
            confirmPassword: $v?.confirmPassword,
            pass2: $v?.pass2,
            setPass2: $v?.setPass2,
          }}
        />
        <VerificationCodeField model={{ codeStep: $v?.codeStep, code: $v?.code, setCode: $v?.setCode }} />
        <AuthFeedback
          model={{
            message: $v?.message,
            mode: $v?.mode,
            busy: $v?.busy,
            toForgot: $v?.toForgot,
            canRestart: $v?.canRestart,
            resend: $v?.resend,
            editEmail: $v?.editEmail,
            hasError: $v?.hasError,
            error: $v?.error,
          }}
        />
        <AuthSubmitActions
          model={{
            busy: $v?.busy,
            submitLabel: $v?.submitLabel,
            switchText: $v?.switchText,
            switchMode: $v?.switchMode,
            switchLink: $v?.switchLink,
          }}
        />
      </form>
    </>
  );
}
