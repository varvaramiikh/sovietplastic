import { useEffect, useRef } from 'react';
import type Logic from '../../catalog.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface CatalogSortProps {
  model: PageBlockModel<
    ReturnType<Logic['renderVals']>,
    'sortOpen' | 'closeSort' | 'sortExpanded' | 'toggleSort' | 'sortLabel' | 'sortOptions'
  >;
}

export function useSortMenu(open: boolean, close: () => void) {
  const control = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const menu = control.current;
    if (!menu) return;
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !menu.contains(event.target)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        menu.querySelector<HTMLElement>('[aria-haspopup="listbox"]')?.focus();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const options = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="option"] button'));
      if (!options.length) return;
      event.preventDefault();
      const current = options.findIndex((option) => option === document.activeElement);
      const last = options.length - 1;
      let next = 0;
      if (event.key === 'End') next = last;
      if (event.key === 'ArrowDown') next = (current + 1) % options.length;
      if (event.key === 'ArrowUp') next = current <= 0 ? last : current - 1;
      options[next].focus();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocus);
    };
  }, [open, close]);

  return control;
}
