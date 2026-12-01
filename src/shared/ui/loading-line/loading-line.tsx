import type { LoadingLineProps } from './loading-line.logic';

export default function LoadingLine({ label = 'Загрузка страницы' }: LoadingLineProps) {
  return (
    <div className="loadingLine" role="progressbar" aria-label={label}>
      <div className="loadingLineTrack"><div className="loadingLineFill" /></div>
    </div>
  );
}
