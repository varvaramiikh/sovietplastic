import { useEffect, useRef, useState } from 'react';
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

export function useWorkspaceHeader(navOpen: boolean, setNavOpen: WorkspaceHeaderProps['setNavOpen']) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profile = useRef<HTMLDivElement>(null);
  const navigationButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (navOpen) document.querySelector<HTMLAnchorElement>('#workspace-navigation a')?.focus();
  }, [navOpen]);

  useEffect(() => {
    if (!profileOpen && !navOpen) return;
    const onOutside = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      if (profileOpen && !profile.current?.contains(event.target)) setProfileOpen(false);
      if (navOpen && !navigationButton.current?.contains(event.target) && !event.target.closest('#workspace-navigation')) {
        setNavOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (profileOpen) {
        setProfileOpen(false);
        profile.current?.querySelector('button')?.focus();
      } else {
        setNavOpen(false);
        navigationButton.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [navOpen, profileOpen, setNavOpen]);
  return { profile, navigationButton, profileOpen, setProfileOpen };
}
