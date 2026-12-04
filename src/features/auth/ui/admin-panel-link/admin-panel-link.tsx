import type { AdminPanelLinkProps } from './admin-panel-link.logic';
import { ROUTES } from '@/app/routes';
import Link from '@/shared/ui/link/link';
import styles from './admin-panel-link.module.css';

export default function AdminPanelLink({ className = '', onClick }: AdminPanelLinkProps) {
  return (
    <Link href={ROUTES.Admin} className={`${styles.link} ${className}`} onClick={onClick}>
      Админка
    </Link>
  );
}
