import type Logic from '../account.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ProfileEditorProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'editOpen'
    | 'closeEdit'
    | 'saving'
    | 'dHasAvatar'
    | 'dAvatar'
    | 'dNoAvatar'
    | 'avatarLabel'
    | 'pickAvatar'
    | 'dropAvatar'
    | 'draft'
    | 'setName'
    | 'currentPassword'
    | 'setCurrentPassword'
    | 'pass'
    | 'setPass'
    | 'pass2'
    | 'setPass2'
    | 'hasError'
    | 'error'
    | 'saveDisabled'
    | 'save'
    | 'saveLabel'
    | 'signOut'
  >;
}
