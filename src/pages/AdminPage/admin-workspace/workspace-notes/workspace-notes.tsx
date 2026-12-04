import { presentNotes, type WorkspaceNotesProps } from './workspace-notes.logic';
import styles from './workspace-notes.module.css';

export default function Notes({ rows, users }: WorkspaceNotesProps) {
  const notes = presentNotes(rows, users);
  return (
    <section className={styles.notes}>
      <h2 className="awNotesHeading">Заметки пользователей</h2>
      <p className="adminSub">Всего: {rows.length}</p>
      {rows.length ? (
        notes.map((note) => (
          <article className="adminCard" key={note.id}>
            <strong className="aCardEmphasis">{note.author}</strong>
            {note.paragraphs.map((text, index) => (
              <p key={index} className={styles.paragraph}>
                {text}
              </p>
            ))}
            <p className="adminHint">
              {note.price} · {note.date}
            </p>
          </article>
        ))
      ) : (
        <p className="adminHint">Заметок пока нет.</p>
      )}
    </section>
  );
}
