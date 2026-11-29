import { type UploadProgressProps } from './upload-progress.logic';
import './upload-progress.module.css';

export default function UploadProgress({ progress, uploadRequest }: UploadProgressProps) {
  return (
    <>
      {progress && (
        <div className="workspaceUploadProgress" role="status">
          <p className="awUploadProgressText">
            {progress.name} · {progress.percent == null ? 'Загрузка…' : progress.percent + '%'}
          </p>
          <progress className="awUploadProgressProgress" max="100" value={progress.percent ?? undefined} />
          <button type="button" className="adminGhost" onClick={() => uploadRequest.current?.abort()}>
            Отменить загрузку
          </button>
        </div>
      )}
    </>
  );
}
