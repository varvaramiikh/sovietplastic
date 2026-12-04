// @ts-nocheck
import { getTableColumns, type RecordTableProps } from './record-table.logic';
import styles from './record-table.module.css';

export default function RecordTable({
  section,
  head,
  references,
  shown,
  thumb,
  db,
  open,
  label,
  columns,
  optionalColumns,
  Visibility,
  usage,
  formatArticleDate,
  rows,
}: RecordTableProps) {
  const { isFigures, extraColumns, canScroll } = getTableColumns(section, columns, optionalColumns);
  return (
    <>
      <div
        className="workspaceTableWrap"
        data-scrollable={canScroll || undefined}
        tabIndex={canScroll ? 0 : undefined}
        role={canScroll ? 'region' : undefined}
        aria-label={canScroll ? 'Таблица статуэток' : undefined}
      >
        <table className="workspaceTable" data-figures={isFigures || undefined}>
          {isFigures && (
            <colgroup>
              <col className={styles.photoColumn} />
              <col className={styles.idColumn} />
              <col className={styles.nameColumn} />
              <col className={styles.mediumColumn} />
              {extraColumns.map(({ key }) => <col key={key} data-column={key} className={styles.extraColumn} />)}
              <col className={styles.mediumColumn} />
              <col className={styles.actionsColumn} />
            </colgroup>
          )}
          <thead className="awTableThead">
            <tr className="awTableTr">
              {section === 'figures' && head('Главное фото')}
              {head('ID', 'id')}
              {head(section === 'users' ? 'Имя' : 'Название', 'name')}
              {section === 'figures' && (
                <>
                  {head('Тип')}
                  {extraColumns
                    .map(({ key, title }) => head(title, key === 'height' || key === 'length' ? key : null))}
                  {head('Видимость')}
                </>
              )}
              {section === 'infos' && (
                <>
                  {head('Дата', 'infoDate')}
                  {head('Видимость')}
                </>
              )}
              {section === 'banners' && (
                <>
                  {head('Изображение')}
                  {head('Порядок', 'sortOrder')}
                  {head('Видимость')}
                </>
              )}
              {references && (
                <>
                  {head('Статуэток')}
                  {section === 'kinds' && head('Видимость')}
                </>
              )}
              {section === 'users' && (
                <>
                  {head('Почта')}
                  {head('Доступ к админ-панели')}
                  {head('Статус')}
                </>
              )}
              {head('Действия')}
            </tr>
          </thead>
          <tbody className="awTableTbody">
            {shown.map((row) => (
              <tr className="awTableTr2" key={row.id}>
                {section === 'figures' && (
                  <td className="awTableTd">
                    {thumb(db, row) ? <img className="workspaceThumb" src={thumb(db, row)} alt="" /> : '—'}
                  </td>
                )}
                <td className="awTableTd2">{row.id}</td>
                <td className="awTableTd3">
                  <button type="button" className="workspaceRowTitle" onClick={() => open(section, row)}>
                    {section === 'users' ? row.name || 'Без имени' : label(row)}
                  </button>
                </td>
                {section === 'figures' && (
                  <>
                    <td className="awTableTd4">{db.kinds.find((kind) => kind.id === row.kindId)?.name || '—'}</td>
                    {extraColumns
                      .map(({ key }) => (
                        <td className="awTableTd5" key={key}>
                          {key === 'author'
                            ? db.authors.find((author) => author.id === row.authorId)?.name || '—'
                            : key === 'factory'
                              ? row.factoryName || '—'
                              : key === 'photos'
                                ? db.photos.filter((photo) => photo.figureId === row.id).length
                                : (row[key] ?? '—')}
                        </td>
                      ))}
                    <td className="awTableTd6">
                      <Visibility visible={row.visible} />
                    </td>
                  </>
                )}
                {section === 'infos' && (
                  <>
                    <td className="awTableTd7">{formatArticleDate(row.infoDate)}</td>
                    <td className="awTableTd8">
                      <Visibility visible={row.visible} />
                    </td>
                  </>
                )}
                {section === 'banners' && (
                  <>
                    <td className="awTableTd9">
                      {row.image && <img className="workspaceBannerThumb" src={row.image} alt="" />}
                    </td>
                    <td className="awTableTd10">{row.sortOrder}</td>
                    <td className="awTableTd11">
                      <Visibility visible={row.visible} />
                    </td>
                  </>
                )}
                {references && (
                  <>
                    <td className="awTableTd12">{usage(row)}</td>
                    {section === 'kinds' && (
                      <td className="awTableTd13">
                        <Visibility visible={row.visible} />
                      </td>
                    )}
                  </>
                )}
                {section === 'users' && (
                  <>
                    <td className="awTableTd14">{row.email || '—'}</td>
                    <td className="awTableTd15">{row.isAdmin ? 'Да' : 'Нет'}</td>
                    <td className="awTableTd16">{row.isBlocked ? 'Заблокирован' : 'Активен'}</td>
                  </>
                )}
                <td className="awTableTd17">
                  <button type="button" className="adminLink" onClick={() => open(section, row)}>
                    Изменить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="workspaceEmpty">Записей не найдено.</p>}
      </div>
    </>
  );
}
