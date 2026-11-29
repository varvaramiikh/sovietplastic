// @ts-nocheck
import Icon from '@/shared/ui/icon/icon';
import GalleryImage from '@/shared/ui/gallery-image/gallery-image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import GalleryActions from './gallery-actions/gallery-actions';
import ThumbnailStrip from './thumbnail-strip/thumbnail-strip';
import { usePhotoGallery, type PhotoGalleryProps } from './photo-gallery.logic';
import './photo-gallery.module.css';

export default function PhotoGallery({ model: $v }: PhotoGalleryProps) {
  const { thumbnails, thumbScroll, updateThumbScroll, scrollThumbnails } = usePhotoGallery($v.viewCount, $v.viewNo);
  return (
    <>
      <div className="photoGallery">
        <div className="siteGalleryStage spGalleryStageLayout">
          {' '}
          <GalleryImage src={$v?.view?.img || $v?.item?.img} alt={$v?.viewAlt} />{' '}
          <GalleryActions model={{ itemMark: $v?.itemMark }} />
          {$v?.hasMultipleViews && (
            <>
              <p className="spGalleryStageText">
                <span className="spGalleryStageLabel">{$v?.viewNo}</span>
                {' / '}
                {$v?.viewCount}
              </p>
              <div className="spGalleryStageGroup">
                {' '}
                <Button
                  type="button"
                  className="galleryArrow"
                  aria-label="Предыдущий ракурс"
                  disabled={!$v?.hasMultipleViews}
                  onClick={$v?.prevView}
                >
                  <Icon name="arrowLeft" aria-hidden="true" className="spArrowIcon iconSize16By14" />
                </Button>{' '}
                <Button
                  type="button"
                  className="galleryArrow"
                  aria-label="Следующий ракурс"
                  disabled={!$v?.hasMultipleViews}
                  onClick={$v?.nextView}
                >
                  <Icon name="arrowRight7" aria-hidden="true" className="spArrowIcon2 iconSize16By14" />
                </Button>{' '}
              </div>
            </>
          )}
        </div>
        <ThumbnailStrip
          model={{ views: $v?.views }}
          thumbnails={thumbnails}
          thumbScroll={thumbScroll}
          updateThumbScroll={updateThumbScroll}
          scrollThumbnails={scrollThumbnails}
        />
      </div>
    </>
  );
}
