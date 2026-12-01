// @ts-nocheck
import Button from '@/shared/ui/button/button.tsx';
import { showPublicCategories } from '@/shared/lib/features';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { type CategoryFilterProps } from './category-filter.logic';

export default function CategoryFilter({ model: $v }: CategoryFilterProps) {
  return (
    <>
      {showPublicCategories ? (
        <div className="siteFrow">
          {' '}
          <span className="siteFlabel" id="f-kind">
            Категория
          </span>{' '}
        <div className="siteChips categoryChips" role="group" aria-labelledby="f-kind">
            {' '}
            {($v?.kinds || []).map((o, $index) => (
              <Fragment key={$index}>
                {' '}
                <Button
                  type="button"
                  className={`filterChip ${__s(o?.cls)}`}
                  aria-pressed={o?.pressed}
                  onClick={o?.toggle}
                >
                  {o?.label}
                  <span className="siteChipN">{o?.count}</span>
                </Button>{' '}
              </Fragment>
            ))}{' '}
          </div>
        </div>
      ) : null}
    </>
  );
}
