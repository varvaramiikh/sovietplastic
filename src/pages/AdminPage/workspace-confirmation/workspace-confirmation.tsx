import { type WorkspaceConfirmationProps } from './workspace-confirmation.logic';

export default function WorkspaceConfirmation({ confirmation, busy, setConfirmation }: WorkspaceConfirmationProps) {
  return (
    <>
      <div className="workspaceModalMask">
        <section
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
            <button type="button" className="adminGhost" onClick={() => setConfirmation(null)}>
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
        </section>
      </div>
    </>
  );
}
