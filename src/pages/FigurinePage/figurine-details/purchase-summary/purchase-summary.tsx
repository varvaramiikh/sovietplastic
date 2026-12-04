import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import { type PurchaseSummaryProps } from './purchase-summary.logic';
import './purchase-summary.module.css';

export default function PurchaseSummary({ model: $v }: PurchaseSummaryProps) {
  return (
    <>
      {$v?.itemPlan?.on ? (
        <>
          <div className="spTopGroup4">
            <div className="spTopGroup5">
              <p className="spTopText">
                <Icon name="accountIcon5" aria-hidden="true" className="spTopIcon iconSize16By16" />В списке «Хочу
                купить»
              </p>{' '}
              <Button type="button" className="modalTextButton" onClick={$v?.itemPlan?.edit}>
                Изменить
              </Button>{' '}
            </div>
            <dl className="siteCol spColLayout2">
              <div className="contentRow spRowLayout2">
                <dt className="spRowTerm3">
                  <span className="spRowLabel3">Где планирую купить</span>
                  <i className="spRowDivider3" aria-hidden="true"></i>
                </dt>
                <dd className="spRowValue3">{$v?.itemPlan?.note}</dd>
              </div>
              <div className="contentRow spRowLayout3">
                <dt className="spRowTerm4">
                  <span className="spRowLabel4">Примерная цена</span>
                  <i className="spRowDivider4" aria-hidden="true"></i>
                </dt>
                <dd className="spRowValue4">{$v?.itemPlan?.price}</dd>
              </div>
            </dl>
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
