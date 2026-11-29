import type Logic from '../../site-header.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ProfileMenuProps {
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
