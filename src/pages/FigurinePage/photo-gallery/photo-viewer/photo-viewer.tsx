import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Button from '@/shared/ui/button/button.tsx';
import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Modal from '@/shared/ui/modal/modal.tsx';
import type { GalleryPhoto } from '../photo-gallery.logic';
import styles from './photo-viewer.module.css';

interface PhotoViewerProps {
  photo: GalleryPhoto;
  onClose: () => void;
}

export default function PhotoViewer({ photo, onClose }: PhotoViewerProps) {
  const titleId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const didDrag = useRef(false);
  const [isZoomed, setZoomed] = useState(false);
  const [photoRatio, setPhotoRatio] = useState(1);

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    view.scrollTo({
      left: isZoomed ? (view.scrollWidth - view.clientWidth) / 2 : 0,
      top: isZoomed ? (view.scrollHeight - view.clientHeight) / 2 : 0,
    });
  }, [isZoomed, photoRatio]);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    didDrag.current = false;
    const view = viewport.current;
    if (!isZoomed || !view || event.pointerType !== 'mouse' || event.button !== 0) return;
    dragStart.current = { x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePhoto(event: PointerEvent<HTMLButtonElement>) {
    const start = dragStart.current;
    const view = viewport.current;
    if (!start || !view) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (!didDrag.current && Math.hypot(deltaX, deltaY) < 4) return;
    didDrag.current = true;
    view.scrollTo({ left: start.left - deltaX, top: start.top - deltaY });
  }

  return (
    <Modal titleId={titleId} onClose={onClose}>
      <div className={styles.content} style={{ '--photo-ratio': photoRatio } as CSSProperties}>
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
            onLostPointerCapture={() => { dragStart.current = null; }}
            onClick={(event) => {
              if (event.detail === 0 || !didDrag.current) setZoomed((current) => !current);
              didDrag.current = false;
            }}
          >
            <Image
              className={styles.photo}
              src={photo.src}
              alt={photo.alt}
              draggable={false}
              onLoad={({ currentTarget: image }) => {
                if (image.naturalWidth && image.naturalHeight) setPhotoRatio(image.naturalWidth / image.naturalHeight);
              }}
            />
          </Button>
        </div>
        <Icon name="catalogIcon3" className={styles.touchHint} />
      </div>
    </Modal>
  );
}
