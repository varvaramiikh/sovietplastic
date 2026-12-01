import Button from '@/shared/ui/button/button.tsx';
import { type CatalogResultsSummaryProps } from './catalog-results-summary.logic';
import './catalog-results-summary.module.css';

export default function CatalogResultsSummary({ model: $v }: CatalogResultsSummaryProps) {
  return (
    <>
      <div className="spWrapGroup5">
        <p className="spWrapText" aria-live="polite">
          <span className="catalogResultCount">
            {'Найдено '}
            <strong className="spWrapEmphasis">{$v?.foundText}</strong>
          </span>
        </p>{' '}
        {$v?.hasFilters ? (
          <>
            {' '}
            <Button type="button" className="siteReset" onClick={$v?.reset}>
              Сбросить фильтры
            </Button>{' '}
          </>
        ) : null}{' '}
      </div>
    </>
  );
}
