import { type MaterialEditorProps } from './material-editor.logic';
import './material-editor.module.css';

export default function MaterialEditor({ section, tab, db, draft, patch, Field }: MaterialEditorProps) {
  return (
    <>
      {section === 'infos' && tab === 'main' && (
        <>
          <label className="workspaceCheck">
            <input
              className="awCheckInput4"
              type="checkbox"
              disabled={!db.materialPublicationAvailable}
              checked={!!draft.visible}
              onChange={(event) => patch({ visible: event.target.checked })}
            />
            Показывать на сайте
          </label>
          {!db.materialPublicationAvailable && (
            <p className="adminHint">
              Для публикации и создания материалов выполните миграцию 20261123_material_publication.sql под владельцем
              базы.
            </p>
          )}
          <Field title="Название *">
            <input
              className="awFormFieldsInput4"
              required
              value={draft.name || ''}
              onChange={(event) => patch({ name: event.target.value })}
            />
          </Field>
          <Field title="Дата материала *">
            <input
              className="awFormFieldsInput5"
              required
              type="date"
              value={String(draft.infoDate || '').slice(0, 10)}
              onChange={(event) => patch({ infoDate: event.target.value })}
            />
          </Field>
          <Field title="Текст материала">
            <textarea
              className="workspaceBodyText"
              value={draft.text || ''}
              onChange={(event) => patch({ text: event.target.value })}
            />
          </Field>
          <Field title="Источник">
            <input
              className="awFormFieldsInput6"
              value={draft.sourceText || ''}
              onChange={(event) => patch({ sourceText: event.target.value })}
            />
          </Field>
          <Field title="Ссылка на источник">
            <input
              className="awFormFieldsInput7"
              value={draft.sourceUrl || ''}
              onChange={(event) => patch({ sourceUrl: event.target.value })}
            />
          </Field>
        </>
      )}
    </>
  );
}
