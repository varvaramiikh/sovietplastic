// @ts-nocheck
import FooterBrand from './footer-brand/footer-brand';
import FooterNavigation from './footer-navigation/footer-navigation';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';

function View({ $v }: { $v: any }) {
  return (
    <>
      <footer className="siteFooter siteFooterLayout primary">
        <div className="siteFooterGroup">
          {' '}
          <FooterBrand />
          <FooterNavigation />
        </div>
        <p className="siteFooterText">© 2026 Советский пластик. Частный каталог карболитовых статуэток.</p>
      </footer>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './site-footer.logic';
import './site-footer.module.css';

export default definePage(
  Logic,
  View,
  '',
  {
    title: 'Подвал сайта',
    defaults: {},
    preview: {
      width: 1440,
      height: 176,
    },
  },
  { component: true },
);
