// @ts-nocheck
import { type FigureSourcesEditorProps } from './figure-sources-editor.logic';
import styles from './figure-sources-editor.module.css';

export default function FigureSourcesEditor({
  label,
  section,
  tab,
  Field,
  draft,
  patch,
  db,
  edit,
}: FigureSourcesEditorProps) {
  return (
    <>
      {section === 'figures' && tab === 'sources' && (
        <>
          <Field title="Источник">
            <input
              className="awFormFieldsInput"
              value={draft.sourceText || ''}
              onChange={(event) => patch({ sourceText: event.target.value })}
            />
          </Field>
          <Field title="Ссылка на источник">
            <input
              className="awFormFieldsInput2"
              value={draft.sourceUrl || ''}
              onChange={(event) => patch({ sourceUrl: event.target.value })}
            />
          </Field>
          <Field title="Оригинал">
            <select
              className="awFormFieldsSelect"
              value={draft.originalId || ''}
              onChange={(event) => patch({ originalId: Number(event.target.value) || null })}
            >
              <option className="awFormFieldsOption" value="">
                Не указан
              </option>
              {db.figures
                .filter((figure) => figure.id !== edit.id)
                .map((figure) => (
                  <option className="awFormFieldsOption2" key={figure.id} value={figure.id}>
                    {label(figure)} · {figure.id}
                  </option>
                ))}
            </select>
          </Field>
          <Field title="Комментарий">
            <textarea
              className="awFormFieldsTextarea"
              value={draft.comment || ''}
              onChange={(event) => patch({ comment: event.target.value })}
            />
          </Field>
          <label className={styles.check}>
            <input
              className="awCheckInput2"
              type="checkbox"
              checked={!!draft.final}
              onChange={(event) => patch({ final: event.target.checked })}
            />
            Данные проверены
          </label>
        </>
      )}
    </>
  );
}
