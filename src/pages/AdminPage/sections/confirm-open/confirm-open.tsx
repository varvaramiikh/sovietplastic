// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionConfirmOpenProps } from './confirm-open.logic';
import './confirm-open.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionConfirmOpen({ $v }: SectionConfirmOpenProps) {
  return (
    <>
      <div className="adminModal">
        {' '}
        <Button type="button" className="adminModalBg" aria-label="Закрыть окно" onClick={$v?.confirm?.no}></Button>{' '}
        <div className="adminModalBox" role="alertdialog" aria-modal="true" aria-labelledby="c-title">
          <h2 className="aModalBoxCTitle" id="c-title">{$v?.confirm?.title}</h2>
          <p className="aModalBoxText">
            {$v?.confirm?.text}
          </p>{' '}
          {$v?.confirm?.hasLinked ? (
            <>
              <div className="aModalBoxGroup">
                <p className="adminLab aLabLayout">
                  {'Связано · '}
                  {$v?.confirm?.linkedCount}
                </p>
                <ul className="aModalBoxList">
                  {($v?.confirm?.linked || []).map((l, $index) => (
                    <Fragment key={$index}>
                      <li className="aModalBoxListItem">{l?.t}</li>
                    </Fragment>
                  ))}
                </ul>{' '}
                {$v?.confirm?.more ? (
                  <>
                    <p className="adminHint aHintLayout">
                      {$v?.confirm?.moreText}
                    </p>
                  </>
                ) : null}{' '}
                {$v?.confirm?.hasRepl ? (
                  <>
                    <div className="adminF aFLayout">
                      <label className="aFLabel">{$v?.confirm?.replLabel}</label>
                      <div className={`adminDd ${__s($v?.confirm?.replDD?.wCls)}`}>
                        <Button
                          type="button"
                          className="adminSelect adminDdBtn"
                          aria-haspopup="listbox"
                          aria-expanded={$v?.confirm?.replDD?.exp}
                          aria-label="Замена"
                          aria-invalid={$v?.confirm?.replDD?.inv}
                          disabled={$v?.confirm?.replDD?.disabled}
                          onClick={$v?.confirm?.replDD?.toggle}
                        >
                          <span className="aSelectLabel">{$v?.confirm?.replDD?.label}</span>
                        </Button>
                        {$v?.confirm?.replDD?.open ? (
                          <>
                            <div className="adminDdList" role="listbox" aria-label="Замена">
                              {$v?.confirm?.replDD?.searchable ? (
                                <>
                                  <TextInput
                                    className="adminInput adminDdQ"
                                    type="search"
                                    placeholder="Поиск"
                                    aria-label="Поиск в списке"
                                    value={$v?.confirm?.replDD?.q}
                                    onChange={$v?.confirm?.replDD?.setQ}
                                  />
                                </>
                              ) : null}
                              {($v?.confirm?.replDD?.opts || []).map((o, $index) => (
                                <Fragment key={$index}>
                                  <Button
                                    type="button"
                                    role="option"
                                    aria-selected={o?.sel}
                                    className={`adminDdOpt ${__s(o?.cls)}`}
                                    onClick={o?.pick}
                                  >
                                    {o?.hasImg ? (
                                      <>
                                        <Image src={o?.img} alt="" className="adminDdImg" />
                                      </>
                                    ) : null}
                                    <span className="aDdListLabel">{o?.l}</span>
                                  </Button>
                                </Fragment>
                              ))}
                              {$v?.confirm?.replDD?.none ? (
                                <>
                                  <p className="adminHint aHintLayout2">
                                    Ничего не найдено
                                  </p>
                                </>
                              ) : null}
                            </div>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </>
                ) : null}{' '}
              </div>
            </>
          ) : null}{' '}
          <div className="adminRow aRowLayout">
            <Button type="button" className="adminGhost" onClick={$v?.confirm?.no}>
              {$v?.confirm?.noText}
            </Button>
            {$v?.confirm?.hasAlt ? (
              <>
                <Button type="button" className="adminGhost" onClick={$v?.confirm?.alt}>
                  {$v?.confirm?.altText}
                </Button>
              </>
            ) : null}
            {$v?.confirm?.hasYes ? (
              <>
                <Button
                  type="button"
                  className={`adminBtn ${__s($v?.confirm?.yesCls)}`}
                  disabled={$v?.confirm?.yesDisabled}
                  onClick={$v?.confirm?.yes}
                >
                  {$v?.confirm?.yesText}
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
