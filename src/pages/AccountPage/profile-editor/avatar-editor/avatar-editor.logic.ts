import type Logic from '../../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface AvatarEditorProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'dHasAvatar' | 'dAvatar' | 'dNoAvatar' | 'avatarLabel' | 'pickAvatar' | 'dropAvatar'
  >;
}
