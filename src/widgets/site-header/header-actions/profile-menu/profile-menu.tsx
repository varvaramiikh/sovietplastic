// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { type ProfileMenuProps } from './profile-menu.logic';
import './profile-menu.module.css';

export default function ProfileMenu({ model: $v, onAdminNavigate }: ProfileMenuProps) {
  return (
    <>
      {$v?.signedOut ? (
        <>
          {' '}
          <Link className="siteHeaderLink2 outlined" href="/login">
            Войти
          </Link>{' '}
        </>
      ) : null}{' '}
      {$v?.signedIn ? (
        <>
          <div className="siteHeaderGroup3" data-profile-menu>
            {' '}
            <Button
              className="siteHeaderButton"
              type="button"
              aria-label="Профиль"
              aria-haspopup="menu"
              aria-controls="profile-menu"
              aria-expanded={$v?.menuExpanded}
              onClick={$v?.toggleMenu}
            >
              {' '}
              {$v?.hasAvatar ? (
                <>
                  <Image className="siteHeaderImage2" src={$v?.avatar} alt="" />
                </>
              ) : null}{' '}
              {$v?.noAvatar ? (
                <>
                  <Icon name="siteHeaderIcon1" aria-hidden="true" className="siteHeaderIcon iconSize22By22" />
                </>
              ) : null}{' '}
            </Button>{' '}
            {$v?.menuOpen ? (
              <>
                <div className="siteHeaderProfileMenu lightOutline" role="menu" id="profile-menu">
                  {' '}
                  <Link className="siteHeaderLink3" href="/account" role="menuitem">
                    Личный кабинет
                  </Link>{' '}
                  {$v?.isAdmin ? (
                    <Link className="siteHeaderLink4" role="menuitem" href="/admin" onClick={onAdminNavigate}>
                      Админка
                    </Link>
                  ) : null}
                  <Button className="siteHeaderButton2" type="button" role="menuitem" onClick={$v?.signOut}>
                    Выйти из профиля
                  </Button>{' '}
                </div>
              </>
            ) : null}{' '}
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
