import type { MouseEventHandler, ChangeEventHandler } from 'react';
export interface PurchasePlanModalProps {
  compact?: boolean;
  plan: {
    saving?: boolean;
    error?: string;
    title?: string;
    note?: string;
    price?: string;
    cur?: string;
    skip?: MouseEventHandler<HTMLButtonElement>;
    save?: MouseEventHandler<HTMLButtonElement>;
    setNote?: ChangeEventHandler<HTMLInputElement>;
    setPrice?: ChangeEventHandler<HTMLInputElement>;
  };
}
