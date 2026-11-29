import Button from '@/shared/ui/button/button.tsx';
import type { CollectionActionButtonProps } from './collection-action-button.logic';
import './collection-action-button.module.css';
export default function CollectionActionButton({ className, ...props }: CollectionActionButtonProps) {
  return <Button {...props} className={['collectionActionButton', className].filter(Boolean).join(' ')} />;
}
