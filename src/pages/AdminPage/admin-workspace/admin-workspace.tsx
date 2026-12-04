// @ts-nocheck
import RecordEditor from '../record-editor/record-editor';
import PhotoViewer from '../photo-viewer/photo-viewer';
import WorkspaceHeader from '../workspace-header/workspace-header';
import WorkspaceSidebar from '../workspace-sidebar/workspace-sidebar';
import RecordBrowser from '../record-browser/record-browser';
import AdminOverview from '../sections/dash/dash';
import WorkspaceConfirmation from '../workspace-confirmation/workspace-confirmation';
import { formatArticleDate } from '../../../../shared/calendar-date.mjs';
import type { AdminPageSection } from '@/app/routes';
import { usePageStyles } from '@/shared/lib/use-page-styles';
import Link from '@/shared/ui/link/link';
import LoadingLine from '@/shared/ui/loading-line/loading-line';
import { signOut } from '@/features/auth/model/auth';
import css from '../admin.css?raw';
import '../admin-workspace.css';
import styles from './admin-workspace.module.css';
import {
  date,
  getWorkspaceRecords,
  groups,
  label,
  names,
  optionalColumns,
  picture,
  singular,
  size,
  thumb,
  useAdminWorkspace,
} from './admin-workspace.logic';

import Visibility from './workspace-visibility/workspace-visibility';
import Field from './workspace-field/workspace-field';
import Notes from './workspace-notes/workspace-notes';

export default function AdminWorkspace({ section }: { section: AdminPageSection }) {
  usePageStyles(css);
  const workspace = useAdminWorkspace(section);
  const {
    db,
    me,
    error,
    setError,
    edit,
    tab,
    setTab,
    q,
    setQ,
    setPage,
    sort,
    columns,
    setColumns,
    kindFilter,
    setKindFilter,
    visibility,
    setVisibility,
    busy,
    setBusy,
    message,
    confirmation,
    setConfirmation,
    viewer,
    setViewer,
    progress,
    navOpen,
    setNavOpen,
    uploadRequest,
    dirty,
    guarded,
    navigate,
    followSectionLink,
    open,
    changeCatalogTypesVisibility,
    save,
    askDelete,
    addPhotos,
    mainPhoto,
    deletePhoto,
    attachFiles,
    deleteFile,
    patch,
    chooseSort,
  } = workspace;
  if (!db || !me) {
    if (!error) return <LoadingLine label="Загрузка админки" />;
    return (
      <div className="adminGate">
        <div className="aGateGroup">
          <h1 className="aGateTitle">Нет доступа</h1>
          <p className="aGateText" role="alert">
            {error}
          </p>
          <Link className="adminBtn" href="/login">
            Войти на сайте
          </Link>
        </div>
      </div>
    );
  }

  const { draft, record, photos, attached, rows, pageCount, currentPage, shown, references, usage } =
    getWorkspaceRecords({ ...workspace, section });
  const head = (title, key) => (
    <th
      className="adminTh"
      key={key || title}
      scope="col"
      aria-sort={key === sort.key ? (sort.direction > 0 ? 'ascending' : 'descending') : undefined}
    >
      {key ? (
        <button className="adminButton" type="button" onClick={() => chooseSort(key)}>
          {title}
          {sort.key === key ? (sort.direction > 0 ? ' ↑' : ' ↓') : ''}
        </button>
      ) : (
        title
      )}
    </th>
  );
  return (
    <div className={styles.root}>
      <WorkspaceHeader
        me={me}
        signOut={signOut}
        followSectionLink={followSectionLink}
        guarded={guarded}
        setError={setError}
        navOpen={navOpen}
        setNavOpen={setNavOpen}
      />
      <div className="adminApp">
        <WorkspaceSidebar
          groups={groups}
          db={db}
          section={section}
          names={names}
          followSectionLink={followSectionLink}
          open={navOpen}
        />
        <main className="adminMain" id="workspace-main" tabIndex={-1}>
          {section !== 'overview' && db.migrationRequired && (
            <p className="workspaceWarning" role="status">
              Обновление базы данных ещё не применено. Баннеры, вложения к материалам и блокировка пользователей
              временно недоступны.
            </p>
          )}
          {section === 'infos' && !db.materialPublicationAvailable && (
            <p className="workspaceWarning" role="status">
              В подключённой базе недоступна публикация материалов. Проверьте схему PostgreSQL по инструкции развёртывания.
            </p>
          )}
          {error && (
            <p className="workspaceError" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="workspaceSuccess" role="status">
              {message}
            </p>
          )}
          {section === 'overview' ? (
            <AdminOverview db={db} singular={singular} />
          ) : !edit ? (
            <>
              <RecordBrowser
                busy={busy}
                db={db}
                section={section}
                names={names}
                rows={rows}
                shown={shown}
                q={q}
                setQ={setQ}
                setPage={setPage}
                kindFilter={kindFilter}
                setKindFilter={setKindFilter}
                visibility={visibility}
                setVisibility={setVisibility}
                changeCatalogTypesVisibility={changeCatalogTypesVisibility}
                columns={columns}
                setColumns={setColumns}
                optionalColumns={optionalColumns}
                open={open}
                head={head}
                references={references}
                usage={usage}
                thumb={thumb}
                label={label}
                currentPage={currentPage}
                pageCount={pageCount}
                Visibility={Visibility}
                formatArticleDate={formatArticleDate}
              />
            </>
          ) : (
            <RecordEditor
              save={save}
              section={section}
              singular={singular}
              edit={edit}
              draft={draft}
              navigate={navigate}
              busy={busy}
              label={label}
              tab={tab}
              setTab={setTab}
              db={db}
              Field={Field}
              patch={patch}
              record={record}
              addPhotos={addPhotos}
              photos={photos}
              setViewer={setViewer}
              mainPhoto={mainPhoto}
              deletePhoto={deletePhoto}
              Notes={({ rows }) => <Notes rows={rows} users={db.users} />}
              progress={progress}
              uploadRequest={uploadRequest}
              attachFiles={attachFiles}
              attached={attached}
              size={size}
              deleteFile={deleteFile}
              references={references}
              askDelete={askDelete}
              dirty={dirty}
              names={names}
              me={me}
              date={date}
              thumb={thumb}
              open={open}
              picture={picture}
              setError={setError}
              setBusy={setBusy}
            />
          )}
        </main>
      </div>
      {confirmation && (
        <WorkspaceConfirmation confirmation={confirmation} busy={busy} setConfirmation={setConfirmation} />
      )}
      {viewer && <PhotoViewer viewer={viewer} setViewer={setViewer} />}
    </div>
  );
}
