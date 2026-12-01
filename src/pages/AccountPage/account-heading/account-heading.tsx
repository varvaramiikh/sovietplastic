import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import AdminPanelLink from '@/features/auth/ui/admin-panel-link/admin-panel-link';
import { type AccountHeadingProps } from './account-heading.logic';
import './account-heading.module.css';

export default function AccountHeading({ model: $v }: AccountHeadingProps) {
  return (
    <>
      <div className="spWrapGroup2">
        <div className="spWrapGroup3">
          <p className="spWrapText3">{$v?.greeting}</p>
          <h1 className="spWrapTitle">Мой каталог</h1>
        </div>
        <div className="siteWho">
          <div className="siteAva spAvaLayout">
            {' '}
            {$v?.hasAvatar ? (
              <>
                <Image className="spAvaImage" src={$v?.avatar} alt="" />
              </>
            ) : null}{' '}
            {$v?.noAvatar ? (
              <>
                <Icon name="accountIcon2" aria-hidden="true" className="spAvaIcon iconSize28By28" />
              </>
            ) : null}{' '}
          </div>
          <div className="spWhoGroup">
            <p className="spWhoText">{$v?.displayName}</p>
            <p className="spWhoText2">{$v?.displayEmail}</p>
          </div>{' '}
          <Button type="button" className="siteGhost spGhostLayout" onClick={$v?.openEdit}>
            <Icon name="accountIcon3" aria-hidden="true" className="spGhostIcon iconSize14By14" />
            Редактировать профиль
          </Button>{' '}
          {$v?.isAdmin ? (
            <>
              <AdminPanelLink className="spBtnLayout2" onClick={$v?.goAdmin} />
            </>
          ) : null}{' '}
        </div>
      </div>
    </>
  );
}
