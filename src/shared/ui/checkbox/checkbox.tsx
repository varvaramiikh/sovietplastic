import type { CheckboxProps } from './checkbox.logic';
import styles from './checkbox.module.css';
export default function Checkbox({ className = '', ...props }: CheckboxProps) {
  return <input className={`${styles.root} uiCheckbox ${className}`} type="checkbox" {...props} />;
}
