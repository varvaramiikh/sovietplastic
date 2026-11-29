// @ts-nocheck
import FigureTagEditor from './figure-tag-editor/figure-tag-editor';
import { type FigureFieldsProps } from './figure-fields.logic';
import './figure-fields.module.css';

export default function FigureFields({ Field, draft, patch, db }: FigureFieldsProps) {
  return (
    <>
      <>
        <Field title="Название *">
          <input
            className="adminInput"
            required
            value={draft?.name || ''}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </Field>
        <div className="workspaceGrid">
          <Field title="Тип статуэтки">
            <select
              className="awGridSelect"

              value={draft?.kindId || ''}
              onChange={(event) => patch({ kindId: Number(event.target.value) || null })}
            >
              <option className="awGridOption" value="">
                Не указан
              </option>
              {db.kinds.map((kind) => (
                <option className="awGridOption2" key={kind.id} value={kind.id}>
                  {kind.name}
                </option>
              ))}
            </select>
          </Field>
          <Field title="Автор">
            <select
              className="awGridSelect2"
              value={draft?.authorId || ''}
              onChange={(event) => patch({ authorId: Number(event.target.value) || null })}
            >
              <option className="awGridOption3" value="">
                Не указан
              </option>
              {db.authors.map((author) => (
                <option className="awGridOption4" key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field title="Производитель">
          <input
            className="adminInput2"
            value={draft?.factoryName || ''}
            onChange={(event) => patch({ factoryName: event.target.value })}
          />
        </Field>
        <div className="workspaceGrid">
          {[
            ['height', 'Высота, см'],
            ['length', 'Длина, см'],
          ].map(([field, title]) => (
            <Field key={field} title={title}>
              <input
                className="awGridInput"
                inputMode="decimal"
                value={draft?.[field] ?? ''}
                onChange={(event) => patch({ [field]: event.target.value })}
              />
            </Field>
          ))}
        </div>
        <FigureTagEditor draft={draft} patch={patch} db={db} />
        <label className="workspaceCheck">
          <input
            className="awCheckInput"
            type="checkbox"
            checked={!!draft?.visible}
            onChange={(event) => patch({ visible: event.target.checked })}
          />
          Показывать на сайте
        </label>
      </>
    </>
  );
}
