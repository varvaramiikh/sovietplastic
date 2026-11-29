import type { SelectProps } from './select.logic';
import styles from './select.module.css';
export default function Select({ className = '', ...props }: SelectProps) {
  return <select className={`${styles.root} uiSelect ${className}`} {...props} />;
}
