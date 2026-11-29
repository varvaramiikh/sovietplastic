// @ts-nocheck
import CarboliteHeading from './carbolite-heading/carbolite-heading';
import CarboliteCover from './carbolite-cover/carbolite-cover';
import CarboliteIntroduction from './carbolite-introduction/carbolite-introduction';
import CarboliteProduction from './carbolite-production/carbolite-production';
import CarboliteExamples from './carbolite-examples/carbolite-examples';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="carboliteGroup">
        <SiteHeader current="carbolite" />
        <main className="carboliteContent">
          <CarboliteHeading />
          <CarboliteCover />
          <div className="carboliteGroup2" aria-hidden="true"></div>
          <CarboliteIntroduction />
          <CarboliteProduction />
          <CarboliteExamples />
        </main>
        <div className="carboliteGroup3">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './carbolite.logic';
import css from './carbolite.css?raw';

export default definePage(Logic, View, css, {
  title: 'О карболите',
  defaults: {},
  preview: {
    width: 1440,
    height: 3860,
  },
});
