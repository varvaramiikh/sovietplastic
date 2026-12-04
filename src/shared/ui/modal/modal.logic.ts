import { useEffect, useRef } from 'react';
import type { ReactNode, MouseEventHandler } from 'react';
export interface ModalProps {
  titleId: string;
  compact?: boolean;
  onClose?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}

export function useModal(onClose: ModalProps['onClose'], scrollLockedClass: string, initialFocus?: string) {
  const root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDivElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const box = dialog.current!,
      previous = document.activeElement as HTMLElement | null;
    const focusable = () =>
      Array.from(
        box.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    const inert: Array<[HTMLElement, boolean]> = [];
    for (
      let node: HTMLElement | null = root.current;
      node?.parentElement && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of Array.from(node.parentElement.children))
        if (
          sibling !== node &&
          sibling instanceof HTMLElement &&
          !['STYLE', 'SCRIPT', 'LINK'].includes(sibling.tagName)
        ) {
          inert.push([sibling, sibling.inert]);
          sibling.inert = true;
        }
    }
    const wasLocked = document.body.classList.contains(scrollLockedClass);
    document.body.classList.add(scrollLockedClass);
    const first =
      (initialFocus && box.querySelector<HTMLElement>(initialFocus)) ||
      box.querySelector<HTMLElement>('input:not(:disabled),textarea:not(:disabled)') ||
      focusable()[0] || box;
    first.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close.current?.(event as any);
      }
      if (event.key === 'Tab') {
        const items = focusable(),
          start = items[0] || box,
          end = items[items.length - 1] || box;
        if (
          !items.length ||
          (event.shiftKey && (document.activeElement === start || !box.contains(document.activeElement))) ||
          (!event.shiftKey && (document.activeElement === end || !box.contains(document.activeElement)))
        ) {
          event.preventDefault();
          (event.shiftKey ? end : start).focus();
        }
      }
    };
    const focus = (event: FocusEvent) => {
      if (!box.contains(event.target as Node)) (focusable()[0] || box).focus({ preventScroll: true });
    };
    document.addEventListener('keydown', key, true);
    document.addEventListener('focusin', focus, true);
    return () => {
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('focusin', focus, true);
      for (const [element, value] of inert) element.inert = value;
      if (!wasLocked) document.body.classList.remove(scrollLockedClass);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [initialFocus, scrollLockedClass]);
  return { root, dialog };
}
