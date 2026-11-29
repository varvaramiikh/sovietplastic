// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import TextArea from '@/shared/ui/text-area/text-area.tsx';
import Checkbox from '@/shared/ui/checkbox/checkbox.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Link from '@/shared/ui/link/link.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionSFigureProps } from './figure.logic';
import './figure.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionSFigure({ $v }: SectionSFigureProps) {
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
        {($v?.F?.tabs || []).map((tb, $index) => (
          <Fragment key={$index}>
            <Button
              type="button"
              role="tab"
              className={`adminTab ${__s(tb?.cls)}`}
              aria-selected={tb?.sel}
              disabled={tb?.disabled}
              title={tb?.title}
              onClick={tb?.go}
            >
              {tb?.l}
              {tb?.hasN ? (
                <>
                  <b className="aTabsEmphasis">{tb?.n}</b>
                </>
              ) : null}
            </Button>
          </Fragment>
        ))}
      </div>{' '}
      {$v?.F?.isNew ? (
        <>
          <p className="adminNote aNoteLayout">
            Фотографии, связи и заметки станут доступны после первого сохранения — у новой статуэтки ещё нет ID.
          </p>
        </>
      ) : null}{' '}
      {$v?.F?.t?.main ? (
        <>
          <section className="adminCard aCardLayout">
            <div className="aCardGroup">
              <div className="adminF">
                <label className="aFLabel" htmlFor="f-name">
                  Название
                  <span className="adminReq">*</span>
                </label>
                <TextInput
                  id="f-name"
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
              <div className="adminGrid2">
                <div className="adminF">
                  <label className="aFLabel4" htmlFor="f-kind">
                    Тип статуэтки
                    <span className="adminReq">*</span>
                  </label>
                  <div className="adminRow">
                    <div className={[`adminDd ${__s($v?.F?.kindDD?.wCls)}`, "aRowGroup"].filter(Boolean).join(" ")}>
                      <Button
                        type="button"
                        id="f-kind"
                        className="adminSelect adminDdBtn"
                        aria-haspopup="listbox"
                        aria-expanded={$v?.F?.kindDD?.exp}
                        aria-label="Тип статуэтки"
                        aria-invalid={$v?.F?.kindDD?.inv}
                        disabled={$v?.F?.kindDD?.disabled}
                        onClick={$v?.F?.kindDD?.toggle}
                      >
                        <span className="aSelectLabel">{$v?.F?.kindDD?.label}</span>
                      </Button>
                      {$v?.F?.kindDD?.open ? (
                        <>
                          <div className="adminDdList" role="listbox" aria-label="Тип статуэтки">
                            {$v?.F?.kindDD?.searchable ? (
                              <>
                                <TextInput
                                  className="adminInput adminDdQ"
                                  type="search"
                                  placeholder="Поиск"
                                  aria-label="Поиск в списке"
                                  value={$v?.F?.kindDD?.q}
                                  onChange={$v?.F?.kindDD?.setQ}
                                />
                              </>
                            ) : null}
                            {($v?.F?.kindDD?.opts || []).map((o, $index) => (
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
                            {$v?.F?.kindDD?.none ? (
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
                    <Button
                      type="button"
                      className="adminIcon adminIconLg"
                      aria-label="Добавить тип"
                      title="Добавить тип"
                      onClick={$v?.F?.quickKind}
                    >
                      +
                    </Button>
                  </div>
                  {$v?.F?.e?.kind ? (
                    <>
                      <span className="adminErr">{$v?.F?.em?.kind}</span>
                    </>
                  ) : null}
                </div>
                <div className="adminF">
                  <label className="aFLabel7" htmlFor="f-author">Автор</label>
                  <div className="adminRow">
                    <div className={[`adminDd ${__s($v?.F?.authorDD?.wCls)}`, "aRowGroup3"].filter(Boolean).join(" ")}>
                      <Button
                        type="button"
                        id="f-author"
                        className="adminSelect adminDdBtn"
                        aria-haspopup="listbox"
                        aria-expanded={$v?.F?.authorDD?.exp}
                        aria-label="Автор"
                        aria-invalid={$v?.F?.authorDD?.inv}
                        disabled={$v?.F?.authorDD?.disabled}
                        onClick={$v?.F?.authorDD?.toggle}
                      >
                        <span className="aSelectLabel2">{$v?.F?.authorDD?.label}</span>
                      </Button>
                      {$v?.F?.authorDD?.open ? (
                        <>
                          <div className="adminDdList" role="listbox" aria-label="Автор">
                            {$v?.F?.authorDD?.searchable ? (
                              <>
                                <TextInput
                                  className="adminInput adminDdQ"
                                  type="search"
                                  placeholder="Поиск"
                                  aria-label="Поиск в списке"
                                  value={$v?.F?.authorDD?.q}
                                  onChange={$v?.F?.authorDD?.setQ}
                                />
                              </>
                            ) : null}
                            {($v?.F?.authorDD?.opts || []).map((o, $index) => (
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
                            {$v?.F?.authorDD?.none ? (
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
                    <Button
                      type="button"
                      className="adminIcon adminIconLg"
                      aria-label="Добавить автора"
                      title="Добавить автора"
                      onClick={$v?.F?.quickAuthor}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>{' '}
              {$v?.F?.q?.on ? (
                <>
                  <div className="adminQuick">
                    <span className="adminLab aLabLayout">
                      {$v?.F?.q?.label}
                    </span>
                    <TextInput
                      className="adminInput"
                      type="text"
                      aria-label={$v?.F?.q?.label}
                      value={$v?.F?.q?.name}
                      onChange={$v?.F?.q?.setName}
                    />
                    <Button type="button" className="adminBtn" onClick={$v?.F?.q?.add}>
                      Добавить
                    </Button>
                    <Button type="button" className="adminLink" onClick={$v?.F?.q?.cancel}>
                      Отмена
                    </Button>
                  </div>
                  {$v?.F?.q?.hasErr ? (
                    <>
                      <span className="adminErr">{$v?.F?.q?.err}</span>
                    </>
                  ) : null}
                </>
              ) : null}{' '}
              <div className="adminF">
                <label className="aFLabel8" htmlFor="f-factory">Производитель</label>
                <TextInput
                  id="f-factory"
                  className="adminInput"
                  type="text"
                  placeholder="Не указан"
                  value={$v?.F?.d?.factoryName}
                  onChange={$v?.F?.set?.factoryName}
                />
                <span className="adminHint">Обычная строка: отдельного справочника производителей в базе нет.</span>
              </div>
              <div className="adminGrid2">
                <div className="adminF">
                  <label className="aFLabel10" htmlFor="f-h">Высота, см</label>
                  <TextInput
                    id="f-h"
                    className="adminInput"
                    type="text"
                    inputMode="decimal"
                    placeholder="Не указана"
                    value={$v?.F?.d?.height}
                    onChange={$v?.F?.set?.height}
                    aria-invalid={$v?.F?.inv?.height}
                  />
                  {$v?.F?.e?.height ? (
                    <>
                      <span className="adminErr">{$v?.F?.em?.height}</span>
                    </>
                  ) : null}
                </div>
                <div className="adminF">
                  <label className="aFLabel12" htmlFor="f-l">Длина, см</label>
                  <TextInput
                    id="f-l"
                    className="adminInput"
                    type="text"
                    inputMode="decimal"
                    placeholder="Не указана"
                    value={$v?.F?.d?.length}
                    onChange={$v?.F?.set?.length}
                    aria-invalid={$v?.F?.inv?.length}
                  />
                  {$v?.F?.e?.length ? (
                    <>
                      <span className="adminErr">{$v?.F?.em?.length}</span>
                    </>
                  ) : null}
                </div>
              </div>
              <p className="adminHint aHintLayout3">
                Пустое поле — размер не указан. Старые нулевые значения при переносе тоже считаются «не указан», а не
                размером 0.
              </p>
              <div className="adminF">
                <span className="adminLab">Теги</span>{' '}
                <div className="adminChips">
                  {($v?.F?.tagChips || []).map((tg, $index) => (
                    <Fragment key={$index}>
                      <Button
                        type="button"
                        className="adminChip adminChipSel"
                        aria-label={`Убрать тег ${__s(tg?.l)}`}
                        onClick={tg?.remove}
                      >
                        {tg?.l}
                        {' ×'}
                      </Button>
                    </Fragment>
                  ))}
                  {$v?.F?.noTags ? (
                    <>
                      <span className="adminHint">Теги не выбраны</span>
                    </>
                  ) : null}
                </div>
                <div className="adminRow aRowLayout2">
                  <div className={[`adminDd ${__s($v?.F?.tagDD?.wCls)}`, "aRowGroup5"].filter(Boolean).join(" ")}>
                    <Button
                      type="button"
                      className="adminSelect adminDdBtn"
                      aria-haspopup="listbox"
                      aria-expanded={$v?.F?.tagDD?.exp}
                      aria-label="Добавить тег"
                      aria-invalid={$v?.F?.tagDD?.inv}
                      disabled={$v?.F?.tagDD?.disabled}
                      onClick={$v?.F?.tagDD?.toggle}
                    >
                      <span className="aSelectLabel3">{$v?.F?.tagDD?.label}</span>
                    </Button>
                    {$v?.F?.tagDD?.open ? (
                      <>
                        <div className="adminDdList" role="listbox" aria-label="Добавить тег">
                          {$v?.F?.tagDD?.searchable ? (
                            <>
                              <TextInput
                                className="adminInput adminDdQ"
                                type="search"
                                placeholder="Поиск"
                                aria-label="Поиск в списке"
                                value={$v?.F?.tagDD?.q}
                                onChange={$v?.F?.tagDD?.setQ}
                              />
                            </>
                          ) : null}
                          {($v?.F?.tagDD?.opts || []).map((o, $index) => (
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
                          {$v?.F?.tagDD?.none ? (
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
                  <Button type="button" className="adminLink" onClick={$v?.F?.quickTag}>
                    + Новый тег
                  </Button>
                </div>
              </div>{' '}
              <label className="adminSwitch">
                <Checkbox className="aSwitchCheckbox" type="checkbox" checked={$v?.F?.d?.visible} onChange={$v?.F?.set?.visibleBox} />
                <span className="adminSwitchUi" aria-hidden="true"></span>
                <span className="aSwitchLabel2">
                  <b className="aSwitchEmphasis">Показывать на сайте</b>
                  <br className="aSwitchLineBreak" />
                  <span className="adminHint">{$v?.F?.visHint}</span>
                </span>
              </label>{' '}
              <div className="adminF">
                <label className="aFLabel15" htmlFor="f-comment">Комментарий</label>
                <TextArea
                  id="f-comment"
                  className="adminTextarea"
                  value={$v?.F?.d?.comment}
                  onChange={$v?.F?.set?.comment}
                />
              </div>
            </div>
          </section>
        </>
      ) : null}{' '}
      {$v?.F?.t?.photos ? (
        <>
          <section className="adminCard">
            <div className="adminTop aTopLayout">
              <div className="aTopGroup">
                <h2 className="aTopHeading">Фотографии</h2>
                <p className="adminHint">
                  Главное фото показывается на сайте. Сжатая копия создаётся автоматически. JPG, PNG или WEBP до 10 МБ.
                </p>
              </div>
            </div>{' '}
            <label className="adminDrop aDropLayout">
              <TextInput className="aDropInput"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                aria-label="Добавить фотографии"
                onChange={$v?.F?.addPhotos}
              />
              <span className="aDropLabel">Добавить фотографии</span>
              <span className="adminHint">Выберите несколько файлов или перетащите их сюда</span>
            </label>{' '}
            {$v?.F?.uploading ? (
              <>
                <p className="adminHint aHintLayout5">
                  {'Обрабатываем файлы: '}
                  {$v?.F?.uploadLeft}…
                </p>
              </>
            ) : null}{' '}
            {($v?.F?.photoErrors || []).map((pe, $index) => (
              <Fragment key={$index}>
                <p className="adminErr aErrLayout">
                  {pe?.t}
                </p>
              </Fragment>
            ))}{' '}
            {$v?.F?.noPhotos ? (
              <>
                <div className="adminEmpty">
                  <p className="t">Фотографий нет</p>
                  <p className="s">На сайте вместо фото будет заглушка.</p>
                </div>
              </>
            ) : null}{' '}
            <div className="adminPhotos aPhotosLayout">
              {($v?.F?.photos || []).map((p, $index) => (
                <Fragment key={$index}>
                  <div className={`adminPh ${__s(p?.mainCls)}`}>
                    {' '}
                    <Button type="button" className="adminPhImg" onClick={p?.viewer} aria-label="Просмотр фото">
                      <Image className="aPhImgImage" src={p?.thumb} alt="" />
                      {p?.isMain ? (
                        <>
                          <span className="adminPhTag">Главное</span>
                        </>
                      ) : null}
                    </Button>{' '}
                    <div className="adminPhBody">
                      <p className="adminHint aHintLayout6">
                        {p?.sub}
                      </p>
                      <div className="adminPhCtl">
                        <div className="adminRow aRowLayout3">
                          <Button
                            type="button"
                            className="adminIcon"
                            aria-label="Раньше"
                            disabled={p?.cantUp}
                            onClick={p?.up}
                          >
                            ←
                          </Button>
                          <Button
                            type="button"
                            className="adminIcon"
                            aria-label="Позже"
                            disabled={p?.cantDown}
                            onClick={p?.down}
                          >
                            →
                          </Button>
                        </div>
                        <div className={[`adminDd ${__s(p?.dd?.wCls)}`, "aPhCtlGroup"].filter(Boolean).join(" ")}>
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
                            <span className="aSelectLabel4">{p?.dd?.label}</span>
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
                                      <span className="aDdListLabel4">{o?.l}</span>
                                    </Button>
                                  </Fragment>
                                ))}
                                {p?.dd?.none ? (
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
                  </div>
                </Fragment>
              ))}
            </div>{' '}
            {$v?.F?.hasReplace ? (
              <>
                <div className="adminQuick aQuickLayout">
                  <span className="aQuickLabel">Выберите новый файл для замены фото:</span>
                  <label className="adminGhost aGhostLayout">
                    Выбрать файл
                    <TextInput className="aGhostInput"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Файл для замены"
                      onChange={$v?.F?.replaceFile}
                    />
                  </label>
                  <Button type="button" className="adminLink" onClick={$v?.F?.cancelReplace}>
                    Отмена
                  </Button>
                </div>
              </>
            ) : null}{' '}
          </section>
        </>
      ) : null}{' '}
      {$v?.F?.t?.links ? (
        <>
          <section className="adminCard aCardLayout2">
            <div className="aCardGroup10">
              <div className="adminF">
                <label className="aFLabel16" htmlFor="f-st">Источник</label>
                <TextInput
                  id="f-st"
                  className="adminInput"
                  type="text"
                  value={$v?.F?.d?.sourceText}
                  onChange={$v?.F?.set?.sourceText}
                  placeholder="Название или описание источника"
                />
              </div>
              <div className="adminF">
                <label className="aFLabel17" htmlFor="f-su">Ссылка на источник</label>
                <div className="adminRow">
                  <TextInput
                    id="f-su"
                    className="adminInput"
                    type="url"
                    placeholder="https://"
                    value={$v?.F?.d?.sourceUrl}
                    onChange={$v?.F?.set?.sourceUrl}
                    aria-invalid={$v?.F?.inv?.sourceUrl}
                  />
                  {$v?.F?.urlOk ? (
                    <>
                      <Link href={__href($v?.F?.d?.sourceUrl)} target="_blank" rel="noopener" className="adminGhost">
                        Открыть ссылку ↗
                      </Link>
                    </>
                  ) : null}
                </div>
                {$v?.F?.e?.sourceUrl ? (
                  <>
                    <span className="adminErr">{$v?.F?.em?.sourceUrl}</span>
                  </>
                ) : null}
              </div>
              <div className="adminF">
                <label className="aFLabel19" htmlFor="f-orig">Оригинал (OriginalID)</label>
                <div className={`adminDd ${__s($v?.F?.origDD?.wCls)}`}>
                  <Button
                    type="button"
                    id="f-orig"
                    className="adminSelect adminDdBtn"
                    aria-haspopup="listbox"
                    aria-expanded={$v?.F?.origDD?.exp}
                    aria-label="Оригинал"
                    aria-invalid={$v?.F?.origDD?.inv}
                    disabled={$v?.F?.origDD?.disabled}
                    onClick={$v?.F?.origDD?.toggle}
                  >
                    <span className="aSelectLabel5">{$v?.F?.origDD?.label}</span>
                  </Button>
                  {$v?.F?.origDD?.open ? (
                    <>
                      <div className="adminDdList" role="listbox" aria-label="Оригинал">
                        {$v?.F?.origDD?.searchable ? (
                          <>
                            <TextInput
                              className="adminInput adminDdQ"
                              type="search"
                              placeholder="Поиск"
                              aria-label="Поиск в списке"
                              value={$v?.F?.origDD?.q}
                              onChange={$v?.F?.origDD?.setQ}
                            />
                          </>
                        ) : null}
                        {($v?.F?.origDD?.opts || []).map((o, $index) => (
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
                        {$v?.F?.origDD?.none ? (
                          <>
                            <p className="adminHint aHintLayout8">
                              Ничего не найдено
                            </p>
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                </div>
                <span className="adminHint">
                  Статуэтка, вариантом которой является эта запись. Правила вариантов уточняются.
                </span>
              </div>
              <div className="aCardGroup14">
                <p className="adminLab aLabLayout2">
                  {'Варианты этой статуэтки · '}
                  {$v?.F?.variantCount}
                </p>{' '}
                {$v?.F?.noVariants ? (
                  <>
                    <p className="adminHint aHintLayout9">
                      Нет записей, у которых эта статуэтка указана как оригинал.
                    </p>
                  </>
                ) : null}{' '}
                <div className="aCardGroup15">
                  {($v?.F?.variants || []).map((v, $index) => (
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
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}{' '}
      {$v?.F?.t?.notes ? (
        <>
          <section className="adminCard">
            <div className="adminTop aTopLayout2">
              <div className="aTopGroup2">
                <h2 className="aTopHeading2">Заметки пользователей</h2>
                <p className="adminHint">Личные записи пользователей. На сайте в карточке статуэтки не публикуются.</p>
              </div>
              <Button type="button" className="adminBtn" onClick={$v?.F?.addNote}>
                + Добавить заметку
              </Button>
            </div>{' '}
            {$v?.F?.noNotes ? (
              <>
                <div className="adminEmpty">
                  <p className="t">Заметок нет</p>
                </div>
              </>
            ) : null}{' '}
            <div className="aCardGroup17">
              {($v?.F?.notes || []).map((nt, $index) => (
                <Fragment key={$index}>
                  <div className="adminTr aTrLayout2">
                    <span className="aTrLabel">{nt?.user}</span>
                    <span className="adminHint aHintLayout10">
                      {nt?.text}
                    </span>
                    <span className="aTrLabel2">{nt?.price}</span>
                    <span className="adminHint">{nt?.cur}</span>
                    <div className="aTrGroup2">
                      <div className={[`adminDd ${__s(nt?.dd?.wCls)}`, "aTrGroup3"].filter(Boolean).join(" ")}>
                        <Button
                          type="button"
                          className="adminSelect adminDdBtn"
                          aria-haspopup="listbox"
                          aria-expanded={nt?.dd?.exp}
                          aria-label="Действия заметки"
                          aria-invalid={nt?.dd?.inv}
                          disabled={nt?.dd?.disabled}
                          onClick={nt?.dd?.toggle}
                        >
                          <span className="aSelectLabel6">{nt?.dd?.label}</span>
                        </Button>
                        {nt?.dd?.open ? (
                          <>
                            <div className="adminDdList" role="listbox" aria-label="Действия заметки">
                              {nt?.dd?.searchable ? (
                                <>
                                  <TextInput
                                    className="adminInput adminDdQ"
                                    type="search"
                                    placeholder="Поиск"
                                    aria-label="Поиск в списке"
                                    value={nt?.dd?.q}
                                    onChange={nt?.dd?.setQ}
                                  />
                                </>
                              ) : null}
                              {(nt?.dd?.opts || []).map((o, $index) => (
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
                                    <span className="aDdListLabel6">{o?.l}</span>
                                  </Button>
                                </Fragment>
                              ))}
                              {nt?.dd?.none ? (
                                <>
                                  <p className="adminHint aHintLayout11">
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
                </Fragment>
              ))}
            </div>
          </section>
        </>
      ) : null}{' '}
      {$v?.F?.t?.svc ? (
        <>
          <section className="adminCard aCardLayout3">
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
            </div>{' '}
            <label
              className="adminRow aRowLayout4"
            >
              <Checkbox className="aRowCheckbox"
                type="checkbox"
                checked={$v?.F?.d?.final}
                onChange={$v?.F?.set?.finalBox}
              />
              <span className="aRowLabel2">
                <b className="aRowEmphasis">final</b>{' '}
                <span className="adminHint">— старое свойство записи. Назначение уточняется.</span>
              </span>
            </label>{' '}
            {$v?.F?.canDelete ? (
              <>
                <Button type="button" className="adminGhost adminDanger aGhostLayout2" onClick={$v?.F?.del}>
                  Удалить статуэтку
                </Button>
              </>
            ) : null}{' '}
          </section>
        </>
      ) : null}{' '}
    </>
  );
}
