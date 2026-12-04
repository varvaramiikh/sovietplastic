import Image from '@/shared/ui/image/image.tsx';
import './carbolite-introduction.module.css';

export default function CarboliteIntroduction() {
  return (
    <>
      <section className="pageContainer spWrapLayout3">
        <div className="siteSplit">
          <div className="spSplitGroup">
            <h2 className="spSplitHeading">
              Что такое
              <br className="spSplitLineBreak" />
              карболит
            </h2>
            <p className="spSplitText">
              Определение материала простыми словами — без предположения, что читатель уже разбирается в
              коллекционировании.
            </p>
            <p className="spSplitText2">
              Связь материала со статуэтками, представленными в собрании. Текст будет подготовлен позже.
            </p>
          </div>
          <div className="siteGap"></div>
          <figure className="spSplitFigure">
            {' '}
            <Image
              className="spSplitImage"
              src="/images/placeholder-ballerina.svg"
              alt="Деталь поверхности материала"
            />{' '}
          </figure>
        </div>
      </section>
    </>
  );
}
