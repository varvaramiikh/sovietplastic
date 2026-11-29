import type { SVGProps } from 'react';
import { publicUrl } from '@/shared/lib/urls';

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: string;
}

export function iconHref(name: string) {
  return publicUrl('/images/icons/ui.svg') + '#' + name;
}
