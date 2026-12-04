// @ts-nocheck
import AuthTabs from './auth-tabs/auth-tabs';
import AuthForm from './auth-form/auth-form';
import Image from '@/shared/ui/image/image.tsx';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  return (
    <>
      <div className="loginGroup">
        <SiteHeader current="" />
        <main className="loginContent">
          <section className="pageContainer spWrapLayout">
            <div className="authForm">
              <div className="spAuthGroup">
                <h1 className="spAuthTitle">{$v?.heading}</h1>
                <p className="spAuthText">{$v?.lead}</p>
                <AuthTabs
                  model={{
                    loginTabCls: $v?.loginTabCls,
                    loginSel: $v?.loginSel,
                    toLogin: $v?.toLogin,
                    regTabCls: $v?.regTabCls,
                    regSel: $v?.regSel,
                    toReg: $v?.toReg,
                  }}
                />
                <AuthForm
                  model={{
                    submit: $v?.submit,
                    isReg: $v?.isReg,
                    name: $v?.name,
                    setName: $v?.setName,
                    showEmail: $v?.showEmail,
                    email: $v?.email,
                    setEmail: $v?.setEmail,
                    showPassword: $v?.showPassword,
                    passAuto: $v?.passAuto,
                    pass: $v?.pass,
                    setPass: $v?.setPass,
                    passHint: $v?.passHint,
                    confirmPassword: $v?.confirmPassword,
                    pass2: $v?.pass2,
                    setPass2: $v?.setPass2,
                    codeStep: $v?.codeStep,
                    code: $v?.code,
                    setCode: $v?.setCode,
                    message: $v?.message,
                    mode: $v?.mode,
                    busy: $v?.busy,
                    toForgot: $v?.toForgot,
                    canRestart: $v?.canRestart,
                    resend: $v?.resend,
                    editEmail: $v?.editEmail,
                    hasError: $v?.hasError,
                    error: $v?.error,
                    submitLabel: $v?.submitLabel,
                    switchText: $v?.switchText,
                    switchMode: $v?.switchMode,
                    switchLink: $v?.switchLink,
                  }}
                />
              </div>
              <div className="siteAuthArt spAuthArtLayout" aria-hidden="true">
                {' '}
                <Image className="spAuthArtImage" src="/images/logo-accent.svg" alt="" />{' '}
              </div>
            </div>
          </section>
        </main>
        <div className="loginGroup2">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './login.logic';
import css from './login.css?raw';

export default definePage(Logic, View, css, {
  title: 'Вход и регистрация — Советский пластик',
  defaults: {
    mode: 'login',
  },
  preview: {
    width: 1440,
    height: 1140,
  },
});
