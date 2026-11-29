// @ts-nocheck
import { signOut } from '@/features/auth/model/auth';
import { type WorkspaceHeaderProps } from './workspace-header.logic';
import './workspace-header.module.css';

export default function WorkspaceHeader({ me, signOut, navigate, guarded, setError }: WorkspaceHeaderProps) {
  return (
    <>
      <header className="adminTopbar">
        <button className="adminBrand" type="button" onClick={() => navigate('figures')}>
          КарболитЪ <small className="aBrandSmall">Админ-панель</small>
        </button>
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
