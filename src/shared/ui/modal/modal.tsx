import { useEffect, useRef } from 'react';
import Button from '../button/button.tsx';
import CloseButton from '../close-button/close-button.tsx';
import type { ModalProps } from './modal.logic';
import styles from './modal.module.css';
export default function Modal({ titleId, onClose, children, compact }: ModalProps) {
  const root = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDivElement>(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const box = dialog.current!, previous = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(box.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])')).filter(el => el.tabIndex >= 0 && el.getClientRects().length);
    const inert: Array<[HTMLElement, boolean]> = [];
    for (let node: HTMLElement | null = root.current; node?.parentElement && node !== document.body; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) if (sibling !== node && sibling instanceof HTMLElement && !['STYLE','SCRIPT','LINK'].includes(sibling.tagName)) { inert.push([sibling,sibling.inert]); sibling.inert = true; }
    }
    const wasLocked = document.body.classList.contains(styles.scrollLocked);
    document.body.classList.add(styles.scrollLocked);
    const first = box.querySelector<HTMLElement>('input:not(:disabled),textarea:not(:disabled)') || focusable()[0] || box;
    first.focus({preventScroll:true});
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close.current?.(event as any); }
      if (event.key === 'Tab') {
        const items = focusable(), start = items[0] || box, end = items[items.length-1] || box;
        if (!items.length || (event.shiftKey && (document.activeElement === start || !box.contains(document.activeElement))) || (!event.shiftKey && (document.activeElement === end || !box.contains(document.activeElement)))) { event.preventDefault(); (event.shiftKey ? end : start).focus(); }
      }
    };
    const focus = (event: FocusEvent) => { if (!box.contains(event.target as Node)) (focusable()[0] || box).focus({preventScroll:true}); };
    document.addEventListener('keydown', key, true); document.addEventListener('focusin', focus, true);
    return () => {
      document.removeEventListener('keydown', key, true); document.removeEventListener('focusin', focus, true);
      for (const [element, value] of inert) element.inert = value;
      if (!wasLocked) document.body.classList.remove(styles.scrollLocked);
      if (previous?.isConnected) previous.focus({preventScroll:true});
    };
  }, []);
  return <div className={'siteModal ' + styles.root} ref={root}><Button className="siteModalBg" aria-label="Закрыть окно" onClick={onClose} /><div ref={dialog} tabIndex={-1} className={compact ? "siteModalBox isCompactModal" : "siteModalBox"} role="dialog" aria-modal="true" aria-labelledby={titleId}><CloseButton onClick={onClose} />{children}</div></div>;
}
