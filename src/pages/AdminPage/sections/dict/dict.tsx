// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import TextArea from '@/shared/ui/text-area/text-area.tsx';
import Checkbox from '@/shared/ui/checkbox/checkbox.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Link from '@/shared/ui/link/link.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSDictProps } from './dict.logic';
import './dict.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSDict({ $v }: SectionSDictProps) {
  return (
    <>
      <div className="adminFormhead">
        <div className="aFormheadGroup">
          <nav className="adminCrumbs" aria-label="Путь">
            {($v?.crumbs || []).map((c, $index) => (
              <Fragment key={$index}>
                {c?.link ? (
                  <>
                    <Button type="button" className="adminCrumb" onClick={c?.go}>
                      {c?.l}
                    </Button>
                    <span className="aCrumbsLabel" aria-hidden="true">→</span>
                  </>
                ) : null}
                {c?.last ? (
                  <>
                    <span className="adminCrumbCur">{c?.l}</span>
                  </>
                ) : null}
              </Fragment>
            ))}
          </nav>
          <h1 className="adminH1 aH1Layout">
            {$v?.F?.heading}
          </h1>{' '}
          {$v?.F?.hasSub ? (
            <>
              <p className="adminSub aSubLayout">
                {$v?.F?.sub}
              </p>
            </>
          ) : null}{' '}
        </div>
        <div className="adminRow aRowLayout">
          {' '}
          <span className={$v?.F?.dirtyCls}>{$v?.F?.dirtyText}</span>{' '}
          {$v?.F?.hasView ? (
            <>
              <Link href={__href($v?.F?.viewHref)} className="adminGhost" onClick={$v?.F?.view}>
                Открыть на сайте ↗
              </Link>
            </>
          ) : null}{' '}
          <Button type="button" className="adminGhost" onClick={$v?.F?.cancel}>
            Отмена
          </Button>{' '}
          <Button type="button" className="adminBtn" disabled={$v?.saving} onClick={$v?.F?.save}>
            {$v?.F?.saveText}
          </Button>{' '}
        </div>
      </div>{' '}
      {$v?.F?.hasErrors ? (
        <>
          <p className="adminAlert aAlertLayout" role="alert">
            {$v?.F?.errorText}
          </p>
        </>
      ) : null}{' '}
      <section className="adminCard aCardLayout">
        <div className="aCardGroup">
          <div className="adminF">
            <label className="aFLabel" htmlFor="d-name">
              {$v?.F?.nameLabel}
              <span className="adminReq">*</span>
            </label>
            <TextInput
              id="d-name"
              className="adminInput"
              type="text"
              value={$v?.F?.d?.name}
              onChange={$v?.F?.set?.name}
              aria-invalid={$v?.F?.inv?.name}
            />
            {$v?.F?.e?.name ? (
              <>
                <span className="adminErr">{$v?.F?.em?.name}</span>
              </>
            ) : null}
            {$v?.F?.hasSimilar ? (
              <>
                <span className="adminWarn">{$v?.F?.similar}</span>
              </>
            ) : null}
          </div>{' '}
          {$v?.F?.isKind ? (
            <>
              <label className="adminSwitch">
                <Checkbox className="aSwitchCheckbox" type="checkbox" checked={$v?.F?.d?.visible} onChange={$v?.F?.set?.visibleBox} />
                <span className="adminSwitchUi" aria-hidden="true"></span>
                <span className="aSwitchLabel2">
                  <b className="aSwitchEmphasis">Показывать на сайте</b>
                  <br className="aSwitchLineBreak" />
                  <span className="adminHint">Скрытый тип убирает с сайта и все статуэтки этого типа.</span>
                </span>
              </label>
            </>
          ) : null}{' '}
          {$v?.F?.isAuthor ? (
            <>
              <div className="adminF">
                <label className="aFLabel5" htmlFor="d-text">Текст об авторе</label>
                <TextArea
                  id="d-text"
                  className="adminTextarea aTextareaLayout"
                  value={$v?.F?.d?.text}
                  onChange={$v?.F?.set?.text}
                />
              </div>
              <div className="adminGrid2">
                <div className="adminF">
                  <label className="aFLabel6" htmlFor="d-st">Источник</label>
                  <TextInput
                    id="d-st"
                    className="adminInput"
                    type="text"
                    value={$v?.F?.d?.sourceText}
                    onChange={$v?.F?.set?.sourceText}
                  />
                </div>
                <div className="adminF">
                  <label className="aFLabel7" htmlFor="d-su">Ссылка на источник</label>
                  <TextInput
                    id="d-su"
                    className="adminInput"
                    type="url"
                    placeholder="https://"
                    value={$v?.F?.d?.sourceUrl}
                    onChange={$v?.F?.set?.sourceUrl}
                    aria-invalid={$v?.F?.inv?.sourceUrl}
                  />
                  {$v?.F?.e?.sourceUrl ? (
                    <>
                      <span className="adminErr">{$v?.F?.em?.sourceUrl}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}{' '}
          {$v?.F?.showLinked ? (
            <>
              <div className="aCardGroup5">
                <p className="adminLab aLabLayout">
                  {$v?.F?.linkedTitle}
                  {' · '}
                  {$v?.F?.linkedCount}
                </p>{' '}
                {$v?.F?.noLinked ? (
                  <>
                    <p className="adminHint aHintLayout">
                      Связанных статуэток нет.
                    </p>
                  </>
                ) : null}{' '}
                <div className="aCardGroup6">
                  {($v?.F?.linked || []).map((v, $index) => (
                    <Fragment key={$index}>
                      <div className="adminTr aTrLayout">
                        <div className="adminThumb">
                          <Image className="aThumbImage" src={v?.src} alt="" />
                        </div>
                        <Button type="button" className="adminTbtn" onClick={v?.go}>
                          {v?.l}
                        </Button>
                      </div>
                    </Fragment>
                  ))}
                </div>{' '}
                {$v?.F?.moreLinked ? (
                  <>
                    <Button type="button" className="adminLink aLinkLayout" onClick={$v?.F?.allLinked}>
                      Показать все в списке статуэток
                    </Button>
                  </>
                ) : null}{' '}
              </div>
            </>
          ) : null}{' '}
          <div className="aCardGroup7">
            <div className="adminMeta">
              {' '}
              <span className="aMetaLabel">
                {'Создано: '}
                <b className="aMetaEmphasis">{$v?.F?.svc?.created}</b>
              </span>{' '}
              <span className="aMetaLabel2">
                {'Кем создано: '}
                <b className="aMetaEmphasis2">{$v?.F?.svc?.createdBy}</b>
              </span>{' '}
              <span className="aMetaLabel3">
                {'Изменено: '}
                <b className="aMetaEmphasis3">{$v?.F?.svc?.modified}</b>
              </span>{' '}
              <span className="aMetaLabel4">
                {'Кем изменено: '}
                <b className="aMetaEmphasis4">{$v?.F?.svc?.modifiedBy}</b>
              </span>{' '}
            </div>
          </div>{' '}
          {$v?.F?.canDelete ? (
            <>
              <Button
                type="button"
                className="adminGhost adminDanger aGhostLayout"
                onClick={$v?.F?.del}
              >
                {$v?.F?.delText}
              </Button>
            </>
          ) : null}{' '}
        </div>
      </section>
    </>
  );
}
