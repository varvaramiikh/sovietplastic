import { createElement, type SVGProps } from 'react';
import { publicUrl } from '@/shared/lib/urls';

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: string;
}

export function iconHref(name: string) {
  return publicUrl('/images/icons/ui.svg') + '#' + name;
}

export function renderIcon(name: string, props: SVGProps<SVGSVGElement>, shapeClass: string) {
  return createElement(
    'svg',
    { 'aria-hidden': true, focusable: false, ...props },
    createElement('use', { href: iconHref(name), className: shapeClass }),
  );
}
