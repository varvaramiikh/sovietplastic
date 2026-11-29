// @ts-nocheck
import FigureCard from '@/entities/figurine/ui/figure-card/figure-card.tsx';
import { Fragment } from 'react';
import { type CatalogResultsProps } from './catalog-results.logic';
import './catalog-results.module.css';

export default function CatalogResults({ model: $v }: CatalogResultsProps) {
  return (
    <>
      {$v?.isEmpty ? (
        <>
          <div className="spWrapGroup9">
            <p className="spWrapText2">Ничего не найдено</p>
            <p className="spWrapText3">Попробуйте убрать часть фильтров или изменить запрос.</p>
          </div>
        </>
      ) : null}{' '}
      <div className="siteGrid spGridLayout">
        {' '}
        {($v?.pageItems || []).map((it, $index) => (
          <Fragment key={$index}>
            <FigureCard item={it} />
          </Fragment>
        ))}{' '}
      </div>{' '}
    </>
  );
}
