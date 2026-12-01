// @ts-nocheck
import FigurePhotoEditor from '../figure-photo-editor/figure-photo-editor';
import MaterialAttachmentsEditor from '../material-attachments-editor/material-attachments-editor';
import AdminPreview from '../admin-preview/admin-preview';
import FigureFields from '../figure-fields/figure-fields';
import EditorHeading from './editor-heading/editor-heading';
import FigureSourcesEditor from './figure-sources-editor/figure-sources-editor';
import MaterialEditor from './material-editor/material-editor';
import DictionaryEditor from './dictionary-editor/dictionary-editor';
import UserEditor from './user-editor/user-editor';
import { adminRecordLabels } from '../admin-record-labels';
import BannerEditor from './banner-editor/banner-editor';
import EditorTabs from './editor-tabs/editor-tabs';
import UploadProgress from './upload-progress/upload-progress';
import { type RecordEditorProps } from './record-editor.logic';
import './record-editor.module.css';

export default function RecordEditor({
  save,
  section,
  singular,
  edit,
  draft,
  navigate,
  busy,
  label,
  tab,
  setTab,
  db,
  Field,
  patch,
  record,
  addPhotos,
  photos,
  setViewer,
  mainPhoto,
  deletePhoto,
  Notes,
  progress,
  uploadRequest,
  attachFiles,
  attached,
  size,
  deleteFile,
  references,
  askDelete,
  dirty,
  names,
  me,
  date,
  thumb,
  open,
  picture,
  setError,
  setBusy,
}: RecordEditorProps) {
  return (
    <>
      <form className="aMainForm" onSubmit={save}>
        <EditorHeading
          navigate={navigate}
          section={section}
          names={names}
          edit={edit}
          singular={singular}
          label={label}
          draft={draft}
          busy={busy}
          dirty={dirty}
        />
        <EditorTabs section={section} tab={tab} setTab={setTab} />
        <fieldset disabled={busy} className="workspaceFormFields">
          {section === 'figures' && tab === 'main' && (
            <FigureFields Field={Field} draft={draft} patch={patch} db={db} />
          )}
          <FigureSourcesEditor
            label={label}
            section={section}
            tab={tab}
            Field={Field}
            draft={draft}
            patch={patch}
            db={db}
            edit={edit}
          />
          {section === 'figures' && tab === 'photos' && (
            <FigurePhotoEditor
              Field={Field}
              edit={edit}
              record={record}
              draft={draft}
              addPhotos={addPhotos}
              photos={photos}
              setViewer={setViewer}
              mainPhoto={mainPhoto}
              deletePhoto={deletePhoto}
            />
          )}
          {section === 'figures' && tab === 'notes' && (
            <Notes rows={db.userNotes.filter((note) => note.figureId === edit.id)} />
          )}
          {section === 'figures' && tab === 'preview' && (
            <AdminPreview db={db} section={section} draft={draft} id={edit.id} />
          )}
          <MaterialEditor section={section} tab={tab} db={db} draft={draft} patch={patch} Field={Field} />
          {section === 'infos' && tab === 'files' && (
            <MaterialAttachmentsEditor
              progress={progress}
              uploadRequest={uploadRequest}
              Field={Field}
              edit={edit}
              db={db}
              attachFiles={attachFiles}
              attached={attached}
              size={size}
              deleteFile={deleteFile}
            />
          )}
          {section === 'banners' && tab === 'preview' && (
            <AdminPreview db={db} section={section} draft={draft} id={edit.id} />
          )}
          {section === 'infos' && tab === 'preview' && (
            <AdminPreview db={db} section={section} draft={draft} id={edit.id} />
          )}
          <DictionaryEditor
            record={record}
            references={references}
            Field={Field}
            section={section}
            draft={draft}
            patch={patch}
            edit={edit}
            db={db}
            thumb={thumb}
            label={label}
            open={open}
          />
          {section === 'users' && <UserEditor edit={edit} draft={draft} patch={patch} db={db} me={me} thumb={thumb} />}
          <BannerEditor
            setBusy={setBusy}
            section={section}
            tab={tab}
            Field={Field}
            draft={draft}
            patch={patch}
            picture={picture}
            setError={setError}
          />
        </fieldset>
        <UploadProgress progress={progress} uploadRequest={uploadRequest} />
        {record && (
          <p className="workspaceAudit">
            Создано: {date(record.createDate)} · Изменено: {date(record.modifyDate)}
          </p>
        )}
        {edit.id && section !== 'users' && (
          <button type="button" className="adminGhost adminDanger" disabled={busy} onClick={askDelete}>
            Удалить {adminRecordLabels[section].object}
          </button>
        )}
      </form>
    </>
  );
}
