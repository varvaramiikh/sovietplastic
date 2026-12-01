export interface RecordPaginationProps {
  currentPage: number;
  pageCount: number;
  setPage: (page: number) => void;
  per: number;
  setPer: (size: number) => void;
}
