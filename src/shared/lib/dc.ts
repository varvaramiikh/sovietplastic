import { toRoute } from '@/app/routes';


export function __s(v: unknown): string {
  return v == null ? '' : String(v);
}

export function __href(v: unknown): string | undefined {
  if (v == null) return undefined;
  return toRoute(String(v));
}
