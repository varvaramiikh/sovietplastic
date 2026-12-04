import Icon from '@/shared/ui/icon/icon';
import Button from '../button/button.tsx';
import type { CloseButtonProps } from './close-button.logic';
import styles from './close-button.module.css';
export default function CloseButton({ label = 'Закрыть', onClick }: CloseButtonProps) {
  return (
    <Button className={'modalClose ' + styles.root} aria-label={label} onClick={onClick}>
      <Icon name="closeButtonIcon1" aria-hidden="true" className="closeButtonIcon iconSize14By14" />
    </Button>
  );
}
