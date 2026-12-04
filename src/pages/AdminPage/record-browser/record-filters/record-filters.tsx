// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import { type RecordFiltersProps } from './record-filters.logic';
import './record-filters.module.css';

export default function RecordFilters({
  q,
  setQ,
  setPage,
  section,
  kindFilter,
  setKindFilter,
  db,
  visibility,
  setVisibility,
  columns,
  setColumns,
  optionalColumns,
}: RecordFiltersProps) {
  return (
    <>
      <div className="workspaceToolbar">
        <div className="workspaceSearch">
          <Icon name="catalogIcon3" className="workspaceSearchIcon" />
          <input
            type="search"
            aria-label={section === 'infos' ? 'Поиск материалов' : 'Поиск записей'}
            placeholder={
              section === 'users'
                ? 'Имя или почта'
                : section === 'infos'
                  ? 'Название, текст или ID материала'
                  : 'Название или ID'
            }
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
          />
        </div>
        {section === 'figures' && (
          <>
            <select
              className="awToolbarSelect"
              aria-label="Тип статуэтки"
              value={kindFilter}
              onChange={(event) => {
                setKindFilter(event.target.value);
                setPage(1);
              }}
            >
              <option className="awToolbarOption" value="">
                Все типы
              </option>
              {db.kinds.map((kind) => (
                <option className="awToolbarOption2" value={kind.id} key={kind.id}>
                  {kind.name}
                </option>
              ))}
            </select>
            <select
              className="awToolbarSelect2"
              aria-label="Видимость"
              value={visibility}
              onChange={(event) => {
                setVisibility(event.target.value);
                setPage(1);
              }}
            >
              <option className="awToolbarOption3" value="">
                Видимость
              </option>
              <option className="awToolbarOption4" value="yes">
                Видимые
              </option>
              <option className="awToolbarOption5" value="no">
                Скрытые
              </option>
            </select>
            <details className="workspaceColumns">
              <summary className="adminGhost">Настроить столбцы</summary>
              <div className="awColumnsGroup">
                {optionalColumns.map(([key, title]) => (
                  <label className="awColumnsLabel" key={key}>
                    <input
                      className="awColumnsInput"
                      type="checkbox"
                      checked={columns.includes(key)}
                      onChange={(event) =>
                        setColumns((current) =>
                          event.target.checked ? [...current, key] : current.filter((column) => column !== key),
                        )
                      }
                    />
                    {title}
                  </label>
                ))}
              </div>
            </details>
          </>
        )}
      </div>
    </>
  );
}
