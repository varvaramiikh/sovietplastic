import type { TextAreaProps } from './text-area.logic';
import styles from './text-area.module.css';
export default function TextArea({ className = '', ...props }: TextAreaProps) {
  return <textarea className={`${styles.root} uiTextarea ${className}`} {...props} />;
}
