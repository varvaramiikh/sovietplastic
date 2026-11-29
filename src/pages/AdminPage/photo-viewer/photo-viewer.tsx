import { type PhotoViewerProps } from './photo-viewer.logic';
import './photo-viewer.module.css';

export default function PhotoViewer({ viewer, setViewer }: PhotoViewerProps) {
  return (
    <>
      <div className="workspaceModalMask">
        <section
          className="workspaceModal workspaceViewer"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фотографии"
        >
          <button type="button" className="adminGhost" onClick={() => setViewer(null)}>
            Закрыть
          </button>
          <img className="awModalImage" src={viewer.src} alt={viewer.title} />
        </section>
      </div>
    </>
  );
}
