import type { ButtonProps } from './button.logic';
import styles from './button.module.css';
export default function Button({ type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`${styles.root} uiButton ${className}`} {...props} />;
}
