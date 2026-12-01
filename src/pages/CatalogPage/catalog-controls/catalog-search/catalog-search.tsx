import Icon from '@/shared/ui/icon/icon';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { showPublicCategories } from '@/shared/lib/features';
import { type CatalogSearchProps } from './catalog-search.logic';
import styles from './catalog-search.module.css';

export default function CatalogSearch({ model: { q, setQ } }: CatalogSearchProps) {
  return (
    <div className={`catalogSearch ${styles.search}`}>
      <label className={styles.label} htmlFor="cat-search">
        Поиск по каталогу
      </label>
      <Icon name="catalogIcon3" className={`${styles.icon} iconSize16By16`} />
      <TextInput
        className={`${styles.input} lightOutline`}
        id="cat-search"
        type="search"
        value={q}
        onChange={setQ}
        placeholder={showPublicCategories ? 'Поиск по названию, категории или тегу' : 'Поиск по названию или тегу'}
      />
    </div>
  );
}
