import type { MouseEvent } from 'react';
import type { AdminPageSection } from '@/app/routes';

export interface WorkspaceHeaderProps {
  me: any;
  signOut: any;
  followSectionLink: (event: MouseEvent<HTMLAnchorElement>, section: AdminPageSection) => void;
  guarded: any;
  setError: any;
}
