import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { type AvatarEditorProps } from './avatar-editor.logic';
import './avatar-editor.module.css';

export default function AvatarEditor({ model: $v }: AvatarEditorProps) {
  return (
    <>
      <div className="spDrawerGroup">
        <div className="siteAva spAvaLayout2">
          {' '}
          {$v?.dHasAvatar ? (
            <>
              <Image className="spAvaImage2" src={$v?.dAvatar} alt="Аватар" />
            </>
          ) : null}{' '}
          {$v?.dNoAvatar ? (
            <>
              <Icon name="accountIcon9" aria-hidden="true" className="spAvaIcon2 iconSize44By44" />
            </>
          ) : null}{' '}
        </div>
        <div className="spDrawerGroup2">
          {' '}
          <label className="siteGhost spGhostLayout2">
            {$v?.avatarLabel}
            <TextInput
              className="spGhostInput"
              type="file"
              accept="image/*"
              onChange={$v?.pickAvatar}
              aria-label="Загрузить аватар"
            />
          </label>{' '}
          {$v?.dHasAvatar ? (
            <>
              <Button type="button" className="siteLink" onClick={$v?.dropAvatar}>
                Удалить фото
              </Button>
            </>
          ) : null}{' '}
        </div>
      </div>
    </>
  );
}
