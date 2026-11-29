import { type RecordPaginationProps } from './record-pagination.logic';
import './record-pagination.module.css';

export default function RecordPagination({ currentPage, pageCount, setPage, per, setPer }: RecordPaginationProps) {
  return (
    <>
      <div className="workspacePagination">
        <span className="awPaginationLabel">
          Страница {currentPage} из {pageCount}
        </span>
        <button
          type="button"
          className="adminGhost"
          disabled={currentPage <= 1}
          onClick={() => setPage(currentPage - 1)}
        >
          Назад
        </button>
        <button
          type="button"
          className="adminGhost"
          disabled={currentPage >= pageCount}
          onClick={() => setPage(currentPage + 1)}
        >
          Далее
        </button>
        <label className="awPaginationLabel2">
          Строк на странице{' '}
          <select
            className="awPaginationSelect"
            value={per}
            onChange={(event) => {
              setPer(Number(event.target.value));
              setPage(1);
            }}
          >
            {[25, 50, 100].map((n) => (
              <option className="awPaginationOption" key={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
