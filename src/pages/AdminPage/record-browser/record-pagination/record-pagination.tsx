import Pagination from '@/shared/ui/pagination/pagination';
import { type RecordPaginationProps } from './record-pagination.logic';
import './record-pagination.module.css';

export default function RecordPagination({ currentPage, pageCount, setPage, per, setPer }: RecordPaginationProps) {
  return (
    <>
      <Pagination label="Страницы списка в админке" page={currentPage} pageCount={pageCount} onPageChange={setPage} />
      <div className="workspacePagination">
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
