import type Logic from '../site-header.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface HeaderActionsProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'links'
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
