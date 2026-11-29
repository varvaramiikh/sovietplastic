import { createElement } from 'react';
import { iconHref, type IconProps } from './icon.logic';
import styles from './icon.module.css';

export default function Icon({ name, className = '', ...props }: IconProps) {
  return createElement(
    'svg',
    { 'aria-hidden': true, focusable: false, ...props, className: [styles.icon, className].filter(Boolean).join(' ') },
    createElement('use', { href: iconHref(name), className: styles.shape }),
  );
}
