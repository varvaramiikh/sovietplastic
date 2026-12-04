import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { isStaticDemo } from '@/shared/lib/urls';
import AvatarEditor from './avatar-editor/avatar-editor';
import ProfileNameField from './profile-name-field/profile-name-field';
import ProfilePasswordFields from './profile-password-fields/profile-password-fields';
import { type ProfileEditorProps } from './profile-editor.logic';
import './profile-editor.module.css';
import { useModal } from '@/shared/ui/modal/modal.logic';
import modalStyles from '@/shared/ui/modal/modal.module.css';

export default function ProfileEditor({ model: $v }: ProfileEditorProps) {
  return $v?.editOpen ? <ProfileEditorDialog model={$v} /> : null;
}

function ProfileEditorDialog({ model: $v }: ProfileEditorProps) {
  const { root, dialog } = useModal($v?.closeEdit, modalStyles.scrollLocked, '#p-name');
  return (
    <div ref={root}>
      {' '}
      <Button
        type="button"
        className="siteDrawerBg"
        aria-label="Закрыть окно"
        onClick={$v?.closeEdit}
      ></Button>{' '}
      <div
        ref={dialog}
        tabIndex={-1}
        className="siteDrawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        aria-busy={$v?.saving}
      >
        <fieldset className="spDrawerFieldset" disabled={$v?.saving}>
          {' '}
          <Button type="button" className="siteX" aria-label="Закрыть" onClick={$v?.closeEdit}>
            <Icon name="accountIcon8" aria-hidden="true" className="spXIcon iconSize16By16" />
          </Button>{' '}
          <h2 className="spDrawerEditTitle" id="edit-title">
            Профиль
          </h2>
          <AvatarEditor
            model={{
              dHasAvatar: $v?.dHasAvatar,
              dAvatar: $v?.dAvatar,
              dNoAvatar: $v?.dNoAvatar,
              avatarLabel: $v?.avatarLabel,
              pickAvatar: $v?.pickAvatar,
              dropAvatar: $v?.dropAvatar,
            }}
          />
          <ProfileNameField model={{ draft: $v?.draft, setName: $v?.setName }} />
          {!isStaticDemo && (
            <ProfilePasswordFields
              model={{
                currentPassword: $v?.currentPassword,
                setCurrentPassword: $v?.setCurrentPassword,
                pass: $v?.pass,
                setPass: $v?.setPass,
                pass2: $v?.pass2,
                setPass2: $v?.setPass2,
              }}
            />
          )}
          {$v?.hasError ? (
            <>
              <p className="spDrawerText" role="alert">
                {$v?.error}
              </p>
            </>
          ) : null}{' '}
          <div className="spDrawerGroup6">
            {' '}
            <Button type="button" className="siteBtn" disabled={$v?.saveDisabled} onClick={$v?.save}>
              {$v?.saveLabel}
            </Button>{' '}
            <Link href="/" onClick={$v?.signOut} className="siteLink spLinkLayout">
              Выйти из профиля
            </Link>{' '}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
