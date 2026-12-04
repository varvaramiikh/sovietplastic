import { useLayoutEffect, useRef, useState } from 'react';
import type Logic from '../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';

export interface PhotoGalleryProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'itemMark'> & { photos: GalleryPhoto[] };
}

export interface GalleryPhoto {
  src: string;
  alt: string;
}

function slideWidth(view: HTMLDivElement) {
  return view.firstElementChild?.getBoundingClientRect().width || view.clientWidth;
}

function photoOffset(view: HTMLDivElement, index: number) {
  return Math.min(index * slideWidth(view), view.scrollWidth - view.clientWidth);
}

export function usePhotoGallery(photoCount: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const destination = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomPhoto, setZoomPhoto] = useState<GalleryPhoto | null>(null);

  function select(next: number) {
    index.current = next;
    setActiveIndex(next);
  }

  function syncIndex() {
    const view = viewport.current;
    if (!view?.clientWidth) return;
    if (destination.current !== null) {
      if (Math.abs(view.scrollLeft - photoOffset(view, destination.current)) < 2) destination.current = null;
      return;
    }
    const maxScroll = view.scrollWidth - view.clientWidth;
    if (maxScroll <= 0) return;
    const nearest = view.scrollLeft >= maxScroll - 1 ? photoCount - 1 : Math.round(view.scrollLeft / slideWidth(view));
    select(Math.min(photoCount - 1, Math.max(0, nearest)));
  }

  function move(step: number) {
    const view = viewport.current;
    if (!view || photoCount < 2) return;
    const from = index.current;
    const next = (from + step + photoCount) % photoCount;
    const wrap = Math.abs(next - from) > 1;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left = photoOffset(view, next);
    select(next);
    destination.current = Math.abs(view.scrollLeft - left) < 2 ? null : next;
    view.scrollTo({ left, behavior: wrap || reducedMotion ? 'instant' : 'smooth' });
  }

  function resumeManualScroll() {
    destination.current = null;
  }

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    let previousWidth = view.clientWidth;
    const observer = new ResizeObserver(() => {
      const width = view.clientWidth;
      if (!width || width === previousWidth) return;
      previousWidth = width;
      const active = index.current;
      const left = photoOffset(view, active);
      destination.current = Math.abs(view.scrollLeft - left) < 2 ? null : active;
      view.scrollTo({ left, behavior: 'instant' });
    });
    observer.observe(view);
    return () => observer.disconnect();
  }, []);

  return { viewport, activeIndex, move, syncIndex, resumeManualScroll, zoomPhoto, setZoomPhoto };
}
