// @ts-nocheck
import TextArea from '@/shared/ui/text-area/text-area.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Link from '@/shared/ui/link/link.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSInfoProps } from './info.logic';
import './info.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSInfo({ $v }: SectionSInfoProps) {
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
      <div className="adminTabs" role="tablist">
        <Button type="button" role="tab" className={`adminTab ${__s($v?.F?.editCls)}`} onClick={$v?.F?.toEdit}>
          Редактор
        </Button>
        <Button type="button" role="tab" className={`adminTab ${__s($v?.F?.prevCls)}`} onClick={$v?.F?.toPrev}>
          Предпросмотр
        </Button>
      </div>{' '}
      {$v?.F?.editing ? (
        <>
          <section className="adminCard aCardLayout">
            <div className="aCardGroup">
              <div className="adminF">
                <label className="aFLabel" htmlFor="i-name">
                  Название
                  <span className="adminReq">*</span>
                </label>
                <TextInput
                  id="i-name"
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
              </div>
              <div className="adminF aFLayout">
                <label className="aFLabel4" htmlFor="i-date">
                  Дата материала
                  <span className="adminReq">*</span>
                </label>
                <TextInput
                  id="i-date"
                  className="adminInput"
                  type="date"
                  value={$v?.F?.d?.infoDate}
                  onChange={$v?.F?.set?.infoDate}
                  aria-invalid={$v?.F?.inv?.infoDate}
                />
                {$v?.F?.e?.infoDate ? (
                  <>
                    <span className="adminErr">{$v?.F?.em?.infoDate}</span>
                  </>
                ) : null}
              </div>
              <div className="adminF">
                <label className="aFLabel7" htmlFor="adminBody">Основной текст</label>{' '}
                <div className="adminTool" role="toolbar" aria-label="Форматирование">
                  <Button className="aToolButton" type="button" onClick={$v?.F?.fmt?.h}>
                    Заголовок
                  </Button>
                  <Button className="aToolButton2" type="button" onClick={$v?.F?.fmt?.b}>
                    <b className="aToolEmphasis">Жирный</b>
                  </Button>
                  <Button className="aToolButton3" type="button" onClick={$v?.F?.fmt?.i}>
                    <i className="aToolDivider">Курсив</i>
                  </Button>
                  <Button className="aToolButton4" type="button" onClick={$v?.F?.fmt?.ul}>
                    Список
                  </Button>
                  <Button className="aToolButton5" type="button" onClick={$v?.F?.fmt?.q}>
                    Цитата
                  </Button>
                  <Button className="aToolButton6" type="button" onClick={$v?.F?.fmt?.a}>
                    Ссылка
                  </Button>
                </div>{' '}
                <TextArea
                  id="adminBody"
                  className="adminTextarea aTextareaLayout"
                  value={$v?.F?.d?.text}
                  onChange={$v?.F?.set?.text}
                />{' '}
                <p className="adminHint aHintLayout">
                  Выделите текст и нажмите кнопку. Пустая строка начинает новый абзац.
                </p>
              </div>
              <div className="adminGrid2">
                <div className="adminF">
                  <label className="aFLabel8" htmlFor="i-st">Источник</label>
                  <TextInput
                    id="i-st"
                    className="adminInput"
                    type="text"
                    value={$v?.F?.d?.sourceText}
                    onChange={$v?.F?.set?.sourceText}
                  />
                </div>
                <div className="adminF">
                  <label className="aFLabel9" htmlFor="i-su">Ссылка на источник</label>
                  <TextInput
                    id="i-su"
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
              <div className="aCardGroup5">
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
              </div>
              <p className="adminHint aHintLayout2">
                В базе у материалов нет признака публикации: все материалы видны на сайте.
              </p>{' '}
              {$v?.F?.canDelete ? (
                <>
                  <Button
                    type="button"
                    className="adminGhost adminDanger aGhostLayout"
                    onClick={$v?.F?.del}
                  >
                    Удалить материал
                  </Button>
                </>
              ) : null}{' '}
            </div>
          </section>
        </>
      ) : null}{' '}
      {$v?.F?.preview ? (
        <>
          <article className="adminPrev">
            <p className="adminHint aHintLayout3">
              {$v?.F?.prevDate}
            </p>
            <h2 className="aPrevHeading"
            >
              {$v?.F?.prevTitle}
            </h2>{' '}
            {($v?.F?.blocks || []).map((b, $index) => (
              <Fragment key={$index}>
                {' '}
                {b?.h ? (
                  <>
                    <h3 className="aPrevSubheading">{b?.text}</h3>
                  </>
                ) : null}{' '}
                {b?.p ? (
                  <>
                    <p className="aPrevText">
                      {(b?.segs || []).map((g, $index) => (
                        <Fragment key={$index}>
                          {g?.isLink ? (
                            <>
                              <Link className="aPrevLink" href={__href(g?.href)} target="_blank" rel="noopener">
                                {g?.t}
                              </Link>
                            </>
                          ) : null}
                          {g?.plain ? (
                            <>
                              <span className="aPrevLabel" data-emphasis={g?.fs === "italic" ? "italic" : g?.fw === 600 ? "strong" : "plain"}>{g?.t}</span>
                            </>
                          ) : null}
                        </Fragment>
                      ))}
                    </p>
                  </>
                ) : null}{' '}
                {b?.q ? (
                  <>
                    <blockquote className="aPrevBlockquote">{b?.text}</blockquote>
                  </>
                ) : null}{' '}
                {b?.ul ? (
                  <>
                    <ul className="aPrevList">
                      {(b?.items || []).map((li, $index) => (
                        <Fragment key={$index}>
                          <li className="aPrevListItem">{li?.t}</li>
                        </Fragment>
                      ))}
                    </ul>
                  </>
                ) : null}{' '}
              </Fragment>
            ))}{' '}
            {$v?.F?.hasSource ? (
              <>
                <p className="adminHint aHintLayout4">
                  {'Источник: '}
                  <Link className="aHintLink" href={__href($v?.F?.d?.sourceUrl)} target="_blank" rel="noopener">
                    {$v?.F?.sourceLabel}
                  </Link>
                </p>
              </>
            ) : null}{' '}
          </article>
        </>
      ) : null}{' '}
    </>
  );
}
