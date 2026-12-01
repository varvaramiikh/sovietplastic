import { ADMIN_SECTION_ROUTES } from '@/app/routes';
import Link from '@/shared/ui/link/link';
import { formatRussianCount, russianNoun } from '@/shared/lib/russian-count';
import { adminRecordLabels } from '../../admin-record-labels';
import { missingFigureFields, recentChanges, totals, type AdminOverviewProps } from './dash.logic';
import styles from './dash.module.css';

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });

export default function AdminOverview({ db, singular }: AdminOverviewProps) {
  const changes = recentChanges(db);
  const tasks = missingFigureFields(db);

  return (
    <>
      <h1 className="adminH1">Обзор</h1>
      <div className={`adminTiles ${styles.totals}`}>
        {totals.map((section) => {
          const count = db[section].length;
          const { forms } = adminRecordLabels[section];
          return (
            <Link className={`adminTile ${styles.tile}`} href={ADMIN_SECTION_ROUTES[section]} key={section} aria-label={formatRussianCount(count, forms)}>
              <p className="n">{count.toLocaleString('ru-RU')}</p>
              <p className="l">{russianNoun(count, forms)}</p>
            </Link>
          );
        })}
      </div>
      <div className={`adminSplit ${styles.panels}`}>
        <section className={`adminCard ${styles.panel}`} aria-labelledby="admin-recent-heading">
          <h2 id="admin-recent-heading">Последние изменения</h2>
          {changes.length ? (
            <ul className={styles.list}>
              {changes.map(({ section, id, title, timestamp }) => (
                <li className={`${styles.row} ${styles.change}`} key={`${section}:${id}`}>
                  <span className="adminHint">{singular[section]}</span>
                  <Link className="adminTbtn" href={`${ADMIN_SECTION_ROUTES[section]}?edit=${id}`}>{title}</Link>
                  <time className="adminHint" dateTime={new Date(timestamp).toISOString()}>
                    {dateFormat.format(timestamp)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="adminHint">Изменений пока нет.</p>
          )}
        </section>
        <section className={`adminCard ${styles.panel}`} aria-labelledby="admin-missing-heading">
          <h2 id="admin-missing-heading">Что заполнить</h2>
          <dl className={styles.list} aria-label="Незаполненные данные статуэток">
            {tasks.map(({ label, count }) => (
              <div className={`${styles.row} ${styles.task}`} key={label}>
                <dt>{label}</dt>
                <dd>{count.toLocaleString('ru-RU')}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
