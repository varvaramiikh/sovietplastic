// @ts-nocheck
import FigureCard from '@/entities/figurine/ui/figure-card/figure-card';
import { type UserEditorProps } from './user-editor.logic';
import './user-editor.module.css';

export default function UserEditor({ edit, draft, patch, db, me, thumb }: UserEditorProps) {
  const latestNotes = new Map(
    db.userNotes
      .filter((note) => note.userId === edit.id)
      .sort((a, b) => (a.modifyDate || '').localeCompare(b.modifyDate || '') || a.id - b.id)
      .map((note) => [note.figureId, note]),
  );
  const cards = db.figures.flatMap((figure) => {
    const entry = latestNotes.get(figure.id);
    const note = entry?.comment1?.trim() || '';
    const price = Number(entry?.price) > 0 ? String(Number(entry.price)) : '';
    if (!note && !price) return [];
    return [
      {
        id: figure.id,
        title: figure.name?.trim() || 'Без названия',
        img: thumb(db, figure) || '/images/placeholder-ballerina.svg',
        planOn: true,
        note,
        price,
      },
    ];
  });

  return (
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
      <label className="adminSwitch workspaceBlockSwitch">
        <input
          type="checkbox"
          role="switch"
          checked={!!draft.isBlocked}
          disabled={edit.id === me.id || db.migrationRequired}
          onChange={(event) => patch({ isBlocked: event.target.checked })}
        />
        <span className="adminSwitchUi" aria-hidden="true" />
        Заблокировать пользователя
      </label>
      {edit.id === me.id && (
        <p className="adminHint">Нельзя заблокировать себя или снять с себя права администратора.</p>
      )}
      <section className="workspaceNotes">
        <h2>Хочу купить</h2>
        {cards.length > 0 ? (
          <div className="workspacePurchaseCards">
            {cards.map((item) => (
              <FigureCard key={item.id} item={item} readOnly />
            ))}
          </div>
        ) : (
          <p className="adminHint">Нет карточек с заполненным планом покупки.</p>
        )}
      </section>
    </>
  );
}
