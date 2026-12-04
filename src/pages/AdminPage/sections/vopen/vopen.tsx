// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import Button from '@/shared/ui/button/button.tsx';
import { Fragment } from 'react';
import type { SectionVOpenProps } from './vopen.logic';
import './vopen.module.css';
import { __s, __href } from '@/shared/lib/dc';

export default function SectionVOpen({ $v }: SectionVOpenProps) {
  return (
    <>
      <div className="adminModal">
        <Button type="button" className="adminModalBg" aria-label="Закрыть просмотр" onClick={$v?.V?.close}></Button>{' '}
        <div
          className="adminModalBox aModalBoxLayout"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фото"
        >
          <Image className="aModalBoxImage"
            src={$v?.V?.src}
            alt=""
          />
          <p className="aModalBoxText">{$v?.V?.caption}</p>
          <Button type="button" className="adminGhost aGhostLayout" onClick={$v?.V?.close}>
            Закрыть
          </Button>
        </div>
      </div>
    </>
  );
}
