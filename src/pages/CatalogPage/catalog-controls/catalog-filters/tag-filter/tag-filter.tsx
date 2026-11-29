// @ts-nocheck
import Button from '@/shared/ui/button/button.tsx';
import { showPublicCategories } from '@/shared/lib/features';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { type TagFilterProps } from './tag-filter.logic';
import './tag-filter.module.css';

export default function TagFilter({ model: $v }: TagFilterProps) {
  return (
    <>
      <div className="siteFrow spFrowLayout" data-has-categories={showPublicCategories}>
        {' '}
        <span className="siteFlabel" id="f-tag">
          Теги
        </span>{' '}
        <div className="siteChips" role="group" aria-labelledby="f-tag">
          {' '}
          {($v?.tagOpts || []).map((o, $index) => (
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
    </>
  );
}
