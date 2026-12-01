import RecordFilters from './record-filters/record-filters';
import { formatRussianCount } from '@/shared/lib/russian-count';
import { adminRecordLabels } from '../admin-record-labels';
import RecordTable from './record-table/record-table';
import Pagination from '@/shared/ui/pagination/pagination';
import type { RecordBrowserProps } from './record-browser.logic';
import styles from './record-browser.module.css';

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
  changeCatalogTypesVisibility,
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
      {section === 'kinds' && (
        <div className={styles.catalogSetting}>
          <label className="adminSwitch">
            <input
              type="checkbox"
              role="switch"
              checked={db.showCatalogTypes !== false}
              disabled={busy}
              onChange={(event) => changeCatalogTypesVisibility(event.currentTarget.checked)}
              aria-describedby="catalog-types-hint"
            />
            <span className="adminSwitchUi" aria-hidden="true" />
            <span>Показывать фильтр «Типы» на сайте</span>
          </label>
          <p id="catalog-types-hint" className="adminHint">При выключении фильтр исчезнет, а опубликованные статуэтки останутся в каталоге.</p>
        </div>
      )}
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
      <Pagination label="Страницы списка в админке" page={currentPage} pageCount={pageCount} onPageChange={setPage} showSinglePage />
    </>
  );
}
