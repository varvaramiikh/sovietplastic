import type { ReactNode, MouseEventHandler } from 'react';
export interface ModalProps {
  titleId: string;
  compact?: boolean;
  onClose?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}
