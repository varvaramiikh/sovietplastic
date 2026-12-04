import { flushCollection, clearCollection } from '../../collection/model/collection';
import { publicUrl, isStaticDemo } from '@/shared/lib/urls';
import { authRequest } from '@/api/auth';

export function cacheUser(user: Record<string, unknown>) {
  let previous: Record<string, unknown> = {};
  try {
    previous = JSON.parse(localStorage.getItem('sp-profile') || '{}') || {};
  } catch {}
  const sameUser =
    previous.id != null && user.id != null
      ? String(previous.id) === String(user.id)
      : !!previous.email && previous.email === user.email;
  if (!sameUser) {
    localStorage.setItem('sp-want', '{}');
    localStorage.setItem('sp-have', '{}');
  }
  localStorage.setItem(
    'sp-profile',
    JSON.stringify(user),
  );
  localStorage.setItem('sp-auth', '1');
  localStorage.removeItem('sp-admin');
}
export async function signOut() {
  if (!isStaticDemo) { await flushCollection(); await authRequest('logout', {}); }
  clearCollection();
  localStorage.removeItem('sp-auth');
  localStorage.removeItem('sp-admin');
  localStorage.removeItem('sp-profile');
  localStorage.removeItem('sp-want');
  localStorage.removeItem('sp-have');
  window.location.assign(publicUrl('/login')!);
}
