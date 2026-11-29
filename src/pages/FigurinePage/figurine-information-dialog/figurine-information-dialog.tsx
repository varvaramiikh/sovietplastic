// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Button from '@/shared/ui/button/button.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { Fragment } from 'react';
import { type FigurineInformationDialogProps } from './figurine-information-dialog.logic';
import './figurine-information-dialog.module.css';

export default function FigurineInformationDialog({ model: $v }: FigurineInformationDialogProps) {
  return (
    <>
      {$v?.tagsOpen ? (
        <>
          <div className="figurineGroup3">
            {' '}
            <Button
              className="figurineButton"
              type="button"
              aria-label="Закрыть окно"
              onClick={$v?.closeTags}
            ></Button>{' '}
            <div className="figurineGroup4" role="dialog" aria-modal="true" aria-labelledby="tags-title">
              {' '}
              <Button className="figurineButton2" type="button" aria-label="Закрыть" onClick={$v?.closeTags}>
                <Icon name="accountIcon8" aria-hidden="true" className="figurineIcon iconSize16By16" />
              </Button>{' '}
              <h2 className="figurineTagsTitle" id="tags-title">
                {$v?.item?.title}
              </h2>
              <h3 className="figurineSubheading">Теги</h3>
              <ul className="figurineList">
                {' '}
                {($v?.tags || []).map((tag, $index) => (
                  <Fragment key={$index}>
                    <li className="figurineListItem">
                      <Link href="/catalog" onClick={tag?.go} className="siteTagc">
                        <i className="spTagcDivider" aria-hidden="true"></i>
                        {tag?.label}
                      </Link>
                    </li>
                  </Fragment>
                ))}{' '}
              </ul>
              <h3 className="figurineSubheading2">Характеристики</h3>
              <dl className="siteCol spColLayout3">
                {' '}
                {($v?.specs || []).map((s, $index) => (
                  <Fragment key={$index}>
                    <div className="contentRow spRowLayout4">
                      <dt className="spRowTerm5">
                        <span className="spRowLabel5">{s?.k}</span>
                        <i className="spRowDivider5" aria-hidden="true"></i>
                      </dt>
                      <dd className="spRowValue5">
                        {s?.href && /^(https?:\/\/|\/figurine\?id=)/i.test(s.href) ? (
                          <Link className="spRowLink3" href={s.href}>
                            {s.v}
                          </Link>
                        ) : (
                          s?.v
                        )}
                      </dd>
                    </div>
                  </Fragment>
                ))}{' '}
              </dl>
            </div>
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
