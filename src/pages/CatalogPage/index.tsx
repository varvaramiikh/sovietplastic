// @ts-nocheck
import CatalogHeading from './catalog-heading/catalog-heading';
import CatalogControls from './catalog-controls/catalog-controls';
import CatalogResults from './catalog-results/catalog-results';
import CatalogPagination from './catalog-pagination/catalog-pagination';
import PurchasePlanModal from '@/features/collection/ui/purchase-plan-modal/purchase-plan-modal.tsx';
import AuthRequiredModal from '@/features/collection/ui/auth-required-modal/auth-required-modal.tsx';
import { showPublicCategories } from '@/shared/lib/features';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="catalogGroup">
        <SiteHeader current="catalog" />
        <main className="catalogContent">
          <CatalogHeading />
          <section className="pageContainer spWrapLayout2">
            <CatalogControls
              model={{
                kinds: $v?.kinds,
                tagOpts: $v?.tagOpts,
                foundText: $v?.foundText,
                hasFilters: $v?.hasFilters,
                reset: $v?.reset,
                sortOpen: $v?.sortOpen,
                closeSort: $v?.closeSort,
                sortExpanded: $v?.sortExpanded,
                toggleSort: $v?.toggleSort,
                sortLabel: $v?.sortLabel,
                sortOptions: $v?.sortOptions,
                q: $v?.q,
                setQ: $v?.setQ,
              }}
            />
            <CatalogResults model={{ isEmpty: $v?.isEmpty, pageItems: $v?.pageItems }} />
            <CatalogPagination
              model={{
                hasPages: $v?.hasPages,
                noPrev: $v?.noPrev,
                prev: $v?.prev,
                pages: $v?.pages,
                noNext: $v?.noNext,
                next: $v?.next,
                pageSummary: $v?.pageSummary,
              }}
            />
          </section>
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
        <div className="catalogGroup2">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './catalog.logic';
import css from './catalog.css?raw';

export default definePage(Logic, View, css, {
  title: 'Каталог статуэток',
  defaults: {},
  preview: {
    width: 1440,
    height: 2640,
  },
});
