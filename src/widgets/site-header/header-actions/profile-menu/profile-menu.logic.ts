import type Logic from '../../site-header.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
import type { MouseEventHandler } from 'react';
export interface ProfileMenuProps {
  onAdminNavigate?: MouseEventHandler<HTMLAnchorElement>;
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'signedOut'
    | 'signedIn'
    | 'menuExpanded'
    | 'toggleMenu'
    | 'hasAvatar'
    | 'avatar'
    | 'noAvatar'
    | 'menuOpen'
    | 'isAdmin'
    | 'signOut'
  >;
}
