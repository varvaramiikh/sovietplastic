import type { MouseEvent } from 'react';
import type { AdminPageSection } from '@/app/routes';

export interface WorkspaceHeaderProps {
  me: { avatar?: string };
  signOut: () => Promise<void>;
  followSectionLink: (event: MouseEvent<HTMLAnchorElement>, section: AdminPageSection) => void;
  guarded: (action: () => void) => void;
  setError: (message: string) => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
}
