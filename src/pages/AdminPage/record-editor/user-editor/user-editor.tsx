// @ts-nocheck
import { type UserEditorProps } from './user-editor.logic';
import './user-editor.module.css';

export default function UserEditor({ section, edit, draft, patch, db, me, Notes }: UserEditorProps) {
  return (
    <>
      {section === 'users' && (
        <>
          <dl className="workspaceUserDetails">
            {[
              ['Имя', draft.name],
              ['Почта', draft.email],
            ].map(([key, value]) => (
              <div className="awUserDetailsGroup" key={key}>
                <dt className="awUserDetailsTerm">{key}</dt>
                <dd className="awUserDetailsValue">{value || '—'}</dd>
              </div>
            ))}
          </dl>
          <label className="workspaceCheck">
            <input
              className="awCheckInput6"
              type="checkbox"
              checked={!!draft.isAdmin}
              disabled={edit.id === me.id}
              onChange={(event) => patch({ isAdmin: event.target.checked })}
            />
            Доступ к админ-панели
          </label>
          <label className="workspaceCheck">
            <input
              className="awCheckInput7"
              type="checkbox"
              checked={!!draft.isBlocked}
              disabled={edit.id === me.id || db.migrationRequired}
              onChange={(event) => patch({ isBlocked: event.target.checked })}
            />
            Заблокировать пользователя
          </label>
          {edit.id === me.id && (
            <p className="adminHint">Нельзя заблокировать себя или снять с себя права администратора.</p>
          )}
          <Notes userScope rows={db.userNotes.filter((note) => note.userId === edit.id)} />
        </>
      )}
    </>
  );
}
