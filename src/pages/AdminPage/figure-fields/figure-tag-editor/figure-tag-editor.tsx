// @ts-nocheck
import { type FigureTagEditorProps } from './figure-tag-editor.logic';
import './figure-tag-editor.module.css';

export default function FigureTagEditor({ draft, patch, db }: FigureTagEditorProps) {
  return (
    <>
      <fieldset className="workspaceTags">
        <legend className="awTagsLegend">Теги *</legend>
        <p className="adminHint">Выберите хотя бы один тег.</p>
        {db.tags.map((tag) => (
          <label className="awTagsLabel" key={tag.id}>
            <input
              className="awTagsInput"
              type="checkbox"
              checked={draft?.tagIds?.includes(tag.id) || false}
              onChange={(event) =>
                patch({
                  tagIds: event.target.checked ? [...draft.tagIds, tag.id] : draft.tagIds.filter((id) => id !== tag.id),
                })
              }
            />
            {tag.tagText}
          </label>
        ))}
      </fieldset>
    </>
  );
}
