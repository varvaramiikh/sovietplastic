import { publicUrl } from '../../lib/urls';
import type { ImageProps } from './image.logic';
import styles from './image.module.css';
export default function Image({ src, className, ...props }: ImageProps) {
  return <img src={publicUrl(src)} {...props} className={[styles.image, className].filter(Boolean).join(' ')} />;
}
