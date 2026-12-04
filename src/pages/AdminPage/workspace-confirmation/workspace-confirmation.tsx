import { type WorkspaceConfirmationProps } from './workspace-confirmation.logic';
import styles from './workspace-confirmation.module.css';
import { useModal } from '@/shared/ui/modal/modal.logic';
import modalStyles from '@/shared/ui/modal/modal.module.css';

export default function WorkspaceConfirmation({ confirmation, busy, setConfirmation }: WorkspaceConfirmationProps) {
  const close = () => setConfirmation(null);
  const { root, dialog } = useModal(close, modalStyles.scrollLocked, '[data-cancel]');
  return (
    <>
      <div className={styles.backdrop} ref={root}>
        <div
          ref={dialog}
          tabIndex={-1}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="workspaceConfirmTitle"
          className="workspaceModal"
        >
          <h2 className="awModalAwConfirmTitle" id="workspaceConfirmTitle">
            {confirmation.title}
          </h2>
          <p className="awModalText">{confirmation.text}</p>
          <div className="workspaceActions">
            <button type="button" className="adminGhost" data-cancel onClick={close}>
              Отмена
            </button>
            <button
              type="button"
              className="adminBtn"
              onClick={() => {
                const action = confirmation.action;
                setConfirmation(null);
                action();
              }}
            >
              {confirmation.button || 'Подтвердить'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
