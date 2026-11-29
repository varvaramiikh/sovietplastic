import { type EditorTabsProps } from './editor-tabs.logic';
import './editor-tabs.module.css';

export default function EditorTabs({ section, tab, setTab }: EditorTabsProps) {
  return (
    <>
      {['figures', 'infos', 'banners'].includes(section) && (
        <div className="workspaceTabs" role="tablist" aria-label="Настройки записи">
          {(section === 'figures'
            ? [
                ['main', 'Основное'],
                ['photos', 'Фотографии'],
                ['sources', 'Источники и связи'],
                ['notes', 'Заметки пользователей'],
                ['preview', 'Предпросмотр'],
              ]
            : section === 'banners'
              ? [
                  ['main', 'Изменить'],
                  ['preview', 'Предпросмотр'],
                ]
              : [
                  ['main', 'Изменить'],
                  ['files', 'Фотографии и PDF'],
                  ['preview', 'Предпросмотр'],
                ]
          ).map(([key, title]) => (
            <button
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={tab === key ? 'workspaceTab isActiveAdminTab' : 'workspaceTab'}
              key={key}
              onClick={() => setTab(key)}
            >
              {title}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
