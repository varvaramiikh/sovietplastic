import RecordFilters from './record-filters/record-filters';
import { formatRussianCount } from '@/shared/lib/russian-count';
import { adminRecordLabels } from '../admin-record-labels';
import RecordTable from './record-table/record-table';
import RecordPagination from './record-pagination/record-pagination';
import { type RecordBrowserProps } from './record-browser.logic';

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
  const { forms, object } = adminRecordLabels[section];
  const total = db[section].length;

  return (
    <>
      <div className="adminTop">
        <div className="aTopGroup">
          <h1 className="adminH1">{names[section]}</h1>
          <p className="adminSub">
            {formatRussianCount(rows.length, forms)}
            {rows.length !== total && ` из ${total.toLocaleString('ru-RU')}`}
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
            + Добавить {object}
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
