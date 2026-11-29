import Icon from '@/shared/ui/icon/icon';
import CollectionActionButton from '../collection-action-button/collection-action-button.tsx';
import type { CheckButtonProps } from './check-button.logic';
import styles from './check-button.module.css';
export default function CheckButton({ className = '', pressed = false, onClick }: CheckButtonProps) {
  return (
    <CollectionActionButton
      type="button"
      className={[styles.button, 'collectionAction', pressed && styles.isCollected, className].filter(Boolean).join(' ')}
      data-tip="Есть в каталоге"
      aria-label="Есть в каталоге"
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon name="collectionCheck" className={styles.icon} />
    </CollectionActionButton>
  );
}
