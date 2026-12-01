import type { CSSProperties } from 'react';
import Button from '@/shared/ui/button/button.tsx';
import Icon from '@/shared/ui/icon/icon';
import { showPublicCategories } from '@/shared/lib/features';
import { useTagFilter, type TagFilterProps } from './tag-filter.logic';
import styles from './tag-filter.module.css';

export default function TagFilter({ model }: TagFilterProps) {
  const { listId, listRef, toggleRowRef, preview, isOpen, tags, selectedCount, toggle } = useTagFilter(model.tagOpts);
  if (!tags.length) return null;
  const collapsed = !!preview && !isOpen;

  return (
    <div
      className={`siteFrow spFrowLayout ${styles.root}`}
      data-has-categories={showPublicCategories}
      data-has-more={!!preview}
      data-collapsed={collapsed}
      style={preview ? {
        '--tag-preview-height': `${preview.height}px`,
        '--tag-preview-extra-height': `${preview.bottomPadding}px`,
        '--tag-preview-fade-width': `${preview.fadeWidth}px`,
        '--tag-preview-button-left': `${preview.buttonLeft}px`,
        '--tag-preview-button-top': `${preview.buttonTop}px`,
      } as CSSProperties : undefined}
    >
      <span className={`siteFlabel ${styles.label}`}>Теги</span>
      <div
        className={`siteChips ${styles.tagList}`}
        data-collapsed={collapsed}
        ref={listRef}
        id={listId}
        role="group"
        aria-label="Теги"
      >
        {tags.map((tag, index) => (
          <Button
            key={tag.label}
            className={`filterChip ${tag.cls}`}
            data-preview={preview && (index >= preview.count ? 'extra' : index === preview.count - 1 ? 'edge' : undefined)}
            aria-pressed={tag.pressed === 'true'}
            onClick={tag.toggle}
          >
            {tag.label}
            <span className="siteChipN">{tag.count}</span>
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
  );
}
