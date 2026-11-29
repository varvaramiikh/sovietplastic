import Icon from '@/shared/ui/icon/icon';
import type { BannerSlideProps } from './banner-slide.logic';
import styles from './banner-slide.module.css';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { __href } from '@/shared/lib/dc';
export default function BannerSlide({ item: n }: BannerSlideProps) {
  return (
    <div className={`${styles.root} homeSlide${n?.isBanner ? ' isBanner' : ''}`} aria-hidden={n?.hidden}>
      <div className="homeSlideBg" aria-hidden="true">
        <Image className="kSlideBgImage" src={n?.img} alt="" />
      </div>
      <div className="homeSlideText">
        <p className="kSlideTextText"
        >
          <span className="kSlideTextLabel">{n?.label}</span>
          <span className="kSlideTextLabel2">{n?.date}</span>
        </p>
        <p className="kSlideTextText2"
        >
          <Link href={__href(n?.href)} className="homeSlideTitle" tabIndex={n?.tab}>
            {n?.title}
          </Link>
        </p>{' '}
        {n?.cta ? (
          <Link href={__href(n?.href)} className="homeSlideBtn" tabIndex={n?.tab}>
            {n?.cta}
            <Icon name="arrowRight7" aria-hidden="true" className="kSlideBtnIcon iconSize14By12" />
          </Link>
        ) : null}{' '}
      </div>
    </div>
  );
}
