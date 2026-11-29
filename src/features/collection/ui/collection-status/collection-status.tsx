import { useCollectionStatus } from './collection-status.logic';
import styles from './collection-status.module.css';
export default function CollectionStatus() {
  const state = useCollectionStatus();
  if (!state.dirty && !state.error) return null;
  return (
    <div className={styles.status} role={state.error ? 'alert' : 'status'}>
      {state.error || 'Сохраняем изменения…'}
      {state.error && (
        <button className="collectionStatusButton"
          type="button"
          onClick={state.retry}
        >
          Повторить
        </button>
      )}
    </div>
  );
}
