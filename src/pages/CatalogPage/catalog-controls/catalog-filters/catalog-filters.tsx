import CategoryFilter from './category-filter/category-filter';
import FilterOptionGroup from './filter-option-group/filter-option-group';
import { type CatalogFiltersProps } from './catalog-filters.logic';
import './catalog-filters.module.css';

export default function CatalogFilters({ model: $v }: CatalogFiltersProps) {
  return (
    <>
      <div aria-label="Фильтры" role="group" className="siteFilters">
        <CategoryFilter model={{ kinds: $v?.kinds }} />
        <FilterOptionGroup label="Теги" options={$v.tagOpts} />
      </div>
    </>
  );
}
