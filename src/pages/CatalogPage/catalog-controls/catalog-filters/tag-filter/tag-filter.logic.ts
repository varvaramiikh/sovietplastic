import { useId, useLayoutEffect, useRef, useState } from 'react';
import type Logic from '../../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface TagFilterProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'tagOpts'>;
}

interface TagPreview {
  count: number;
  height: number;
  fadeWidth: number;
  buttonLeft: number;
  buttonTop: number;
  bottomPadding: number;
}

function measurePreview(list: HTMLDivElement, button?: HTMLElement): TagPreview | null {
  const buttonGap = 8;
  const maxButtonLeft = Math.max(0, list.clientWidth - (button?.offsetWidth ?? 0));
  let rows = 0;
  let rowTop = -1;
  let height = 0;
  let edge: { index: number; chip: HTMLElement } | undefined;

  for (const [index, chip] of Array.from(list.children as HTMLCollectionOf<HTMLElement>).entries()) {
    if (chip.offsetTop !== rowTop) {
      rowTop = chip.offsetTop;
      rows += 1;
    }
    if (rows > 2 && edge) {
      const buttonHeight = button?.offsetHeight ?? 0;
      const buttonLeft = Math.min(maxButtonLeft, edge.chip.offsetLeft + edge.chip.offsetWidth + buttonGap);
      const buttonTop = edge.chip.offsetTop + Math.max(-4, Math.round((edge.chip.offsetHeight - buttonHeight) / 2));
      return {
        count: edge.index + 1,
        height,
        fadeWidth: Math.max(1, buttonLeft - edge.chip.offsetLeft - buttonGap),
        buttonLeft,
        buttonTop,
        bottomPadding: Math.max(0, buttonTop + buttonHeight - height),
      };
    }

    if (rows === 2 && (!edge || chip.offsetLeft + 24 + buttonGap <= maxButtonLeft)) edge = { index, chip };
    height = Math.max(height, rowTop + chip.offsetHeight);
  }

  return null;
}

export function useTagFilter(options: TagFilterProps['model']['tagOpts']) {
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const toggleRowRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<TagPreview | null>(null);
  const hasPreview = !!preview;
  const [isOpen, setOpen] = useState(false);
  const tags = options ?? [];
  const selectedCount = tags.filter((tag) => tag.pressed === 'true').length;
  const toggle = () => setOpen((open) => !open);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const button = toggleRowRef.current?.firstElementChild as HTMLElement | undefined;

    const update = () => {
      const next = measurePreview(list, button);
      setPreview((previous) =>
        previous?.count === next?.count && previous?.height === next?.height &&
        previous?.fadeWidth === next?.fadeWidth && previous?.buttonLeft === next?.buttonLeft &&
        previous?.buttonTop === next?.buttonTop && previous?.bottomPadding === next?.bottomPadding ? previous : next,
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    if (button) observer.observe(button);
    for (const chip of list.children) observer.observe(chip);
    return () => observer.disconnect();
  }, [options, hasPreview, isOpen]);

  return { listId, listRef, toggleRowRef, preview, isOpen, tags, selectedCount, toggle };
}
