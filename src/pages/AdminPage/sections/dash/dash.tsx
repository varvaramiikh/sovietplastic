// @ts-nocheck
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSDashProps } from './dash.logic';
import './dash.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSDash({ $v }: SectionSDashProps) {
  return (
    <>
      <div className="adminTop">
        <div className="aTopGroup">
          <h1 className="adminH1">Обзор</h1>
          <p className="adminSub">{$v?.dash?.hello}</p>
        </div>
        <Button type="button" className="adminBtn" onClick={$v?.dash?.addFigure}>
          + Добавить статуэтку
        </Button>
      </div>
      <div className="adminTiles aTilesLayout">
        {($v?.dash?.tiles || []).map((t, $index) => (
          <Fragment key={$index}>
            <Button type="button" className="adminTile" onClick={t?.go}>
              <p className="n">{t?.n}</p>
              <p className="l">{t?.l}</p>
            </Button>
          </Fragment>
        ))}
      </div>
      <p className="adminSync aSyncLayout">
        <i className="aSyncDivider"></i>
        {$v?.dash?.sync}
      </p>
      <div className="adminSplit aSplitLayout">
        <section className="adminCard">
          <h2 className="aCardHeading">Последние изменения</h2>{' '}
          {$v?.dash?.noRecent ? (
            <>
              <p className="adminHint aHintLayout">
                Изменений пока нет.
              </p>
            </>
          ) : null}{' '}
          <div className="aCardGroup">
            {($v?.dash?.recent || []).map((r, $index) => (
              <Fragment key={$index}>
                <div className="adminTr aTrLayout">
                  <span className="adminHint">{r?.type}</span>
                  <Button type="button" className="adminTbtn" onClick={r?.go}>
                    {r?.title}
                  </Button>
                  <span className="adminHint">{r?.date}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </section>
        <section className="adminCard">
          <h2 className="aCardHeading2">Что заполнить</h2>
          <p className="adminHint">Считается по текущим данным.</p>
          <div className="aCardGroup2">
            {($v?.dash?.tasks || []).map((t, $index) => (
              <Fragment key={$index}>
                <div className="adminTr aTrLayout2">
                  <span className="aTrLabel3">{t?.l}</span>
                  <b className="aTrEmphasis">{t?.n}</b>
                  {t?.has ? (
                    <>
                      <Button type="button" className="adminLink aLinkLayout" onClick={t?.go}>
                        Показать
                      </Button>
                    </>
                  ) : null}
                </div>
              </Fragment>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
