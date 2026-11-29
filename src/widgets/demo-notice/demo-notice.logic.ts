import { cacheUser } from '@/features/auth/model/auth';
import { publicUrl } from '@/shared/lib/urls';
export function openDemoAccount() {
  cacheUser({ id: 'demo', email: 'demo@example.com', login: 'collector', name: 'Коллекционер' });
  window.location.assign(publicUrl('/account')!);
}
