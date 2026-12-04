import Button from '@/shared/ui/button/button.tsx';
import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Modal from '@/shared/ui/modal/modal.tsx';
import { usePhotoViewer, type PhotoViewerProps } from './photo-viewer.logic';
import styles from './photo-viewer.module.css';

export default function PhotoViewer({ photo, onClose }: PhotoViewerProps) {
  const { titleId, content, viewport, isZoomed, startDrag, movePhoto, stopDrag, toggleZoom, updateRatio } = usePhotoViewer();

  return (
    <Modal titleId={titleId} onClose={onClose}>
      <div className={styles.content} ref={content}>
        <span id={titleId} hidden>Фото статуэтки</span>
        <div
          className={[styles.viewport, isZoomed ? styles.isZoomed : ''].filter(Boolean).join(' ')}
          ref={viewport}
          aria-label={isZoomed ? 'Увеличенное фото, область прокрутки' : 'Фото целиком'}
          role="region"
          tabIndex={isZoomed ? 0 : undefined}
        >
          <Button
            className={styles.zoom}
            aria-label={isZoomed ? 'Показать целиком' : 'Увеличить в 2 раза'}
            onPointerDown={startDrag}
            onPointerMove={movePhoto}
            onLostPointerCapture={stopDrag}
            onClick={toggleZoom}
          >
            <Image
              className={styles.photo}
              src={photo.src}
              alt={photo.alt}
              draggable={false}
              onLoad={updateRatio}
            />
          </Button>
        </div>
        <Icon name="catalogIcon3" className={styles.touchHint} />
      </div>
    </Modal>
  );
}
