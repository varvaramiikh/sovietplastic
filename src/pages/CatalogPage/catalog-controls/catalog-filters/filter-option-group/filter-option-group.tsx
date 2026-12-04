import Button from '@/shared/ui/button/button.tsx';
import Icon from '@/shared/ui/icon/icon';
import { useFilterOptions, type FilterOptionGroupProps } from './filter-option-group.logic';
import styles from './filter-option-group.module.css';

export default function FilterOptionGroup({ label, options, className = 'siteFrow' }: FilterOptionGroupProps) {
  const { rootRef, listId, listRef, toggleRowRef, preview, isOpen, selectedCount, toggle } = useFilterOptions(options);
  if (!options.length) return null;
  const collapsed = !!preview && !isOpen;

  return (
    <div className={className}>
      <span className="siteFlabel">{label}</span>
      <div className={styles.root} data-collapsed={collapsed} ref={rootRef}>
        <div
          className={`siteChips ${styles.list}`}
          data-collapsed={collapsed}
          ref={listRef}
          id={listId}
          role="group"
          aria-label={label}
        >
          {options.map((option, index) => (
            <Button
              key={option.label}
              className={`filterChip ${option.cls}`}
              data-preview={
                preview && (index >= preview.count ? 'extra' : index === preview.count - 1 ? 'edge' : undefined)
              }
              aria-pressed={option.pressed === 'true'}
              onClick={option.toggle}
            >
              {option.label}
              <span className="siteChipN">{option.count}</span>
            </Button>
          ))}
        </div>
        {preview && (
          <div className={styles.toggleRow} data-collapsed={collapsed} ref={toggleRowRef}>
            <Button className={styles.toggle} aria-expanded={isOpen} aria-controls={listId} onClick={toggle}>
              <span>{isOpen ? 'Свернуть' : 'Смотреть все'}</span>
              {selectedCount > 0 && <span className={styles.count}>Выбрано {selectedCount}</span>}
              <Icon name="catalogIcon1" className={styles.icon} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
