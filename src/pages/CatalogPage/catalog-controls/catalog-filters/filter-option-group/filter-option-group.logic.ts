import { useId, useLayoutEffect, useRef, useState } from 'react';
import type Logic from '../../../catalog.logic';

export type FilterOptions = ReturnType<Logic['renderVals']>['tagOpts'];

export interface FilterOptionGroupProps {
  label: string;
  className?: string;
  options: FilterOptions;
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

export function useFilterOptions(options: FilterOptions) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const toggleRowRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<TagPreview | null>(null);
  const hasPreview = !!preview;
  const [isOpen, setOpen] = useState(false);
  const selectedCount = options.filter((option) => option.pressed === 'true').length;
  const toggle = () => setOpen((open) => !open);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const button = toggleRowRef.current?.firstElementChild as HTMLElement | undefined;

    const update = () => {
      const next = measurePreview(list, button);
      setPreview((previous) =>
        previous?.count === next?.count &&
        previous?.height === next?.height &&
        previous?.fadeWidth === next?.fadeWidth &&
        previous?.buttonLeft === next?.buttonLeft &&
        previous?.buttonTop === next?.buttonTop &&
        previous?.bottomPadding === next?.bottomPadding
          ? previous
          : next,
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    if (button) observer.observe(button);
    for (const chip of list.children) observer.observe(chip);
    return () => observer.disconnect();
  }, [options, hasPreview, isOpen]);

  useLayoutEffect(() => {
    const properties = rootRef.current?.style;
    if (!properties) return;
    const dimensions = {
      '--filter-preview-height': preview?.height,
      '--filter-preview-extra-height': preview?.bottomPadding,
      '--filter-preview-fade-width': preview?.fadeWidth,
      '--filter-preview-button-left': preview?.buttonLeft,
      '--filter-preview-button-top': preview?.buttonTop,
    };
    for (const [name, value] of Object.entries(dimensions)) {
      if (value === undefined) properties.removeProperty(name);
      else properties.setProperty(name, `${value}px`);
    }
  }, [preview]);

  return { rootRef, listId, listRef, toggleRowRef, preview, isOpen, selectedCount, toggle };
}
