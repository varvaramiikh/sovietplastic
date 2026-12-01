import Button from '@/shared/ui/button/button.tsx';
import { type CategoryFilterProps } from './category-filter.logic';

export default function CategoryFilter({ model: { kinds } }: CategoryFilterProps) {
  if (!kinds.length) return null;

  return (
    <div className="siteFrow">
      <span className="siteFlabel" id="f-kind">Типы</span>
      <div className="siteChips categoryChips" role="group" aria-labelledby="f-kind">
        {kinds.map(kind => (
          <Button
            key={kind.label}
            type="button"
            className={`filterChip ${kind.cls}`}
            aria-pressed={kind.pressed === 'true'}
            onClick={kind.toggle}
          >
            {kind.label}
            <span className="siteChipN">{kind.count}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
