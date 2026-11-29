// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { type CatalogPaginationProps } from './catalog-pagination.logic';
import './catalog-pagination.module.css';

export default function CatalogPagination({ model: $v }: CatalogPaginationProps) {
  return (
    <>
      {$v?.hasPages ? (
        <>
          <nav aria-label="Страницы каталога" className="sitePagination spPaginationLayout">
            {' '}
            <Button
              type="button"
              className="sitePage sitePageArrow"
              aria-label="Предыдущая страница"
              disabled={$v?.noPrev}
              onClick={$v?.prev}
            >
              <Icon name="arrowLeft" aria-hidden="true" className="spPageIcon iconSize14By12" />
            </Button>{' '}
            {($v?.pages || []).map((p, $index) => (
              <Fragment key={p?.key}>
                {p?.gap ? (
                  <Button
                    type="button"
                    className="sitePage sitePageGap"
                    aria-label={p?.label}
                    title={p?.label}
                    onClick={p?.pick}
                  >
                    …
                  </Button>
                ) : (
                  <Button
                    type="button"
                    className={`sitePage ${__s(p?.cls)}`}
                    aria-current={p?.current}
                    onClick={p?.pick}
                  >
                    {p?.n}
                  </Button>
                )}
              </Fragment>
            ))}{' '}
            <Button
              type="button"
              className="sitePage sitePageArrow"
              aria-label="Следующая страница"
              disabled={$v?.noNext}
              onClick={$v?.next}
            >
              <Icon name="arrowRight7" aria-hidden="true" className="spPageIcon2 iconSize14By12" />
            </Button>{' '}
            <span className="sitePageSummary" role="status">
              {$v?.pageSummary}
            </span>
          </nav>
        </>
      ) : null}{' '}
    </>
  );
}
