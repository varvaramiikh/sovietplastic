import { renderIcon, type IconProps } from './icon.logic';
import styles from './icon.module.css';

export default function Icon({ name, className = '', ...props }: IconProps) {
  return renderIcon(name, { ...props, className: [styles.icon, className].filter(Boolean).join(' ') }, styles.shape);
}
