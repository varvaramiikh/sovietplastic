import { publicUrl } from '../../lib/urls';
import type { LinkProps } from './link.logic';
import styles from './link.module.css';
export default function Link({ className = '', href, ...props }: LinkProps) {
  return <a href={publicUrl(href)} className={`${styles.root} uiLink ${className}`} {...props} />;
}
