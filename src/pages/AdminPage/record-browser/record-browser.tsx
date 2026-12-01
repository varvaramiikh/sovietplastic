import RecordFilters from './record-filters/record-filters';
import RecordTable from './record-table/record-table';
import RecordPagination from './record-pagination/record-pagination';
import { type RecordBrowserProps } from './record-browser.logic';

const addLabels = {
  figures: 'Добавить статуэтку',
  infos: 'Добавить материал',
  banners: 'Добавить баннер',
  kinds: 'Добавить тип статуэтки',
  authors: 'Добавить автора',
  tags: 'Добавить тег',
};

export default function RecordBrowser({
  busy,
  db,
  section,
  names,
  rows,
  shown,
  q,
  setQ,
  setPage,
  kindFilter,
  setKindFilter,
  visibility,
  setVisibility,
  columns,
  setColumns,
  optionalColumns,
  open,
  head,
  references,
  usage,
  thumb,
  label,
  currentPage,
  pageCount,
  per,
  setPer,
  Visibility,
  formatArticleDate,
}: RecordBrowserProps) {
  return (
    <>
      <div className="adminTop">
        <div className="aTopGroup">
          <h1 className="adminH1">{names[section]}</h1>
          <p className="adminSub">
            Найдено {rows.length} из {db[section].length}
          </p>
        </div>
        {section !== 'users' && (
          <button
            type="button"
            className="adminBtn"
            disabled={
              busy ||
              (section === 'banners' && db.migrationRequired) ||
              (section === 'infos' && !db.materialPublicationAvailable)
            }
            onClick={() => open(section)}
          >
            + {addLabels[section]}
          </button>
        )}
      </div>
      <RecordFilters
        q={q}
        setQ={setQ}
        setPage={setPage}
        section={section}
        kindFilter={kindFilter}
        setKindFilter={setKindFilter}
        db={db}
        visibility={visibility}
        setVisibility={setVisibility}
        columns={columns}
        setColumns={setColumns}
        optionalColumns={optionalColumns}
      />
      <RecordTable
        section={section}
        head={head}
        references={references}
        shown={shown}
        thumb={thumb}
        db={db}
        open={open}
        label={label}
        columns={columns}
        optionalColumns={optionalColumns}
        Visibility={Visibility}
        usage={usage}
        formatArticleDate={formatArticleDate}
        rows={rows}
      />
      <RecordPagination currentPage={currentPage} pageCount={pageCount} setPage={setPage} per={per} setPer={setPer} />
    </>
  );
}
