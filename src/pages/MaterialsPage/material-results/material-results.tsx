import MaterialCard from '@/entities/material/ui/material-card/material-card';
import { Fragment } from 'react';
import { type MaterialResultsProps } from './material-results.logic';
import './material-results.module.css';

export default function MaterialResults({ model: $v }: MaterialResultsProps) {
  return (
    <>
      <div className="spWrapGroup2">
        {$v?.empty && <p className="spWrapText2">Материалы не найдены. Попробуйте другой запрос.</p>}{' '}
        {($v?.items || []).map((m, $index) => (
          <Fragment key={$index}>
            {' '}
            <MaterialCard item={m} />{' '}
          </Fragment>
        ))}{' '}
      </div>
    </>
  );
}
