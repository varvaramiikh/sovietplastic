// @ts-nocheck
import Link from '@/shared/ui/link/link.tsx';
import { Fragment } from 'react';
import PurchaseSummary from './purchase-summary/purchase-summary';
import { type FigurineDetailsProps } from './figurine-details.logic';
import './figurine-details.module.css';

export default function FigurineDetails({ model: $v }: FigurineDetailsProps) {
  return (
    <>
      <div className="spTopGroup2">
        <h1 className="spTopTitle">{$v?.item?.title}</h1>
        <div className="spTopGroup3">
          <h2 className="spTopHeading">Характеристики</h2>
          <dl className="siteCol spColLayout">
            {' '}
            {($v?.specs || []).map((s, $index) => (
              <Fragment key={$index}>
                <div className="contentRow">
                  <dt className="spRowTerm">
                    <span className="spRowLabel">{s?.k}</span>
                    <i className="spRowDivider" aria-hidden="true"></i>
                  </dt>
                  <dd className="spRowValue">
                    {s?.href && /^(https?:\/\/|\/figurine\?id=)/i.test(s.href) ? (
                      <Link className="spRowLink" href={s.href}>
                        {s.v}
                      </Link>
                    ) : (
                      s?.v
                    )}
                  </dd>
                </div>
              </Fragment>
            ))}{' '}
            <div className="contentRow spRowLayout">
              <dt className="spRowTerm2">
                <span className="spRowLabel2">Теги</span>
                <i className="spRowDivider2" aria-hidden="true"></i>
              </dt>
              <dd className="spRowValue2">
                <ul className="spRowList">
                  {' '}
                  {($v?.tags || []).map((tag, $index) => (
                    <Fragment key={$index}>
                      <li className="spRowListItem">
                        <Link href="/catalog" onClick={tag?.go} className="filterChip">
                          {tag?.label}
                        </Link>
                      </li>
                    </Fragment>
                  ))}{' '}
                </ul>
              </dd>
            </div>
          </dl>{' '}
          <PurchaseSummary model={{ itemPlan: $v?.itemPlan }} />
        </div>
      </div>
    </>
  );
}
