import Button from '../button/button.tsx';
import CloseButton from '../close-button/close-button.tsx';
import { useModal, type ModalProps } from './modal.logic';
import styles from './modal.module.css';
export default function Modal({ titleId, onClose, children, compact }: ModalProps) {
  const { root, dialog } = useModal(onClose, styles.scrollLocked);
  return (
    <div className={'siteModal ' + styles.root} ref={root}>
      <Button className="siteModalBg" aria-label="Закрыть окно" onClick={onClose} />
      <div
        ref={dialog}
        tabIndex={-1}
        className={compact ? 'siteModalBox isCompactModal' : 'siteModalBox'}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <CloseButton onClick={onClose} />
        {children}
      </div>
    </div>
  );
}
