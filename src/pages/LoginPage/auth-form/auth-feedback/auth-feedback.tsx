import Button from '@/shared/ui/button/button.tsx';
import { type AuthFeedbackProps } from './auth-feedback.logic';
import './auth-feedback.module.css';

export default function AuthFeedback({ model: $v }: AuthFeedbackProps) {
  return (
    <>
      {$v?.message && (
        <p className="spAuthText2" role="status">
          {$v?.message}
        </p>
      )}
      {$v?.mode === 'login' && (
        <Button className="siteForgot" type="button" disabled={$v?.busy} onClick={$v?.toForgot}>
          Забыли пароль?
        </Button>
      )}
      {$v?.canRestart && (
        <>
          <Button className="siteForgot" type="button" disabled={$v?.busy} onClick={$v?.resend}>
            Отправить код повторно
          </Button>
          <Button className="siteForgot" type="button" disabled={$v?.busy} onClick={$v?.editEmail}>
            Изменить почту
          </Button>
        </>
      )}
      {$v?.hasError ? (
        <>
          <p className="spAuthText3" role="alert">
            {$v?.error}
          </p>
        </>
      ) : null}{' '}
    </>
  );
}
