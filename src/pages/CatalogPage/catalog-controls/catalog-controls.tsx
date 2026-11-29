import CatalogFilters from './catalog-filters/catalog-filters';
import CatalogResultsSummary from './catalog-results-summary/catalog-results-summary';
import CatalogSort from './catalog-sort/catalog-sort';
import CatalogSearch from './catalog-search/catalog-search';
import { type CatalogControlsProps } from './catalog-controls.logic';
import './catalog-controls.module.css';

export default function CatalogControls({ model: $v }: CatalogControlsProps) {
  return (
    <>
      <CatalogFilters model={{ kinds: $v?.kinds, tagOpts: $v?.tagOpts }} />
      <div className="spWrapGroup4">
        <CatalogResultsSummary model={{ foundText: $v?.foundText, hasFilters: $v?.hasFilters, reset: $v?.reset }} />
        <CatalogSort
          model={{
            sortOpen: $v?.sortOpen,
            closeSort: $v?.closeSort,
            sortExpanded: $v?.sortExpanded,
            toggleSort: $v?.toggleSort,
            sortLabel: $v?.sortLabel,
            sortOptions: $v?.sortOptions,
          }}
        />
        <CatalogSearch model={{ q: $v?.q, setQ: $v?.setQ }} />
      </div>{' '}
    </>
  );
}
