// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import { __s } from '@/shared/lib/dc';
import { type AccountCollectionTabsProps } from './account-collection-tabs.logic';
import './account-collection-tabs.module.css';

export default function AccountCollectionTabs({ model: $v }: AccountCollectionTabsProps) {
  return (
    <>
      <div className="siteStats spStatsLayout" role="tablist" aria-label="Папки каталога">
        {' '}
        <Button
          type="button"
          role="tab"
          className={`siteStat ${__s($v?.wantTabCls)}`}
          aria-selected={$v?.wantSel}
          onClick={$v?.toWant}
        >
          {' '}
          <Icon name="accountIcon5" aria-hidden="true" className="spStatsIcon iconSize40By40" />{' '}
          <span className="spStatsLabel">
            <span className="siteStatL spStatLLayout">Хочу купить</span>
            <span className="siteStatS spStatSLayout">{$v?.budgetText}</span>
          </span>{' '}
          <span className="siteStatN">{$v?.wantCount}</span>{' '}
        </Button>{' '}
        <Button
          type="button"
          role="tab"
          className={`siteStat ${__s($v?.haveTabCls)}`}
          aria-selected={$v?.haveSel}
          onClick={$v?.toHave}
        >
          {' '}
          <Icon name="accountIcon6" aria-hidden="true" className="spStatsIcon2 iconSize40By40" />{' '}
          <span className="spStatsLabel3">
            <span className="siteStatL spStatLLayout2">Есть в каталоге</span>
            <span className="siteStatS spStatSLayout2">{$v?.haveText}</span>
          </span>{' '}
          <span className="siteStatN">{$v?.haveCount}</span>{' '}
        </Button>{' '}
      </div>{' '}
    </>
  );
}
