import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import type { GalleryPhoto } from '../photo-gallery.logic';

export interface PhotoViewerProps {
  photo: GalleryPhoto;
  onClose: () => void;
}

export function usePhotoViewer() {
  const titleId = useId();
  const content = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const didDrag = useRef(false);
  const [isZoomed, setZoomed] = useState(false);
  const [photoRatio, setPhotoRatio] = useState(1);

  useLayoutEffect(() => {
    content.current?.style.setProperty('--photo-ratio', String(photoRatio));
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

  function stopDrag() {
    dragStart.current = null;
  }

  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0 || !didDrag.current) setZoomed((current) => !current);
    didDrag.current = false;
  }

  function updateRatio({ currentTarget: image }: SyntheticEvent<HTMLImageElement>) {
    if (image.naturalWidth && image.naturalHeight) setPhotoRatio(image.naturalWidth / image.naturalHeight);
  }

  return { titleId, content, viewport, isZoomed, startDrag, movePhoto, stopDrag, toggleZoom, updateRatio };
}
