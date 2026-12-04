// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import TextArea from '@/shared/ui/text-area/text-area.tsx';
import Checkbox from '@/shared/ui/checkbox/checkbox.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionMOpenProps } from './mopen.logic';
import './mopen.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionMOpen({ $v }: SectionMOpenProps) {
  return (
    <>
      <div className="adminModal">
        {' '}
        <Button type="button" className="adminModalBg" aria-label="Закрыть окно" onClick={$v?.M?.cancel}></Button>{' '}
        <div
          className="adminModalBox aModalBoxLayout"
          role="dialog"
          aria-modal="true"
          aria-labelledby="m-title"
        >
          <h2 className="aModalBoxMTitle" id="m-title">{$v?.M?.title}</h2>{' '}
          {$v?.M?.hasErr ? (
            <>
              <p className="adminAlert aAlertLayout" role="alert">
                {$v?.M?.err}
              </p>
            </>
          ) : null}{' '}
          <div className="aModalBoxGroup">
            {' '}
            {$v?.M?.isNote ? (
              <>
                <div className="adminF">
                  <label className="aFLabel">
                    Пользователь
                    <span className="adminReq">*</span>
                  </label>
                  <div className={`adminDd ${__s($v?.M?.userDD?.wCls)}`}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.M?.userDD?.exp}
                      aria-label="Пользователь"
                      aria-invalid={$v?.M?.userDD?.inv}
                      disabled={$v?.M?.userDD?.disabled}
                      onClick={$v?.M?.userDD?.toggle}
                    >
                      <span className="aSelectLabel">{$v?.M?.userDD?.label}</span>
                    </Button>
                    {$v?.M?.userDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Пользователь">
                          {$v?.M?.userDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.M?.userDD?.q}
                                onChange={$v?.M?.userDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.M?.userDD?.opts || []).map((o, $index) => (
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
                          {$v?.M?.userDD?.none ? (
                            <>
                              <p className="adminHint aHintLayout">
                                Ничего не найдено
                              </p>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="adminF">
                  <label className="aFLabel3">
                    Статуэтка
                    <span className="adminReq">*</span>
                  </label>
                  <div className={`adminDd ${__s($v?.M?.figDD?.wCls)}`}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.M?.figDD?.exp}
                      aria-label="Статуэтка"
                      aria-invalid={$v?.M?.figDD?.inv}
                      disabled={$v?.M?.figDD?.disabled}
                      onClick={$v?.M?.figDD?.toggle}
                    >
                      <span className="aSelectLabel2">{$v?.M?.figDD?.label}</span>
                    </Button>
                    {$v?.M?.figDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Статуэтка">
                          {$v?.M?.figDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.M?.figDD?.q}
                                onChange={$v?.M?.figDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.M?.figDD?.opts || []).map((o, $index) => (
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
                                <span className="aDdListLabel2">{o?.l}</span>
                              </Button>
                            </Fragment>
                          ))}
                          {$v?.M?.figDD?.none ? (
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
                </div>{' '}
                <label className="adminRow aRowLayout">
                  <Checkbox className="aRowCheckbox"
                    type="checkbox"
                    checked={$v?.M?.d?.enable}
                    onChange={$v?.M?.set?.enableBox}
                  />
                  <span className="aRowLabel">
                    <b className="aRowEmphasis">Enable</b> <span className="adminHint">— назначение уточняется</span>
                  </span>
                </label>{' '}
                <div className="adminF">
                  <label className="aFLabel5" htmlFor="m-c1">Комментарий 1</label>
                  <TextArea
                    id="m-c1"
                    className="adminTextarea aTextareaLayout"
                    value={$v?.M?.d?.comment1}
                    onChange={$v?.M?.set?.comment1}
                  />
                </div>
                <div className="adminF">
                  <label className="aFLabel6" htmlFor="m-c2">Комментарий 2</label>
                  <TextArea
                    id="m-c2"
                    className="adminTextarea aTextareaLayout2"
                    value={$v?.M?.d?.comment2}
                    onChange={$v?.M?.set?.comment2}
                  />
                </div>
                <div className="adminF">
                  <label className="aFLabel7" htmlFor="m-c3">Комментарий 3</label>
                  <TextArea
                    id="m-c3"
                    className="adminTextarea aTextareaLayout3"
                    value={$v?.M?.d?.comment3}
                    onChange={$v?.M?.set?.comment3}
                  />
                </div>
                <div className="adminGrid2">
                  <div className="adminF">
                    <label className="aFLabel8" htmlFor="m-price">Цена</label>
                    <TextInput
                      id="m-price"
                      className="adminInput"
                      type="text"
                      inputMode="decimal"
                      placeholder="Цена неизвестна"
                      value={$v?.M?.d?.price}
                      onChange={$v?.M?.set?.price}
                      aria-invalid={$v?.M?.inv?.price}
                    />
                    <span className="adminHint">Пустое поле — цена неизвестна, а не 0.</span>
                  </div>

                </div>
              </>
            ) : null}{' '}
            {$v?.M?.isPhoto ? (
              <>
                <div className="adminF">
                  <span className="adminLab">Файл</span>{' '}
                  {$v?.M?.hasImg ? (
                    <>
                      <div className="adminPhImg aPhImgLayout">
                        <Image className="aPhImgImage" src={$v?.M?.d?.pictureCompressed} alt="Предпросмотр" />
                      </div>
                    </>
                  ) : null}{' '}
                  <label
                    className="adminGhost aGhostLayout"
                  >
                    {$v?.M?.fileLabel}
                    <TextInput className="aGhostInput"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Выбрать файл"
                      onChange={$v?.M?.pickFile}
                    />
                  </label>{' '}
                  {$v?.M?.busy ? (
                    <>
                      <span className="adminHint">Обрабатываем файл…</span>
                    </>
                  ) : null}
                </div>
                <div className="adminF">
                  <label className="aFLabel12">
                    Статуэтка
                    <span className="adminReq">*</span>
                  </label>
                  <div className={`adminDd ${__s($v?.M?.figDD?.wCls)}`}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.M?.figDD?.exp}
                      aria-label="Статуэтка"
                      aria-invalid={$v?.M?.figDD?.inv}
                      disabled={$v?.M?.figDD?.disabled}
                      onClick={$v?.M?.figDD?.toggle}
                    >
                      <span className="aSelectLabel3">{$v?.M?.figDD?.label}</span>
                    </Button>
                    {$v?.M?.figDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Статуэтка">
                          {$v?.M?.figDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.M?.figDD?.q}
                                onChange={$v?.M?.figDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.M?.figDD?.opts || []).map((o, $index) => (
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
                                <span className="aDdListLabel3">{o?.l}</span>
                              </Button>
                            </Fragment>
                          ))}
                          {$v?.M?.figDD?.none ? (
                            <>
                              <p className="adminHint aHintLayout3">
                                Ничего не найдено
                              </p>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>{' '}
                <label className="adminRow aRowLayout2">
                  <Checkbox className="aRowCheckbox2"
                    type="checkbox"
                    checked={$v?.M?.d?.isMain}
                    onChange={$v?.M?.set?.mainBox}
                  />
                  <span className="aRowLabel3">
                    <b className="aRowEmphasis2">Главное фото</b>{' '}
                    <span className="adminHint">— у статуэтки будет только одно главное фото</span>
                  </span>
                </label>{' '}
              </>
            ) : null}{' '}
            {$v?.M?.isBind ? (
              <>
                <div className="adminF">
                  <label className="aFLabel14">
                    Статуэтка
                    <span className="adminReq">*</span>
                  </label>
                  <div className={`adminDd ${__s($v?.M?.figDD?.wCls)}`}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.M?.figDD?.exp}
                      aria-label="Статуэтка"
                      aria-invalid={$v?.M?.figDD?.inv}
                      disabled={$v?.M?.figDD?.disabled}
                      onClick={$v?.M?.figDD?.toggle}
                    >
                      <span className="aSelectLabel4">{$v?.M?.figDD?.label}</span>
                    </Button>
                    {$v?.M?.figDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Статуэтка">
                          {$v?.M?.figDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.M?.figDD?.q}
                                onChange={$v?.M?.figDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.M?.figDD?.opts || []).map((o, $index) => (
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
                                <span className="aDdListLabel4">{o?.l}</span>
                              </Button>
                            </Fragment>
                          ))}
                          {$v?.M?.figDD?.none ? (
                            <>
                              <p className="adminHint aHintLayout4">
                                Ничего не найдено
                              </p>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="adminF">
                  <span className="adminLab">
                    {$v?.M?.tagLabel}
                    <span className="adminReq">*</span>
                  </span>{' '}
                  <div className="adminChips">
                    {($v?.M?.tagChips || []).map((tg, $index) => (
                      <Fragment key={$index}>
                        <Button type="button" className="adminChip adminChipSel" onClick={tg?.remove}>
                          {tg?.l}
                          {' ×'}
                        </Button>
                      </Fragment>
                    ))}
                  </div>
                  <div className={`adminDd ${__s($v?.M?.tagDD?.wCls)}`}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.M?.tagDD?.exp}
                      aria-label="Тег"
                      aria-invalid={$v?.M?.tagDD?.inv}
                      disabled={$v?.M?.tagDD?.disabled}
                      onClick={$v?.M?.tagDD?.toggle}
                    >
                      <span className="aSelectLabel5">{$v?.M?.tagDD?.label}</span>
                    </Button>
                    {$v?.M?.tagDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Тег">
                          {$v?.M?.tagDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.M?.tagDD?.q}
                                onChange={$v?.M?.tagDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.M?.tagDD?.opts || []).map((o, $index) => (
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
                                <span className="aDdListLabel5">{o?.l}</span>
                              </Button>
                            </Fragment>
                          ))}
                          {$v?.M?.tagDD?.none ? (
                            <>
                              <p className="adminHint aHintLayout5">
                                Ничего не найдено
                              </p>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>{' '}
                  {$v?.M?.hasDup ? (
                    <>
                      <span className="adminWarn">{$v?.M?.dup}</span>
                    </>
                  ) : null}
                </div>
              </>
            ) : null}{' '}
            {$v?.M?.hasSvc ? (
              <>
                <div className="adminMeta aMetaLayout">
                  <span className="aMetaLabel">
                    {'Создано: '}
                    <b className="aMetaEmphasis">{$v?.M?.svc?.created}</b>
                    {', '}
                    {$v?.M?.svc?.createdBy}
                  </span>
                  <span className="aMetaLabel2">
                    {'Изменено: '}
                    <b className="aMetaEmphasis2">{$v?.M?.svc?.modified}</b>
                    {', '}
                    {$v?.M?.svc?.modifiedBy}
                  </span>
                </div>
              </>
            ) : null}{' '}
          </div>
          <div className="adminRow aRowLayout3">
            <Button type="button" className="adminGhost" onClick={$v?.M?.cancel}>
              Отмена
            </Button>
            <Button type="button" className="adminBtn" disabled={$v?.M?.busy} onClick={$v?.M?.save}>
              {$v?.M?.saveText}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
