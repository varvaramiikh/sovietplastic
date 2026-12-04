// @ts-nocheck
import HeaderBrand from './header-brand/header-brand';
import HeaderActions from './header-actions/header-actions';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';

function View({ $v }: { $v: any }) {
  return (
    <>
      <header className="siteHeader siteHeaderLayout">
        <div className="siteHeaderGroup">
          {' '}
          <HeaderBrand />
          <HeaderActions
            model={{
              links: $v?.links,
              signedOut: $v?.signedOut,
              signedIn: $v?.signedIn,
              menuExpanded: $v?.menuExpanded,
              toggleMenu: $v?.toggleMenu,
              hasAvatar: $v?.hasAvatar,
              avatar: $v?.avatar,
              noAvatar: $v?.noAvatar,
              menuOpen: $v?.menuOpen,
              isAdmin: $v?.isAdmin,
              signOut: $v?.signOut,
            }}
          />
        </div>
      </header>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './site-header.logic';
import './site-header.module.css';

export default definePage(
  Logic,
  View,
  '',
  {
    title: 'Шапка сайта',
    defaults: {
      current: '',
      signedIn: false,
    },
    preview: {
      width: 1440,
      height: 71,
    },
  },
  { component: true },
);
