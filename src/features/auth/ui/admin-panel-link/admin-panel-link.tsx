import type { MouseEventHandler } from 'react';
import { ROUTES } from '@/app/routes';
import Link from '@/shared/ui/link/link';
import styles from './admin-panel-link.module.css';

export default function AdminPanelLink({ className = '', tone = 'light', onClick }: {
  className?: string;
  tone?: 'light' | 'dark';
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link href={ROUTES.Admin} className={`${styles.link} ${styles[tone]} ${className}`} onClick={onClick}>
      Админка
    </Link>
  );
}
