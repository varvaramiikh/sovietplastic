import Link from '@/shared/ui/link/link.tsx';
import { Fragment } from 'react';
import { __href } from '@/shared/lib/dc';
import { type HeaderNavigationProps } from './header-navigation.logic';
import './header-navigation.module.css';

export default function HeaderNavigation({ model: $v }: HeaderNavigationProps) {
  return (
    <>
      <nav className="siteHeaderNavigation" aria-label="Основное меню">
        {' '}
        {($v?.links || []).map((link, $index) => (
          <Fragment key={$index}>
            {' '}
            <Link href={__href(link?.href)} className="navLink siteHeaderNavLink">
              {link?.label}
              {link?.active ? (
                <>
                  <span className="siteHeaderNavIndicator"></span>
                </>
              ) : null}
            </Link>{' '}
          </Fragment>
        ))}{' '}
      </nav>{' '}
    </>
  );
}
