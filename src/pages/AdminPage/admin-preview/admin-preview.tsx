import { useAdminPreview, type AdminPreviewProps } from './admin-preview.logic';
import styles from './admin-preview.module.css';

export default function AdminPreview(props: AdminPreviewProps) {
  const { section } = props;
  const { frame, card, previewId, setMode } = useAdminPreview(props);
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
