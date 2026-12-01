import Image from '@/shared/ui/image/image.tsx';
import LikeButton from '@/features/collection/ui/like-button/like-button.tsx';
import CheckButton from '@/features/collection/ui/check-button/check-button.tsx';
import Link from '@/shared/ui/link/link.tsx';
import PurchasePlanFields from '@/features/collection/ui/purchase-plan-fields/purchase-plan-fields.tsx';
import type { FigureCardProps } from './figure-card.logic';
import styles from './figure-card.module.css';
export default function FigureCard({ item, href, readOnly = false }: FigureCardProps) {
  const target = href ?? (item.id != null ? '/figurine?id=' + encodeURIComponent(item.id) : '/figurine');
  return (
    <article className={'figureCard ' + styles.root}>
      {!readOnly && (
        <div className="siteActs figureCardActions">
          <LikeButton className={item.wantCls} pressed={item.wantPressed} onClick={item.toggleWant} />
          <CheckButton className={item.haveCls} pressed={item.havePressed} onClick={item.toggleHave} />
        </div>
      )}
      <div className="figureCardMedia">
        <Link href={target} onClick={item.go} aria-label={item.title} className="figureCardImageLink">
          <figure className="figureCardFigure">
            <Image className="figureCardFigureImage" src={item.img} alt="" />
          </figure>
        </Link>
        {item.planOn && <PurchasePlanFields item={item} readOnly={readOnly} />}
      </div>
      <div className="figureCardBody">
        <h3 className="figureCardTitle">
          <Link className="figureCardTitleLink" href={target} onClick={item.go}>
            {item.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}
