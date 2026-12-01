import FilterOptionGroup from '../filter-option-group';
import { type CategoryFilterProps } from './category-filter.logic';

export default function CategoryFilter({ model: { kinds } }: CategoryFilterProps) {
  return <FilterOptionGroup label="Типы" options={kinds} />;
}
