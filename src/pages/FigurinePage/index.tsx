// @ts-nocheck
import FigurineBreadcrumbs from './figurine-breadcrumbs/figurine-breadcrumbs';
import PhotoGallery from './photo-gallery/photo-gallery';
import FigurineDetails from './figurine-details/figurine-details';
import RelatedFigurines from './related-figurines/related-figurines';
import FigurineInformationDialog from './figurine-information-dialog/figurine-information-dialog';
import Link from '@/shared/ui/link/link.tsx';
import PurchasePlanModal from '@/features/collection/ui/purchase-plan-modal/purchase-plan-modal.tsx';
import AuthRequiredModal from '@/features/collection/ui/auth-required-modal/auth-required-modal.tsx';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  if ($v?.notFound)
    return (
      <div className="figurineGroup">
        <SiteHeader current="catalog" />
        <main className="pageContainer spWrapLayout">
          <h1 className="spWrapTitle">Статуэтка не найдена</h1>
          <p className="spWrapText">Предмет удалён, скрыт или ссылка указана неверно.</p>
          <Link className="spWrapLink" href="/catalog">
            Вернуться в каталог
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  return (
    <>
      <div className="figurineGroup2" id="top">
        <SiteHeader current="catalog" />
        <main className="figurineContent">
          <div className="pageContainer figurinePath">
            <FigurineBreadcrumbs model={{ item: $v?.item }} />
          </div>
          <PhotoGallery
            key={$v.item.id}
            model={{ photos: $v?.photos, itemMark: $v?.itemMark }}
          />
          <div className="pageContainer figurineDescription">
            <FigurineDetails model={{ item: $v?.item, specs: $v?.specs, tags: $v?.tags, itemPlan: $v?.itemPlan }} />
          </div>
          <RelatedFigurines model={{ others: $v?.others }} />
        </main>{' '}
        <FigurineInformationDialog
          model={{ tagsOpen: $v?.tagsOpen, closeTags: $v?.closeTags, item: $v?.item, tags: $v?.tags, specs: $v?.specs }}
        />
        {$v?.gate?.open ? (
          <>
            <AuthRequiredModal gate={$v?.gate} />
          </>
        ) : null}{' '}
        {$v?.plan?.open ? (
          <>
            <PurchasePlanModal plan={$v?.plan} compact />
          </>
        ) : null}{' '}
        <div className="figurineGroup5">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './figurine.logic';
import css from './figurine.css?raw';

export default definePage(Logic, View, css, {
  title: 'Статуэтка — карточка предмета',
  defaults: {},
  preview: {
    width: 1440,
    height: 3160,
  },
}, { getTitle: ({ item }) => item?.title || 'Статуэтка не найдена' });
