import type { WorkspaceVisibilityProps } from './workspace-visibility.logic';
import styles from './workspace-visibility.module.css';

export default function Visibility({ visible }: WorkspaceVisibilityProps) {
  return (
    <span className={styles.badge + ' ' + (visible ? 'isPublished' : 'isHidden')}>
      {visible ? 'Показывается' : 'Скрыто'}
    </span>
  );
}
