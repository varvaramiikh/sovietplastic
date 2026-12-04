import AdminPanelLink from '@/features/auth/ui/admin-panel-link/admin-panel-link';
import Icon from '@/shared/ui/icon/icon';
import HeaderBrand from '@/widgets/site-header/header-brand/header-brand';
import ProfileMenu from '@/widgets/site-header/header-actions/profile-menu/profile-menu';
import { useWorkspaceHeader, type WorkspaceHeaderProps } from './workspace-header.logic';
import styles from './workspace-header.module.css';

export default function WorkspaceHeader({ me, signOut, followSectionLink, guarded, setError, navOpen, setNavOpen }: WorkspaceHeaderProps) {
  const { profile, navigationButton, profileOpen, setProfileOpen } = useWorkspaceHeader(navOpen, setNavOpen);
  return (
    <header className={`adminTopbar ${styles.header}`}>
      <div className={styles.brand}><HeaderBrand inverted /></div>
      <AdminPanelLink className={styles.panelLink} onClick={(event) => followSectionLink(event, 'overview')} />
      <button
        ref={navigationButton}
        type="button"
        className={styles.navigationButton}
        aria-label="Разделы админ-панели"
        aria-controls="workspace-navigation"
        aria-expanded={navOpen}
        onClick={() => setNavOpen(!navOpen)}
      >
        <span>Разделы</span>
        <Icon name="catalogIcon1" className={styles.navigationChevron} />
      </button>
      <div className={styles.profile} ref={profile}>
        <ProfileMenu
          onAdminNavigate={(event) => {
            setProfileOpen(false);
            followSectionLink(event, 'overview');
          }}
          model={{
            signedOut: false,
            signedIn: true,
            isAdmin: true,
            avatar: me.avatar ?? '',
            hasAvatar: !!me.avatar,
            noAvatar: !me.avatar,
            menuOpen: profileOpen,
            menuExpanded: profileOpen ? 'true' : 'false',
            toggleMenu: () => setProfileOpen((open) => !open),
            signOut: () => {
              setProfileOpen(false);
              guarded(() => { void signOut().catch((error: Error) => setError(error.message)); });
            },
          }}
        />
      </div>
    </header>
  );
}
