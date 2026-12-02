// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { useSortMenu, type CatalogSortProps } from './catalog-sort.logic';
import './catalog-sort.module.css';

export default function CatalogSort({ model: $v }: CatalogSortProps) {
  const control = useSortMenu($v.sortOpen, $v.closeSort);
  return (
    <>
      <div className="spWrapGroup6">
        {' '}
        <span className="catalogControlText" id="cat-sort-label">
          Сортировка
        </span>{' '}
        <div className="spWrapGroup7" ref={control} data-sort-control>
          {' '}
          {$v?.sortOpen ? (
            <>
              {' '}
              <Button
                className="spWrapButton2"
                type="button"
                aria-label="Закрыть список"
                tabIndex="-1"
                onClick={$v?.closeSort}
              ></Button>{' '}
            </>
          ) : null}{' '}
          <Button
            className="spWrapButton3 lightOutline"
            type="button"
            aria-haspopup="listbox"
            aria-controls="catalog-sort-options"
            aria-expanded={$v?.sortExpanded}
            aria-labelledby="cat-sort-label cat-sort-value"
            onClick={$v?.toggleSort}
          >
            <span className="catalogControlText" id="cat-sort-value">{$v?.sortLabel}</span>
            <Icon
              name="catalogIcon1"
              aria-hidden="true"
              className="spWrapIcon iconSize12By8"
              data-expanded={$v?.sortOpen}
            />
          </Button>{' '}
          {$v?.sortOpen ? (
            <>
              <ul
                className="spWrapCatalogSortOptions lightOutline"
                role="listbox"
                id="catalog-sort-options"
                aria-labelledby="cat-sort-label"
              >
                {' '}
                {($v?.sortOptions || []).map((so, $index) => (
                  <Fragment key={$index}>
                    <li className="spWrapListItem" role="option" aria-selected={so?.selected}>
                      <Button type="button" onClick={so?.pick} className={`siteOpt ${__s(so?.cls)}`}>
                        <span className="catalogControlText">{so?.label}</span>
                        {so?.on ? (
                          <>
                            <Icon name="catalogIcon2" aria-hidden="true" className="spWrapIcon2 iconSize14By10" />
                          </>
                        ) : null}
                      </Button>
                    </li>
                  </Fragment>
                ))}{' '}
              </ul>
            </>
          ) : null}{' '}
        </div>
      </div>
    </>
  );
}
