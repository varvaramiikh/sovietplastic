import FilterOptionGroup from '../filter-option-group/filter-option-group';
import { type CategoryFilterProps } from './category-filter.logic';
import styles from './category-filter.module.css';

export default function CategoryFilter({ model: { kinds } }: CategoryFilterProps) {
  return <FilterOptionGroup className={styles.row} label="Типы" options={kinds} />;
}
