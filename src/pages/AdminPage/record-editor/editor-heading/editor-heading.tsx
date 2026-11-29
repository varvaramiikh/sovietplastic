import { type EditorHeadingProps } from './editor-heading.logic';
import './editor-heading.module.css';

export default function EditorHeading({
  navigate,
  section,
  names,
  edit,
  singular,
  label,
  draft,
  busy,
  dirty,
}: EditorHeadingProps) {
  return (
    <>
      <button type="button" className="adminBack" onClick={() => navigate(section)}>
        {names[section]}
      </button>
      <div className="adminTop workspaceFormHeading">
        <div className="aTopGroup2">
          <h1 className="adminH1">{edit.id ? label(draft) : `Новая запись: ${singular[section].toLowerCase()}`}</h1>
          <p className="adminSub">
            {edit.id ? `ID ${edit.id} · ` : ''}
            {dirty ? 'Есть несохранённые изменения' : edit.id ? 'Всё сохранено' : 'Ещё не сохранено'}
          </p>
        </div>
        <div className="workspaceActions">
          <button type="button" className="adminGhost" disabled={busy} onClick={() => navigate(section)}>
            Отмена
          </button>
          <button type="submit" className="adminBtn" disabled={busy}>
            {busy ? 'Сохранение…' : edit.id ? 'Сохранить' : 'Создать'}
          </button>
        </div>
      </div>
    </>
  );
}
