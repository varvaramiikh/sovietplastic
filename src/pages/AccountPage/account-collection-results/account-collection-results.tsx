// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Link from '@/shared/ui/link/link.tsx';
import FigureCard from '@/entities/figurine/ui/figure-card/figure-card.tsx';
import { Fragment } from 'react';
import { type AccountCollectionResultsProps } from './account-collection-results.logic';
import './account-collection-results.module.css';

export default function AccountCollectionResults({ model: $v }: AccountCollectionResultsProps) {
  return (
    <>
      {$v?.isEmpty ? (
        <>
          <div className="spWrapGroup5">
            <p className="spWrapText4">{$v?.emptyTitle}</p>
            <p className="spWrapText5">{$v?.emptyText}</p>{' '}
            <Link className="spWrapLink" href="/catalog">
              Перейти в каталог
              <Icon name="arrowRight7" aria-hidden="true" className="spWrapIcon iconSize14By12" />
            </Link>{' '}
          </div>
        </>
      ) : null}{' '}
      <div className="siteGrid spGridLayout">
        {' '}
        {($v?.shown || []).map((it, $index) => (
          <Fragment key={$index}>
            <FigureCard item={{ ...it, category: it?.kind, planOn: it?.showNote }} />
          </Fragment>
        ))}{' '}
      </div>
    </>
  );
}
