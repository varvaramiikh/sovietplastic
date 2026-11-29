import Icon from '@/shared/ui/icon/icon';
import CollectionActionButton from '../collection-action-button/collection-action-button.tsx';
import type { LikeButtonProps } from './like-button.logic';
import styles from './like-button.module.css';
export default function LikeButton({ className = '', pressed = false, onClick }: LikeButtonProps) {
  return (
    <CollectionActionButton
      type="button"
      className={[styles.button, 'collectionAction', pressed && styles.isLiked, className].filter(Boolean).join(' ')}
      data-tip="Хочу купить"
      aria-label="Хочу купить"
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon name="bookmark" className={styles.icon} />
    </CollectionActionButton>
  );
}
