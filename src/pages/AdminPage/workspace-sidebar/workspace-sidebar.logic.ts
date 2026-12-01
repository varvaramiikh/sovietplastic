import type { MouseEvent } from 'react';
import type { AdminPageSection, AdminSection } from '@/app/routes';

export interface WorkspaceSidebarProps {
  groups: [string, AdminSection[]][];
  db: Record<AdminSection, unknown[]>;
  section: AdminPageSection;
  names: Record<AdminSection, string>;
  open: boolean;
  followSectionLink: (event: MouseEvent<HTMLAnchorElement>, section: AdminPageSection) => void;
}
