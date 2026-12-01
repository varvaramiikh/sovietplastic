// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { Fragment } from 'react';
import { __href } from '@/shared/lib/dc';
import { type RecentMaterialsProps } from './recent-materials.logic';
import './recent-materials.module.css';

export default function RecentMaterials({ model: $v }: RecentMaterialsProps) {
  return (
    <>
      <section id="news" className="homeContainer kWrapLayout4">
        <div className="homeHead">
          <h2 className="kHeadHeading3">
            Новости
            <br className="kHeadLineBreak2" />и материалы
          </h2>{' '}
          <Link className="kHeadLink2" href="/articles">
            Все материалы
            <Icon name="arrowRight7" aria-hidden="true" className="kHeadIcon2 iconSize14By12" />
          </Link>{' '}
        </div>
        <div className="homeNews kNewsLayout">
          {' '}
          {($v?.posts || []).map((p, $index) => (
            <Fragment key={$index}>
              <article className="kNewsArticle">
                {' '}
                <Link className="kNewsLink" href={__href(p?.href)} aria-label={p?.title}>
                  <figure className="kNewsFigure" data-tone={p?.bg === '#C9D5E5' ? 'blue' : 'mist'}>
                    {' '}
                    <Image
                      className="kNewsImage"
                      src={p?.img}
                      alt=""
                      data-portrait={p?.h === '74%' ? 'short' : 'standard'}
                    />{' '}
                  </figure>
                </Link>{' '}
                <div className="kNewsContent">
                  <p className="kNewsText">{p?.date}</p>
                  <h3 className="kNewsSubheading">
                    <Link className="kNewsLink2" href={__href(p?.href)}>
                      {p?.title}
                    </Link>
                  </h3>
                  <p className="kNewsText2">{p?.text}</p>
                </div>
              </article>
            </Fragment>
          ))}{' '}
        </div>
      </section>
    </>
  );
}
