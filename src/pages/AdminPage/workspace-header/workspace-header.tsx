// @ts-nocheck
import { ROUTES } from '@/app/routes';
import Link from '@/shared/ui/link/link';
import { type WorkspaceHeaderProps } from './workspace-header.logic';
import './workspace-header.module.css';

export default function WorkspaceHeader({ me, signOut, followSectionLink, guarded, setError }: WorkspaceHeaderProps) {
  return (
    <>
      <header className="adminTopbar">
        <Link
          className="adminBrand"
          href={ROUTES.Admin}
          onClick={(event) => followSectionLink(event, 'overview')}
        >
          КарболитЪ <small className="aBrandSmall">Админ-панель</small>
        </Link>
        <div className="workspaceTopActions">
          <span className="awTopActionsLabel">{me.name || me.email}</span>
          <a href="/" className="adminToplink">
            Открыть сайт
          </a>
          <button
            type="button"
            className="adminToplink"
            onClick={() => guarded(() => signOut().catch((e) => setError(e.message)))}
          >
            Выйти
          </button>
        </div>
      </header>
    </>
  );
}
