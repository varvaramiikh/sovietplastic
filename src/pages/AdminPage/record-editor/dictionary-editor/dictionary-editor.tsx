// @ts-nocheck
import { type DictionaryEditorProps } from './dictionary-editor.logic';
import './dictionary-editor.module.css';

export default function DictionaryEditor({
  record,
  references,
  Field,
  section,
  draft,
  patch,
  edit,
  db,
  thumb,
  label,
  open,
}: DictionaryEditorProps) {
  return (
    <>
      {references && (
        <>
          <Field title={section === 'authors' ? 'Имя *' : 'Название *'}>
            <input
              className="awFormFieldsInput9"
              required
              value={section === 'tags' ? draft.tagText || '' : draft.name || ''}
              onChange={(event) => patch({ [section === 'tags' ? 'tagText' : 'name']: event.target.value })}
            />
          </Field>
          {section === 'kinds' && (
            <label className="workspaceCheck">
              <input
                className="awCheckInput5"
                type="checkbox"
                checked={!!draft.visible}
                onChange={(event) => patch({ visible: event.target.checked })}
              />
              Показывать на сайте
            </label>
          )}
          {section === 'authors' && (
            <>
              <Field title="Об авторе">
                <textarea
                  className="awFormFieldsTextarea3"
                  value={draft.text || ''}
                  onChange={(event) => patch({ text: event.target.value })}
                />
              </Field>
              <Field title="Источник">
                <input
                  className="awFormFieldsInput10"
                  value={draft.sourceText || ''}
                  onChange={(event) => patch({ sourceText: event.target.value })}
                />
              </Field>
              <Field title="Ссылка">
                <input
                  className="awFormFieldsInput11"
                  value={draft.sourceUrl || ''}
                  onChange={(event) => patch({ sourceUrl: event.target.value })}
                />
              </Field>
            </>
          )}
          {record && (
            <section className="workspaceLinked">
              <h2 className="awLinkedHeading">Статуэтки</h2>
              {db.figures
                .filter((figure) =>
                  section === 'kinds'
                    ? figure.kindId === edit.id
                    : section === 'authors'
                      ? figure.authorId === edit.id
                      : db.figureTags.some((link) => link.figureId === figure.id && link.tagId === edit.id),
                )
                .map((figure) => (
                  <button type="button" className="adminLink" key={figure.id} onClick={() => open('figures', figure)}>
                    {label(figure)} · {figure.id}
                  </button>
                ))}
            </section>
          )}
        </>
      )}
    </>
  );
}
