import type { MaterialCardProps } from './material-card.logic';
import styles from './material-card.module.css';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { __s } from '@/shared/lib/dc';
export default function MaterialCard({ item: m }: MaterialCardProps) {
  return (
    <Link href={m?.href || '/article'} className={'contentRow ' + styles.root}>
      <figure className="materialCardFigure" data-tone={m?.bg === "#C9D5E5" ? "blue" : "mist"}
      >
        {' '}
        <Image className="materialCardImage"
          src={m?.img}
          alt="" data-cover={!!m?.cover} data-portrait={parseInt(m?.h || "82", 10)}
        />{' '}
      </figure>
      <div className="materialCardGroup">
        <h2
          className="rowTitle spRowTitleLayout"
        >
          {m?.title}
        </h2>
        <p className="materialCardText"
        >
          {m?.text}
        </p>
        <p className="materialCardText2">{m?.date}</p>
      </div>
    </Link>
  );
}
