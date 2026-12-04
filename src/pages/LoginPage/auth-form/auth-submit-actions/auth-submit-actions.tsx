import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import { type AuthSubmitActionsProps } from './auth-submit-actions.logic';
import './auth-submit-actions.module.css';

export default function AuthSubmitActions({ model: $v }: AuthSubmitActionsProps) {
  return (
    <>
      <Button type="submit" disabled={$v?.busy} className="submitButton spSubmitLayout">
        {$v?.submitLabel}
        <Icon name="arrowRight" aria-hidden="true" className="spSubmitIcon iconSize14By12" />
      </Button>{' '}
      <p className="spAuthText4">
        {$v?.switchText}{' '}
        <Button className="spAuthButton4" type="button" onClick={$v?.switchMode}>
          {$v?.switchLink}
        </Button>
      </p>
    </>
  );
}
