import FigureCard from '@/entities/figurine/ui/figure-card/figure-card.tsx';
import MaterialCard from '@/entities/material/ui/material-card/material-card';
import BannerSlide from '@/widgets/banner-slide/banner-slide';
import { readFiguresFromDb } from '@/entities/figurine/model/figures-from-db';
import { readArticlesFromDb } from '@/entities/material/model/articles-from-db';
import { readServerDb } from '@/data/serverDb';
import materialCss from '../../MaterialsPage/materials.css?raw';
import mainCss from '../../MainPage/main.css?raw';
import catalogCss from '../../CatalogPage/catalog.css?raw';
import { readPreviewLocation } from './preview-record.logic';
import { usePageStyles } from '@/shared/lib/use-page-styles';
import styles from './preview-record.module.css';

export default function PreviewRecord() {
  const { section, id } = readPreviewLocation(location.search);
  usePageStyles(section === 'infos' ? materialCss : section === 'banners' ? mainCss : catalogCss);
  const figure = section === 'figures' ? readFiguresFromDb()?.find((row: any) => row.id === id) : null;
  const article = section === 'infos' ? readArticlesFromDb()?.find((row: any) => row.id === id) : null;
  const banner = section === 'banners' ? readServerDb()?.banners.find((row: any) => row.id === id) : null;
  return (
    <>
      <main className={styles.preview}>
        {figure && (
          <div className={styles.figure}>
            <FigureCard item={figure} />
          </div>
        )}
        {article && (
          <MaterialCard
            item={{
              ...article,
              img:
                article.cover ||
                [
                  '/images/placeholder-ballerina.svg',
                  '/images/placeholder-boxer.svg',
                  '/images/placeholder-skater.svg',
                ][(readArticlesFromDb() || []).findIndex((row: any) => row.id === id) % 3],
            }}
          />
        )}
        {banner && (
          <div className={`homeViewport ${styles.banner}`}>
            <BannerSlide
              item={{
                isBanner: true,
                img: banner.image,
                title: banner.name,
                label: 'КарболитЪ',
                href: banner.linkUrl || '#top',
                cta: banner.linkUrl ? 'Подробнее' : '',
                hidden: false,
                tab: 0,
              }}
            />
          </div>
        )}
        {!figure && !article && !banner && <p className="previewRecordText">Нет данных для предпросмотра.</p>}
      </main>
    </>
  );
}
