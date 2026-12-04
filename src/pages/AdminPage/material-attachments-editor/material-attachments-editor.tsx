// @ts-nocheck
import { type MaterialAttachmentsEditorProps } from './material-attachments-editor.logic';
import './material-attachments-editor.module.css';

export default function MaterialAttachmentsEditor({
  progress,
  uploadRequest,
  Field,
  edit,
  db,
  attachFiles,
  attached,
  size,
  deleteFile,
}: MaterialAttachmentsEditorProps) {
  return (
    <>
      <>
        <h2 className="awFormFieldsHeading2">Фотографии и PDF</h2>
        <p className="adminSub">PDF, JPEG, PNG, WebP и GIF. До 1 ГиБ на файл.</p>
        <Field title="Загрузить файлы">
          <input
            className="awFormFieldsInput8"
            type="file"
            multiple
            accept="application/pdf,image/jpeg,image/png,image/webp,image/gif"
            disabled={!edit.id || db.migrationRequired}
            onChange={(event) => {
              attachFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </Field>
        {!edit.id && <p className="adminHint">Сначала сохраните материал.</p>}
        <div className="workspaceFiles">
          {attached.map((file) => (
            <article key={file.id} className="adminCard">
              {file.mime.startsWith('image/') && <img className="aCardImage" src={file.url} alt={file.fileName} />}
              <div className="aCardGroup">
                <a className="aCardLink" href={file.url} target="_blank" rel="noreferrer">
                  {file.fileName}
                </a>
                <p className="adminHint">
                  {size(file.sizeBytes)} · {file.mime === 'application/pdf' ? 'PDF' : 'Фотография'}
                </p>
              </div>
              <button type="button" className="adminLink adminLinkRed" onClick={() => deleteFile(file)}>
                Удалить файл
              </button>
            </article>
          ))}
        </div>
      </>
    </>
  );
}
