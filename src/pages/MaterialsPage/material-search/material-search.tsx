import { formatRussianCount } from '@/shared/lib/russian-count';
import { type MaterialSearchProps } from './material-search.logic';
import './material-search.module.css';

export default function MaterialSearch({ model: $v }: MaterialSearchProps) {
  return (
    <div className="materialSearchRow">
      <label className="siteMaterialSearch">
        <span className="spMaterialSearchLabel">Поиск материалов</span>
        <input
          className="spMaterialSearchInput"
          type="search"
          aria-label="Поиск материалов"
          placeholder="Название или текст материала"
          value={$v?.q || ''}
          onChange={$v?.search}
        />
      </label>
      <p role="status" className="siteMaterialCount">
        {formatRussianCount($v.count, ['материал', 'материала', 'материалов'])}
      </p>
    </div>
  );
}
