import type { AdminPreviewProps } from './admin-preview.logic';
import styles from './admin-preview.module.css';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function AdminPreview({ db, section, draft, id }: AdminPreviewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [mode, setMode] = useState('page');
  const card = section === 'banners' || mode === 'card';
  const previewId = id || Math.max(0, ...db[section].map((row: any) => row.id)) + 1;
  const payload = useMemo(() => {
    const data = structuredClone(db);
    data.users = [];
    data.userNotes = [];
    delete data.revision;
    const record = { ...draft, id: previewId, visible: true };
    data[section] = data[section].filter((row: any) => row.id !== previewId).concat(record);
    if (section === 'figures') {
      data.kinds = data.kinds.map((kind: any) => (kind.id === draft.kindId ? { ...kind, visible: true } : kind));
      data.figureTags = data.figureTags
        .filter((link: any) => link.figureId !== previewId)
        .concat((draft.tagIds || []).map((tagId: number) => ({ figureId: previewId, tagId })));
    }
    return data;
  }, [db, section, draft, previewId]);
  const latest = useRef(payload);
  latest.current = payload;
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin === location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === 'karbolit-preview-ready'
      ) {
        frame.current?.contentWindow?.postMessage({ type: 'karbolit-preview', db: latest.current }, location.origin);
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: 'karbolit-preview', db: payload }, location.origin);
  }, [payload]);
  return (
    <section className="adminPreviewSection">
      <p className="adminHint">Показаны текущие изменения, включая неопубликованные записи. Сохранение не требуется.</p>
      {section !== 'banners' && (
        <div className="workspacePreviewSwitch" role="group" aria-label="Вид предпросмотра">
          <button type="button" className="adminGhost" aria-pressed={!card} onClick={() => setMode('page')}>
            {section === 'figures' ? 'Страница статуэтки' : 'Страница материала'}
          </button>
          <button type="button" className="adminGhost" aria-pressed={card} onClick={() => setMode('card')}>
            {section === 'figures' ? 'Карточка в каталоге' : 'Карточка в материалах'}
          </button>
        </div>
      )}
      <iframe
        key={card ? 'card' : 'page'}
        ref={frame}
        className={'workspaceSitePreview ' + styles.root}
        title="Предпросмотр страницы сайта"
        src={`/${section === 'figures' ? 'figurine' : section === 'infos' ? 'article' : ''}?id=${previewId}&adminPreview=1${card ? `&previewMode=card&previewSection=${section}` : ''}`}
      />
    </section>
  );
}
