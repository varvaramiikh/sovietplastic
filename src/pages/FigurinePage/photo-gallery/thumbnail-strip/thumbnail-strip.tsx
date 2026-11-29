import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import { __s } from '@/shared/lib/dc';
import { type ThumbnailStripProps } from './thumbnail-strip.logic';
import './thumbnail-strip.module.css';

export default function ThumbnailStrip({
  model: $v,
  thumbnails,
  thumbScroll,
  updateThumbScroll,
  scrollThumbnails,
}: ThumbnailStripProps) {
  return (
    <>
      <div className="thumbnailPanel">
        {thumbScroll.up && (
          <Button
            type="button"
            className="thumbnailArrow siteThumbsArrowUp"
            aria-label="Прокрутить фотографии вверх"
            onClick={() => scrollThumbnails(-1)}
          >
            <Icon name="arrowUp" aria-hidden="true" className="spThumbsArrowIcon iconSize14By16" />
          </Button>
        )}
        <div
          ref={thumbnails}
          onScroll={updateThumbScroll}
          role="group"
          aria-label="Ракурсы"
          tabIndex={0}
          title="Прокрутите список стрелками, колёсиком или жестом"
          className="photoThumbnails"
        >
          {' '}
          {($v?.views || []).map((v, $index) => (
            <Fragment key={$index}>
              {' '}
              <Button
                type="button"
                className={`photoThumbnail ${__s(v?.cls)}`}
                aria-label={v?.label}
                aria-pressed={v?.selected}
                onClick={v?.pick}
              >
                <Image src={v?.img} alt="" className="siteGalleryThumbnail" />
              </Button>{' '}
            </Fragment>
          ))}{' '}
        </div>
        {thumbScroll.down && (
          <Button
            type="button"
            className="thumbnailArrow siteThumbsArrowDown"
            aria-label="Прокрутить фотографии вниз"
            onClick={() => scrollThumbnails(1)}
          >
            <Icon name="arrowDown" aria-hidden="true" className="spThumbsArrowIcon2 iconSize14By16" />
          </Button>
        )}
      </div>
    </>
  );
}
