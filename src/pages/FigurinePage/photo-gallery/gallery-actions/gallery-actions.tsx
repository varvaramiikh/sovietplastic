// @ts-nocheck
import CheckButton from '@/features/collection/ui/check-button/check-button.tsx';
import LikeButton from '@/features/collection/ui/like-button/like-button.tsx';
import { type GalleryActionsProps } from './gallery-actions.logic';
import './gallery-actions.module.css';

export default function GalleryActions({ model: $v }: GalleryActionsProps) {
  return (
    <>
      <div className="siteActs spActsLayout">
        {' '}
        <LikeButton
          className={$v?.itemMark?.wantCls}
          pressed={$v?.itemMark?.wantPressed}
          onClick={$v?.itemMark?.toggleWant}
        />{' '}
        <CheckButton
          className={$v?.itemMark?.haveCls}
          pressed={$v?.itemMark?.havePressed}
          onClick={$v?.itemMark?.toggleHave}
        />{' '}
      </div>
    </>
  );
}
