// @ts-nocheck
import AccountSignInPrompt from './account-sign-in-prompt/account-sign-in-prompt';
import AccountHeading from './account-heading/account-heading';
import AccountCollectionTabs from './account-collection-tabs/account-collection-tabs';
import AccountCollectionResults from './account-collection-results/account-collection-results';
import ProfileEditor from './profile-editor/profile-editor';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="accountGroup">
        <SiteHeader current="" />
        <main className="accountContent">
          {' '}
          {$v?.guest ? (
            <>
              <AccountSignInPrompt />
            </>
          ) : null}{' '}
          {$v?.signed ? (
            <>
              <section className="pageContainer spWrapLayout2">
                <AccountHeading
                  model={{
                    greeting: $v?.greeting,
                    hasAvatar: $v?.hasAvatar,
                    avatar: $v?.avatar,
                    noAvatar: $v?.noAvatar,
                    displayName: $v?.displayName,
                    displayEmail: $v?.displayEmail,
                    openEdit: $v?.openEdit,
                    isAdmin: $v?.isAdmin,
                    goAdmin: $v?.goAdmin,
                  }}
                />
                <AccountCollectionTabs
                  model={{
                    wantTabCls: $v?.wantTabCls,
                    wantSel: $v?.wantSel,
                    toWant: $v?.toWant,
                    budgetText: $v?.budgetText,
                    wantCount: $v?.wantCount,
                    haveTabCls: $v?.haveTabCls,
                    haveSel: $v?.haveSel,
                    toHave: $v?.toHave,
                    haveText: $v?.haveText,
                    haveCount: $v?.haveCount,
                  }}
                />
                <AccountCollectionResults
                  model={{
                    isEmpty: $v?.isEmpty,
                    emptyTitle: $v?.emptyTitle,
                    emptyText: $v?.emptyText,
                    shown: $v?.shown,
                  }}
                />
              </section>
            </>
          ) : null}{' '}
        </main>{' '}
        <ProfileEditor
          model={{
            editOpen: $v?.editOpen,
            closeEdit: $v?.closeEdit,
            saving: $v?.saving,
            dHasAvatar: $v?.dHasAvatar,
            dAvatar: $v?.dAvatar,
            dNoAvatar: $v?.dNoAvatar,
            avatarLabel: $v?.avatarLabel,
            pickAvatar: $v?.pickAvatar,
            dropAvatar: $v?.dropAvatar,
            draft: $v?.draft,
            setName: $v?.setName,
            currentPassword: $v?.currentPassword,
            setCurrentPassword: $v?.setCurrentPassword,
            pass: $v?.pass,
            setPass: $v?.setPass,
            pass2: $v?.pass2,
            setPass2: $v?.setPass2,
            hasError: $v?.hasError,
            error: $v?.error,
            saveDisabled: $v?.saveDisabled,
            save: $v?.save,
            saveLabel: $v?.saveLabel,
            signOut: $v?.signOut,
          }}
        />
        {$v?.toast ? (
          <>
            <p className="siteToast" role="status">
              {$v?.toastText}
            </p>
          </>
        ) : null}{' '}
        <div className="accountGroup3">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './account.logic';
import css from './account.css?raw';

export default definePage(Logic, View, css, {
  title: 'Личный кабинет — Советский пластик',
  defaults: {
    signedIn: true,
    editOpen: false,
  },
  preview: {
    width: 1440,
    height: 1640,
  },
});
