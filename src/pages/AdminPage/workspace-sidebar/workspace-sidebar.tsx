import { ADMIN_SECTION_ROUTES, ROUTES } from '@/app/routes';
import Link from '@/shared/ui/link/link';
import { type WorkspaceSidebarProps } from './workspace-sidebar.logic';
import './workspace-sidebar.module.css';

export default function WorkspaceSidebar({ groups, db, section, names, followSectionLink, open }: WorkspaceSidebarProps) {
  return (
    <>
      <aside className="adminSide" id="workspace-navigation" data-expanded={open}>
        <nav className="adminNav" aria-label="Разделы админ-панели">
          <Link
            href={ROUTES.Admin}
            aria-current={section === 'overview' ? 'page' : undefined}
            className={`adminNavi${section === 'overview' ? ' isCurrentAdminSection' : ''}`}
            onClick={(event) => followSectionLink(event, 'overview')}
          >
            Обзор
          </Link>
          {groups.map(([title, sections]) => (
            <div className="aNavGroup" key={title}>
              <p className="adminNavh">{title}</p>
              {sections.map((key) => (
                <Link
                  href={ADMIN_SECTION_ROUTES[key]}
                  aria-current={section === key ? 'page' : undefined}
                  className={`adminNavi${section === key ? ' isCurrentAdminSection' : ''}`}
                  onClick={(event) => followSectionLink(event, key)}
                  key={key}
                >
                  {names[key]}
                  <b className="aNavEmphasis">{db[key]?.length ?? 0}</b>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <p className="adminSideCopy">© 2026 Советский пластик</p>
      </aside>
    </>
  );
}
