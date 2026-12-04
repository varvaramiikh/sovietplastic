import Button from '@/shared/ui/button/button';
import Icon from '@/shared/ui/icon/icon';
import { paginationItems, type PaginationProps } from './pagination.logic';
import './pagination.module.css';

export default function Pagination({ page, pageCount, onPageChange, label, showSinglePage = false }: PaginationProps) {
  if (pageCount <= 1 && !showSinglePage) return null;

  return (
    <nav aria-label={label} className="sitePagination spPaginationLayout">
      <Button className="sitePage sitePageArrow" aria-label="Предыдущая страница" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <Icon name="arrowLeft" className="pageArrowIcon" />
      </Button>
      {paginationItems(page, pageCount).map((item) => {
        if (typeof item === 'number') {
          return (
            <Button key={item} className="sitePage" aria-current={item === page ? 'page' : undefined} onClick={() => onPageChange(item)}>
              {item}
            </Button>
          );
        }
        const target = item === 'before' ? Math.max(2, page - 5) : Math.min(pageCount - 1, page + 5);
        const jumpLabel = `Перейти на страницу ${target}`;
        return (
          <Button key={item} className="sitePage sitePageGap" aria-label={jumpLabel} title={jumpLabel} onClick={() => onPageChange(target)}>
            …
          </Button>
        );
      })}
      <Button className="sitePage sitePageArrow" aria-label="Следующая страница" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        <Icon name="arrowRight7" className="pageArrowIcon" />
      </Button>
      <span className="sitePageSummary" role="status">Страница {page} из {pageCount}</span>
    </nav>
  );
}
