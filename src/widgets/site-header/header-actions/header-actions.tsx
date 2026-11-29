import HeaderNavigation from './header-navigation/header-navigation';
import ProfileMenu from './profile-menu/profile-menu';
import { type HeaderActionsProps } from './header-actions.logic';
import './header-actions.module.css';

export default function HeaderActions({ model: $v }: HeaderActionsProps) {
  return (
    <>
      <div className="siteHeaderGroup2">
        <HeaderNavigation model={{ links: $v?.links }} />
        <ProfileMenu
          model={{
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
    </>
  );
}
