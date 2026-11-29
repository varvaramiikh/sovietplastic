import Image from '@/shared/ui/image/image.tsx';
import DemoArticleHeading from './demo-article-heading/demo-article-heading';
import DemoArticleIntro from './demo-article-intro/demo-article-intro';
import DemoArticleComparison from './demo-article-comparison/demo-article-comparison';
import './demo-article.module.css';

export default function DemoArticle() {
  return (
    <>
      <article className="articleArticle">
        <DemoArticleHeading />
        <figure className="pageContainer spWrapLayout3">
          <div className="spWrapGroup">
            {' '}
            <Image className="spWrapImage" src="/images/placeholder-skater.svg" alt="" />{' '}
            <Image className="spWrapImage2" src="/images/placeholder-ballerina.svg" alt="" />{' '}
            <Image className="spWrapImage3" src="/images/placeholder-boxer.svg" alt="" />{' '}
          </div>
          <figcaption className="spWrapCaption">Подпись к обложке, источник изображения</figcaption>
        </figure>
        <DemoArticleIntro />
        <figure className="pageContainer spWrapLayout5">
          <div className="spWrapGroup3">
            <Image className="spWrapImage4" src="/images/placeholder-boxer.svg" alt="" />
          </div>
          <figcaption className="spWrapCaption2">Что изображено, автор или источник</figcaption>
        </figure>
        <DemoArticleComparison />
      </article>
    </>
  );
}
