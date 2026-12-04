import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import GalleryActions from './gallery-actions/gallery-actions';
import PhotoViewer from './photo-viewer/photo-viewer';
import { usePhotoGallery, type PhotoGalleryProps } from './photo-gallery.logic';
import './photo-gallery.module.css';

export default function PhotoGallery({ model }: PhotoGalleryProps) {
  const { photos, itemMark } = model;
  const { viewport, activeIndex, move, syncIndex, resumeManualScroll, zoomPhoto, setZoomPhoto } =
    usePhotoGallery(photos.length);

  return (
    <div className="photoGallery">
      <div className="siteGalleryStage spGalleryStageLayout">
        <div
          className="galleryViewport"
          ref={viewport}
          role="region"
          aria-label="Фотографии статуэтки"
          tabIndex={photos.length > 1 ? 0 : undefined}
          onScroll={syncIndex}
          onPointerDown={resumeManualScroll}
          onWheel={resumeManualScroll}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
          }}
        >
          {photos.map((photo, index) => (
            <Button className="gallerySlide" key={index} aria-label={photo.alt} onClick={() => setZoomPhoto(photo)}>
              <Image
                className="galleryPhoto"
                src={photo.src}
                alt={photo.alt}
                draggable={false}
                loading={index > 1 ? 'lazy' : 'eager'}
              />
            </Button>
          ))}
        </div>
        <GalleryActions model={{ itemMark }} />
        {photos.length > 1 && (
          <>
            <p className="spGalleryStageText" aria-live="polite">
              <span className="spGalleryStageLabel">{activeIndex + 1}</span> / {photos.length}
            </p>
            <div className="spGalleryStageGroup">
              <Button className="galleryArrow isPrevious" aria-label="Предыдущий ракурс" onClick={() => move(-1)}>
                <Icon name="arrowLeft" className="galleryArrowIcon" />
              </Button>
              <Button className="galleryArrow isNext" aria-label="Следующий ракурс" onClick={() => move(1)}>
                <Icon name="arrowRight7" className="galleryArrowIcon" />
              </Button>
            </div>
          </>
        )}
      </div>
      {zoomPhoto && <PhotoViewer photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />}
    </div>
  );
}
