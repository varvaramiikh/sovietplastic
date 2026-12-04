// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import Checkbox from '@/shared/ui/checkbox/checkbox.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Link from '@/shared/ui/link/link.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSUserProps } from './user.logic';
import './user.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSUser({ $v }: SectionSUserProps) {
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
          <div className="adminGrid2">
            <div className="adminF">
              <label className="aFLabel" htmlFor="u-login">
                Логин
                <span className="adminReq">*</span>
              </label>
              <TextInput
                id="u-login"
                className="adminInput"
                type="text"
                autoComplete="off"
                value={$v?.F?.d?.login}
                onChange={$v?.F?.set?.login}
                aria-invalid={$v?.F?.inv?.login}
              />
              {$v?.F?.e?.login ? (
                <>
                  <span className="adminErr">{$v?.F?.em?.login}</span>
                </>
              ) : null}
            </div>
            <div className="adminF">
              <label className="aFLabel4" htmlFor="u-name">Имя</label>
              <TextInput
                id="u-name"
                className="adminInput"
                type="text"
                value={$v?.F?.d?.name}
                onChange={$v?.F?.set?.name}
              />
            </div>
          </div>
          <div className="adminGrid2">
            <div className="adminF">
              <label className="aFLabel5" htmlFor="u-email">
                Электронная почта
                <span className="adminReq">*</span>
              </label>
              <TextInput
                id="u-email"
                className="adminInput"
                type="email"
                autoComplete="off"
                value={$v?.F?.d?.email}
                onChange={$v?.F?.set?.email}
                aria-invalid={$v?.F?.inv?.email}
              />
              {$v?.F?.e?.email ? (
                <>
                  <span className="adminErr">{$v?.F?.em?.email}</span>
                </>
              ) : null}
            </div>

          </div>
          <div className="aCardGroup4">
            <p className="adminLab aLabLayout">
              {$v?.F?.passTitle}
            </p>
            <p className="adminHint aHintLayout">
              {$v?.F?.passHint}
            </p>
            <div className="adminGrid2 aGrid2Layout">
              <div className="adminF">
                <label className="aFLabel8" htmlFor="u-p1">Новый пароль</label>
                <TextInput
                  id="u-p1"
                  className="adminInput"
                  type="password"
                  autoComplete="new-password"
                  value={$v?.F?.d?.p1}
                  onChange={$v?.F?.set?.p1}
                  aria-invalid={$v?.F?.inv?.p1}
                />
                {$v?.F?.e?.p1 ? (
                  <>
                    <span className="adminErr">{$v?.F?.em?.p1}</span>
                  </>
                ) : null}
              </div>
              <div className="adminF">
                <label className="aFLabel10" htmlFor="u-p2">Повторите пароль</label>
                <TextInput
                  id="u-p2"
                  className="adminInput"
                  type="password"
                  autoComplete="new-password"
                  value={$v?.F?.d?.p2}
                  onChange={$v?.F?.set?.p2}
                  aria-invalid={$v?.F?.inv?.p2}
                />
                {$v?.F?.e?.p2 ? (
                  <>
                    <span className="adminErr">{$v?.F?.em?.p2}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>{' '}
          <label className="adminSwitch">
            <Checkbox className="aSwitchCheckbox"
              type="checkbox"
              checked={$v?.F?.d?.isAdmin}
              disabled={$v?.F?.isMe}
              onChange={$v?.F?.set?.adminBox}
            />
            <span className="adminSwitchUi" aria-hidden="true"></span>
            <span className="aSwitchLabel2">
              <b className="aSwitchEmphasis">Доступ к админ-панели (isAdmin)</b>
              <br className="aSwitchLineBreak" />
              <span className="adminHint">{$v?.F?.adminHint}</span>
            </span>
          </label>{' '}
          {$v?.F?.showNotes ? (
            <>
              <div className="aCardGroup5">
                <p className="adminLab aLabLayout2">
                  {'Заметки пользователя · '}
                  {$v?.F?.noteCount}
                </p>
                {$v?.F?.hasNotes ? (
                  <>
                    <Button type="button" className="adminLink aLinkLayout" onClick={$v?.F?.openNotes}>
                      Открыть в «Заметках пользователей»
                    </Button>
                  </>
                ) : null}
              </div>
            </>
          ) : null}{' '}
          <div className="aCardGroup6">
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
                Удалить пользователя
              </Button>
            </>
          ) : null}{' '}
        </div>
      </section>
    </>
  );
}
