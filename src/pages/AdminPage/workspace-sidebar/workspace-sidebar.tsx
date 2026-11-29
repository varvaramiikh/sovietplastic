// @ts-nocheck
import { type WorkspaceSidebarProps } from './workspace-sidebar.logic';
import './workspace-sidebar.module.css';

export default function WorkspaceSidebar({ groups, db, section, names, navigate }: WorkspaceSidebarProps) {
  return (
    <>
      <aside className="adminSide">
        <nav className="adminNav" aria-label="Разделы админ-панели">
          {groups.map(([title, sections]) => (
            <div className="aNavGroup" key={title}>
              <p className="adminNavh">{title}</p>
              {sections.map((key) => (
                <button
                  type="button"
                  className={`adminNavi${section === key ? ' isCurrentAdminSection' : ''}`}
                  onClick={() => navigate(key)}
                  key={key}
                >
                  {names[key]}
                  <b className="aNavEmphasis">{db[key]?.length || 0}</b>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <p className="adminSideCopy">SovietPlastic © 2026</p>
      </aside>
    </>
  );
}
