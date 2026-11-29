import Button from '@/shared/ui/button/button.tsx';
import { __s } from '@/shared/lib/dc';
import { type AuthTabsProps } from './auth-tabs.logic';
import './auth-tabs.module.css';

export default function AuthTabs({ model: $v }: AuthTabsProps) {
  return (
    <>
      <div className="siteTabs spTabsLayout" role="tablist">
        {' '}
        <Button
          type="button"
          role="tab"
          className={`siteTab ${__s($v?.loginTabCls)}`}
          aria-selected={$v?.loginSel}
          onClick={$v?.toLogin}
        >
          Вход
        </Button>{' '}
        <Button
          type="button"
          role="tab"
          className={`siteTab ${__s($v?.regTabCls)}`}
          aria-selected={$v?.regSel}
          onClick={$v?.toReg}
        >
          Регистрация
        </Button>{' '}
      </div>
    </>
  );
}
