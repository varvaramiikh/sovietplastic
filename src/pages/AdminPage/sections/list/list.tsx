// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Checkbox from '@/shared/ui/checkbox/checkbox.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSListProps } from './list.logic';
import './list.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSList({ $v }: SectionSListProps) {
  return (
    <>
      <div className="adminTop">
        <div className="aTopGroup">
          <h1 className="adminH1">{$v?.L?.title}</h1>
          <p className="adminSub">{$v?.L?.count}</p>
        </div>
        <div className="adminRow">
          <Button type="button" className="adminGhost" onClick={$v?.L?.export} title={$v?.L?.exportHint}>
            Экспорт в Excel
          </Button>
          {$v?.L?.hasAdd ? (
            <>
              <Button type="button" className="adminBtn" onClick={$v?.L?.add}>
                {$v?.L?.addText}
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <p className="adminHint aHintLayout">
        {$v?.L?.exportHint}
      </p>
      <div className="adminFilters aFiltersLayout">
        {' '}
        <label className="adminSearch">
          <Icon name="catalogIcon3" aria-hidden="true" className="aSearchIcon iconSize16By16" />
          <TextInput
            className="adminInput"
            type="search"
            aria-label={$v?.L?.searchHint}
            placeholder={$v?.L?.searchHint}
            value={$v?.L?.q}
            onChange={$v?.L?.setQ}
          />
        </label>{' '}
        {($v?.L?.filters || []).map((fl, $index) => (
          <Fragment key={$index}>
            <div className={`adminDd ${__s(fl?.dd?.wCls)}`}>
              <Button
                type="button"
                className="adminSelect adminDdBtn"
                aria-haspopup="listbox"
                aria-expanded={fl?.dd?.exp}
                aria-invalid={fl?.dd?.inv}
                disabled={fl?.dd?.disabled}
                onClick={fl?.dd?.toggle}
              >
                <span className="aSelectLabel">{fl?.dd?.label}</span>
              </Button>
              {fl?.dd?.open ? (
                <>
                  <div className="adminDdList" role="listbox">
                    {fl?.dd?.searchable ? (
                      <>
                        <TextInput
                          className="adminInput adminDdQ"
                          type="search"
                          placeholder="Поиск"
                          aria-label="Поиск в списке"
                          value={fl?.dd?.q}
                          onChange={fl?.dd?.setQ}
                        />
                      </>
                    ) : null}
                    {(fl?.dd?.opts || []).map((o, $index) => (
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
                    {fl?.dd?.none ? (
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
          </Fragment>
        ))}{' '}
        {$v?.L?.hasCols ? (
          <>
            <div className={[`adminDd ${__s($v?.L?.cols?.wCls)}`, "aFiltersGroup3"].filter(Boolean).join(" ")}>
              <Button
                type="button"
                className="adminGhost"
                aria-haspopup="true"
                aria-expanded={$v?.L?.cols?.exp}
                onClick={$v?.L?.cols?.toggle}
              >
                Колонки
              </Button>
              {$v?.L?.cols?.open ? (
                <>
                  <div
                    className="adminDdList aDdListLayout"
                  >
                    {($v?.L?.cols?.items || []).map((ci, $index) => (
                      <Fragment key={$index}>
                        <label
                          className="adminRow aRowLayout"
                        >
                          <Checkbox className="aRowCheckbox"
                            type="checkbox"
                            checked={ci?.on}
                            onChange={ci?.toggle}
                          />
                          {ci?.l}
                        </label>
                      </Fragment>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </>
        ) : null}{' '}
        {$v?.L?.filtered ? (
          <>
            <Button type="button" className="adminLink" onClick={$v?.L?.reset}>
              Сбросить
            </Button>
          </>
        ) : null}{' '}
      </div>{' '}
      {$v?.L?.filtered ? (
        <>
          <div className="adminChips aChipsLayout">
            {($v?.L?.chips || []).map((ch, $index) => (
              <Fragment key={$index}>
                <Button
                  type="button"
                  className="adminChip adminChipSel"
                  aria-label={`Убрать фильтр ${__s(ch?.l)}`}
                  onClick={ch?.remove}
                >
                  {ch?.l}
                  {' ×'}
                </Button>
              </Fragment>
            ))}
          </div>
        </>
      ) : null}{' '}
      {$v?.L?.none ? (
        <>
          <div className="adminEmpty">
            <p className="t">{$v?.L?.noneTitle}</p>
            <p className="s">{$v?.L?.noneText}</p>
          </div>
        </>
      ) : null}{' '}
      {$v?.L?.noMatch ? (
        <>
          <div className="adminEmpty">
            <p className="t">Ничего не найдено</p>
            <p className="s">Измените запрос или сбросьте фильтры.</p>
            <Button type="button" className="adminGhost aGhostLayout" onClick={$v?.L?.reset}>
              Сбросить фильтры
            </Button>
          </div>
        </>
      ) : null}{' '}
      {$v?.L?.isTable ? (
        <>
          <div className="adminTbl aTblLayout">
            <div className="adminTr adminTh aTrLayout" data-grid={$v?.L?.grid}>
              {($v?.L?.heads || []).map((h, $index) => (
                <Fragment key={$index}>
                  {h?.sortable ? (
                    <>
                      <Button
                        type="button"
                        className="adminSorth"
                        onClick={h?.go}
                        aria-label={`Сортировать: ${__s(h?.l)}`}
                      >
                        {h?.l} <i className="aSorthDivider">{h?.ind}</i>
                      </Button>
                    </>
                  ) : null}
                  {h?.plain ? (
                    <>
                      <span className="aTrLabel" data-alignment={h?.align}>{h?.l}</span>
                    </>
                  ) : null}
                </Fragment>
              ))}
            </div>{' '}
            {($v?.L?.rows || []).map((r, $index) => (
              <Fragment key={$index}>
                <div className="adminTr aTrLayout2" data-grid={$v?.L?.grid}>
                  {' '}
                  {(r?.cells || []).map((c, $index) => (
                    <Fragment key={$index}>
                      {' '}
                      {c?.isThumb ? (
                        <>
                          <div className="adminThumb">
                            {c?.hasSrc ? (
                              <>
                                <Image className="aThumbImage" src={c?.src} alt="" />
                              </>
                            ) : null}
                            {c?.noSrc ? (
                              <>
                                <span className="adminHint aHintLayout3">
                                  нет фото
                                </span>
                              </>
                            ) : null}
                          </div>
                        </>
                      ) : null}{' '}
                      {c?.isLink ? (
                        <>
                          <Button type="button" className="adminTbtn" onClick={c?.go}>
                            {c?.t}
                          </Button>
                        </>
                      ) : null}{' '}
                      {c?.isText ? (
                        <>
                          <span className={c?.cls}>{c?.t}</span>
                        </>
                      ) : null}{' '}
                      {c?.isBadge ? (
                        <>
                          <span className={`adminBadge ${__s(c?.cls)}`}>
                            <i className="aTrDivider"></i>
                            {c?.t}
                          </span>
                        </>
                      ) : null}{' '}
                      {c?.isMenu ? (
                        <>
                          <div className="adminActs">
                            <Button type="button" className="adminEdit" onClick={c?.edit}>
                              <Icon name="listIcon2" aria-hidden="true" className="aEditIcon iconSize14By14" />
                              {c?.editText}
                            </Button>
                            <div className={[`adminDd ${__s(c?.dd?.wCls)}`, "aActsGroup"].filter(Boolean).join(" ")}>
                              <Button
                                type="button"
                                className="adminSelect adminDdBtn"
                                aria-haspopup="listbox"
                                aria-expanded={c?.dd?.exp}
                                aria-label="Действия"
                                aria-invalid={c?.dd?.inv}
                                disabled={c?.dd?.disabled}
                                onClick={c?.dd?.toggle}
                              >
                                <span className="aSelectLabel2">{c?.dd?.label}</span>
                              </Button>
                              {c?.dd?.open ? (
                                <>
                                  <div className="adminDdList" role="listbox" aria-label="Действия">
                                    {c?.dd?.searchable ? (
                                      <>
                                        <TextInput
                                          className="adminInput adminDdQ"
                                          type="search"
                                          placeholder="Поиск"
                                          aria-label="Поиск в списке"
                                          value={c?.dd?.q}
                                          onChange={c?.dd?.setQ}
                                        />
                                      </>
                                    ) : null}
                                    {(c?.dd?.opts || []).map((o, $index) => (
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
                                    {c?.dd?.none ? (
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
                        </>
                      ) : null}{' '}
                    </Fragment>
                  ))}{' '}
                </div>
              </Fragment>
            ))}{' '}
          </div>
        </>
      ) : null}{' '}
      {$v?.L?.isGrid ? (
        <>
          <div className="adminPhotos aPhotosLayout">
            {($v?.L?.cards || []).map((p, $index) => (
              <Fragment key={$index}>
                <div className={`adminPh ${__s(p?.mainCls)}`}>
                  {' '}
                  <Button type="button" className="adminPhImg" onClick={p?.viewer} aria-label="Просмотр фото">
                    <Image className="aPhImgImage" src={p?.src} alt="" />
                    {p?.isMain ? (
                      <>
                        <span className="adminPhTag">Главное</span>
                      </>
                    ) : null}
                  </Button>{' '}
                  <div className="adminPhBody">
                    <Button type="button" className="adminTbtn aTbtnLayout" onClick={p?.openFig}>
                      {p?.fig}
                    </Button>
                    <p className="adminHint aHintLayout5">
                      {p?.sub}
                    </p>
                    <div className="adminActs aActsLayout">
                      <Button type="button" className="adminEdit" onClick={p?.edit}>
                        <Icon name="listIcon2" aria-hidden="true" className="aEditIcon2 iconSize14By14" />
                        Изменить
                      </Button>
                      <div className={[`adminDd ${__s(p?.dd?.wCls)}`, "aActsGroup3"].filter(Boolean).join(" ")}>
                        <Button
                          type="button"
                          className="adminSelect adminDdBtn"
                          aria-haspopup="listbox"
                          aria-expanded={p?.dd?.exp}
                          aria-label="Действия фото"
                          aria-invalid={p?.dd?.inv}
                          disabled={p?.dd?.disabled}
                          onClick={p?.dd?.toggle}
                        >
                          <span className="aSelectLabel3">{p?.dd?.label}</span>
                        </Button>
                        {p?.dd?.open ? (
                          <>
                            <div className="adminDdList" role="listbox" aria-label="Действия фото">
                              {p?.dd?.searchable ? (
                                <>
                                  <TextInput
                                    className="adminInput adminDdQ"
                                    type="search"
                                    placeholder="Поиск"
                                    aria-label="Поиск в списке"
                                    value={p?.dd?.q}
                                    onChange={p?.dd?.setQ}
                                  />
                                </>
                              ) : null}
                              {(p?.dd?.opts || []).map((o, $index) => (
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
                              {p?.dd?.none ? (
                                <>
                                  <p className="adminHint aHintLayout6">
                                    Ничего не найдено
                                  </p>
                                </>
                              ) : null}
                            </div>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </>
      ) : null}{' '}
      {$v?.L?.has ? (
        <>
          <div className="adminPagebar">
            {' '}
            <span className="adminHint">{$v?.L?.range}</span>{' '}
            <nav className="adminPages" aria-label="Страницы">
              <Button
                type="button"
                className="adminPage"
                disabled={$v?.L?.noPrev}
                onClick={$v?.L?.first}
                aria-label="Первая страница"
              >
                «
              </Button>
              <Button
                type="button"
                className="adminPage"
                disabled={$v?.L?.noPrev}
                onClick={$v?.L?.prev}
                aria-label="Предыдущая"
              >
                ←
              </Button>
              {($v?.L?.pages || []).map((pg, $index) => (
                <Fragment key={$index}>
                  <Button type="button" className={`adminPage ${__s(pg?.cls)}`} onClick={pg?.go}>
                    {pg?.n}
                  </Button>
                </Fragment>
              ))}
              <Button
                type="button"
                className="adminPage"
                disabled={$v?.L?.noNext}
                onClick={$v?.L?.next}
                aria-label="Следующая"
              >
                →
              </Button>
              <Button
                type="button"
                className="adminPage"
                disabled={$v?.L?.noNext}
                onClick={$v?.L?.last}
                aria-label="Последняя страница"
              >
                »
              </Button>
            </nav>
            <div className="adminRow">
              <span className="adminHint">Строк на странице</span>
              <div className={[`adminDd ${__s($v?.L?.perDD?.wCls)}`, "aRowGroup"].filter(Boolean).join(" ")}>
                <Button
                  type="button"
                  className="adminSelect adminDdBtn"
                  aria-haspopup="listbox"
                  aria-expanded={$v?.L?.perDD?.exp}
                  aria-label="Строк на странице"
                  aria-invalid={$v?.L?.perDD?.inv}
                  disabled={$v?.L?.perDD?.disabled}
                  onClick={$v?.L?.perDD?.toggle}
                >
                  <span className="aSelectLabel4">{$v?.L?.perDD?.label}</span>
                </Button>
                {$v?.L?.perDD?.open ? (
                  <>
                    <div className="adminDdList" role="listbox" aria-label="Строк на странице">
                      {$v?.L?.perDD?.searchable ? (
                        <>
                          <TextInput
                            className="adminInput adminDdQ"
                            type="search"
                            placeholder="Поиск"
                            aria-label="Поиск в списке"
                            value={$v?.L?.perDD?.q}
                            onChange={$v?.L?.perDD?.setQ}
                          />
                        </>
                      ) : null}
                      {($v?.L?.perDD?.opts || []).map((o, $index) => (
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
                      {$v?.L?.perDD?.none ? (
                        <>
                          <p className="adminHint aHintLayout7">
                            Ничего не найдено
                          </p>
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
