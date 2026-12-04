// @ts-nocheck
import BannerSlide from '@/widgets/banner-slide/banner-slide';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { type HomeBannerCarouselProps } from './home-banner-carousel.logic';
import './home-banner-carousel.module.css';

export default function HomeBannerCarousel({ model: $v }: HomeBannerCarouselProps) {
  return (
    <>
      {$v?.showNews ? (
        <>
          <div
            className="homeContainer homeCarousel kWrapLayout"
            role="region"
            aria-roledescription="карусель"
            aria-label="Новости сайта"
          >
            <div className="homeViewport">
              <div className="slideTrack kTrackLayout" data-slide-index={$v?.slideIndex}>
                {' '}
                {($v?.news || []).map((n, $index) => (
                  <Fragment key={$index}>
                    <BannerSlide item={n} />
                  </Fragment>
                ))}{' '}
              </div>{' '}
              <Button
                type="button"
                className="homeZone homeZoneL"
                aria-label="Предыдущая новость"
                onClick={$v?.prevNews}
              ></Button>{' '}
              <Button
                type="button"
                className="homeZone homeZoneR"
                aria-label="Следующая новость"
                onClick={$v?.nextNews}
              ></Button>{' '}
              <div className="homeDots">
                {' '}
                {($v?.news || []).map((n, $index) => (
                  <Fragment key={$index}>
                    {' '}
                    <Button
                      type="button"
                      className={`homeDot ${__s(n?.dotCls)}`}
                      aria-label={`Новость ${__s(n?.num)}`}
                      aria-current={n?.current}
                      onClick={n?.pick}
                    ></Button>{' '}
                  </Fragment>
                ))}{' '}
              </div>
            </div>
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
