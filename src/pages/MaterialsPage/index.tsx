// @ts-nocheck
import MaterialsHeading from './materials-heading/materials-heading';
import MaterialSearch from './material-search/material-search';
import MaterialResults from './material-results/material-results';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="materialsGroup">
        <SiteHeader current="materials" />
        <main className="materialsContent">
          <MaterialsHeading />
          <section className="pageContainer spWrapLayout2">
            <MaterialSearch model={{ q: $v?.q, search: $v?.search, count: $v?.count }} />
            <MaterialResults model={{ empty: $v?.empty, items: $v?.items }} />
          </section>
        </main>
        <div className="materialsGroup2">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './materials.logic';
import css from './materials.css?raw';

export default definePage(Logic, View, css, {
  title: 'Материалы — Советский пластик',
  defaults: {},
  preview: {
    width: 1440,
    height: 2160,
  },
});
