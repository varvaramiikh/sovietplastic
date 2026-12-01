import type { MouseEventHandler } from 'react';
import { ROUTES } from '@/app/routes';
import Icon from '@/shared/ui/icon/icon';
import Link from '@/shared/ui/link/link';
import styles from './admin-panel-link.module.css';

export default function AdminPanelLink({ className = '', onClick }: {
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link href={ROUTES.Admin} className={`${styles.link} ${className}`} onClick={onClick}>
      <Icon name="accountIcon4" className={styles.icon} />
      Админ-панель
    </Link>
  );
}
