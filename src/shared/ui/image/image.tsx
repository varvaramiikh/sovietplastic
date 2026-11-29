import { publicUrl } from '../../lib/urls';
import type { ImageProps } from './image.logic';
export default function Image({ src, className, ...props }: ImageProps) {
  return <img src={publicUrl(src)} {...props} className={['image', className].filter(Boolean).join(' ')} />;
}
