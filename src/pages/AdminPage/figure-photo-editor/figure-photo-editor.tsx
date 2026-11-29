// @ts-nocheck
import { type FigurePhotoEditorProps } from './figure-photo-editor.logic';
import './figure-photo-editor.module.css';

export default function FigurePhotoEditor({
  Field,
  edit,
  record,
  draft,
  addPhotos,
  photos,
  setViewer,
  mainPhoto,
  deletePhoto,
}: FigurePhotoEditorProps) {
  return (
    <>
      <section className="awFormFieldsSection">
        <h2 className="awFormFieldsHeading">Фотографии статуэтки</h2>
        <p className="adminSub">Отметьте главное фото. Оно появится на карточке в каталоге.</p>
        <Field title="Добавить фотографии">
          <input
            className="awFormFieldsInput3"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            disabled={!edit.id}
            onChange={(event) => {
              addPhotos(event.target.files);
              event.target.value = '';
            }}
          />
        </Field>
        {!edit.id && <p className="adminHint">Сначала сохраните статуэтку.</p>}
        <div className="workspacePhotoGrid">
          {photos.map((photo) => (
            <article className="workspacePhoto" key={photo.id}>
              <button
                type="button"
                className="workspacePhotoView"
                onClick={() => setViewer({ src: photo.picture, title: draft.name })}
              >
                <img
                  className="awPhotoViewImage"
                  src={photo.pictureCompressed || photo.picture}
                  alt={`Фото ${photo.id}`}
                />
              </button>
              <label className="workspaceCheck">
                <input
                  className="awCheckInput3"
                  type="checkbox"
                  checked={photo.id === record?.pictureMainId}
                  onChange={(event) => {
                    if (event.target.checked) mainPhoto(photo);
                  }}
                />
                {photo.id === record?.pictureMainId ? '✓ Главное фото' : 'Сделать главным'}
              </label>
              <label className="workspaceFileAction">
                Заменить файл
                <input
                  className="awFileActionInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(event) => {
                    addPhotos(event.target.files, photo.id);
                    event.target.value = '';
                  }}
                />
              </label>
              <button type="button" className="adminLink adminLinkRed" onClick={() => deletePhoto(photo)}>
                Удалить фото
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
