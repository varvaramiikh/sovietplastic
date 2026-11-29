// @ts-nocheck
import HomeBannerCarousel from './home-banner-carousel/home-banner-carousel';
import HomeHero from './home-hero/home-hero';
import FeaturedFigurines from './featured-figurines/featured-figurines';
import AboutCarbolite from './about-carbolite/about-carbolite';
import RecentMaterials from './recent-materials/recent-materials';
import PurchasePlanModal from '@/features/collection/ui/purchase-plan-modal/purchase-plan-modal.tsx';
import AuthRequiredModal from '@/features/collection/ui/auth-required-modal/auth-required-modal.tsx';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="mainGroup">
        <SiteHeader current="" />
        <main className="mainContent" id="top">
          <section className="homeFirst kFirstLayout" aria-label="Главный экран">
            {' '}
            <HomeBannerCarousel
              model={{
                showNews: $v?.showNews,
                slideIndex: $v?.slideIndex,
                news: $v?.news,
                prevNews: $v?.prevNews,
                nextNews: $v?.nextNews,
              }}
            />
            <HomeHero />
          </section>
          <FeaturedFigurines model={{ picks: $v?.picks }} />
          <AboutCarbolite />
          <RecentMaterials model={{ posts: $v?.posts }} />
        </main>{' '}
        {$v?.gate?.open ? (
          <>
            <AuthRequiredModal gate={$v?.gate} />
          </>
        ) : null}{' '}
        {$v?.plan?.open ? (
          <>
            <PurchasePlanModal plan={$v?.plan} />
          </>
        ) : null}{' '}
        <div className="mainGroup2">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './main.logic';
import css from './main.css?raw';

export default definePage(Logic, View, css, {
  title: 'Советский пластик — мир карболитовых статуэток',
  defaults: {
    newsMode: 'auto',
  },
  preview: {
    width: 1440,
    height: 4180,
  },
});
