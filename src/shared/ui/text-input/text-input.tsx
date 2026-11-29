import type { TextInputProps } from './text-input.logic';
import styles from './text-input.module.css';
export default function TextInput({ className = '', ...props }: TextInputProps) {
  return <input className={`${styles.root} uiTextinput ${className}`} {...props} />;
}
