import { ADMIN_SECTION_ROUTES, type AdminSection } from '@/app/routes';
import { routePath } from '@/shared/lib/urls';
import AdminWorkspace from './admin-workspace/admin-workspace';

const sections = Object.keys(ADMIN_SECTION_ROUTES) as AdminSection[];

export default function AdminPage() {
  const path = routePath(window.location.pathname);
  const section = sections.find((key) => ADMIN_SECTION_ROUTES[key] === path);

  return <AdminWorkspace section={section ?? 'overview'} />;
}
