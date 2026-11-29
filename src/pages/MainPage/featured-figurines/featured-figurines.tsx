// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Link from '@/shared/ui/link/link.tsx';
import FigureCard from '@/entities/figurine/ui/figure-card/figure-card.tsx';
import { Fragment } from 'react';
import { type FeaturedFigurinesProps } from './featured-figurines.logic';
import './featured-figurines.module.css';

export default function FeaturedFigurines({ model: $v }: FeaturedFigurinesProps) {
  return (
    <>
      <section id="collection" className="homeContainer kWrapLayout2">
        <div className="homeHead">
          <h2 className="kHeadHeading">
            Избранные
            <br className="kHeadLineBreak" />
            статуэтки
          </h2>{' '}
          <Link className="kHeadLink" href="/catalog">
            Весь каталог
            <Icon name="arrowRight7" aria-hidden="true" className="kHeadIcon iconSize14By12" />
          </Link>{' '}
        </div>
        <div className="homeGrid4 kGrid4Layout">
          {' '}
          {($v?.picks || []).map((it, $index) => (
            <Fragment key={$index}>
              <FigureCard item={it} />
            </Fragment>
          ))}{' '}
        </div>
      </section>
    </>
  );
}
