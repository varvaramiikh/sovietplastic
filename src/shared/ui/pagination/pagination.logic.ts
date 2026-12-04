export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label: string;
  showSinglePage?: boolean;
}

export function paginationItems(page: number, count: number): Array<number | 'before' | 'after'> {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const start = page <= 3 ? 2 : Math.max(2, page >= count - 2 ? count - 3 : page - 1);
  const end = page >= count - 2 ? count - 1 : Math.min(count - 1, page <= 3 ? 4 : page + 1);
  const result: Array<number | 'before' | 'after'> = [1];
  if (start > 2) result.push('before');
  for (let n = start; n <= end; n++) result.push(n);
  if (end < count - 1) result.push('after');
  result.push(count);
  return result;
}
