import Icon from '@/shared/ui/icon/icon';
import Link from '@/shared/ui/link/link.tsx';
import FigureCard from '@/entities/figurine/ui/figure-card/figure-card.tsx';
import { Fragment } from 'react';
import { type RelatedFigurinesProps } from './related-figurines.logic';
import './related-figurines.module.css';

export default function RelatedFigurines({ model: $v }: RelatedFigurinesProps) {
  return (
    <>
      <section className="pageContainer spWrapLayout3">
        <div className="spWrapGroup">
          <h2 className="spWrapHeading">
            Другие предметы
            <br className="spWrapLineBreak" />
            каталога
          </h2>{' '}
          <Link className="spWrapLink4" href="/catalog">
            Весь каталог
            <Icon name="arrowRight7" aria-hidden="true" className="spWrapIcon iconSize14By12" />
          </Link>{' '}
        </div>
        <div className="siteMore spMoreLayout">
          {' '}
          {($v?.others || []).map((it, $index) => (
            <Fragment key={$index}>
              <FigureCard item={it} />
            </Fragment>
          ))}{' '}
        </div>
      </section>
    </>
  );
}
