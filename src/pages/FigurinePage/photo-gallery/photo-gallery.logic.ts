import { useEffect, useRef, useState } from 'react';
import type Logic from '../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface PhotoGalleryProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    | 'view'
    | 'item'
    | 'viewAlt'
    | 'itemMark'
    | 'hasMultipleViews'
    | 'viewNo'
    | 'viewCount'
    | 'prevView'
    | 'nextView'
    | 'views'
  >;
}

export function usePhotoGallery(viewCount: number, viewNo: number) {
  const thumbnails = useRef<HTMLDivElement>(null);
  const [thumbScroll, setThumbScroll] = useState({ up: false, down: false });
  const updateThumbScroll = () => {
    const list = thumbnails.current;
    if (!list) return;
    const up = list.scrollTop > 1,
      down = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
    setThumbScroll((previous) => (previous.up === up && previous.down === down ? previous : { up, down }));
  };
  const scrollThumbnails = (direction: number) => {
    const list = thumbnails.current;
    if (!list) return;
    const thumbnail = list.querySelector('.photoThumbnail');
    const step = (thumbnail?.getBoundingClientRect().height || 105) + 10;
    list.scrollBy({
      top: direction * step * 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  useEffect(() => {
    const list = thumbnails.current;
    if (!list) return;
    updateThumbScroll();
    const observer = new ResizeObserver(updateThumbScroll);
    observer.observe(list);
    return () => observer.disconnect();
  }, [viewCount]);
  useEffect(() => {
    const list = thumbnails.current,
      selected = list?.querySelector('.isCurrentPhoto');
    if (!list || !selected) return;
    const area = list.getBoundingClientRect(),
      photo = selected.getBoundingClientRect();
    if (photo.bottom > area.bottom) list.scrollTop += photo.bottom - area.bottom + 2;
    else if (photo.top < area.top) list.scrollTop -= area.top - photo.top + 2;
  }, [viewNo]);
  return { thumbnails, thumbScroll, updateThumbScroll, scrollThumbnails };
}
