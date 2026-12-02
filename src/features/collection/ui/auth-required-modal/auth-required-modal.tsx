import Modal from '@/shared/ui/modal/modal.tsx';
import Link from '@/shared/ui/link/link.tsx';
import Button from '@/shared/ui/button/button.tsx';
import type { AuthRequiredModalProps } from './auth-required-modal.logic';
import './auth-required-modal.module.css';
export default function AuthRequiredModal({ gate }: AuthRequiredModalProps) {
  return (
    <Modal titleId="gate-title" onClose={gate?.close}>
      {' '}
      <h2 className="authRequiredModalGateTitle"
        id="gate-title"
      >
        Войдите в аккаунт
      </h2>
      <p className="authRequiredModalText">{gate?.text}</p>
      <div className="authRequiredModalGroup">
        {' '}
        <Link href="/login" className="modalAction spMbtnLayout">
          Войти
        </Link>{' '}
        <Link href="/login?mode=register" className="modalTextButton spMlinkLayout">
          Зарегистрироваться
        </Link>{' '}
      </div>
    </Modal>
  );
}
