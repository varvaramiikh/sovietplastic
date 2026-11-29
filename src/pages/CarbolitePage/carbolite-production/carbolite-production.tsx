import Image from '@/shared/ui/image/image.tsx';
import './carbolite-production.module.css';

export default function CarboliteProduction() {
  return (
    <>
      <section className="pageContainer spWrapLayout4">
        <div className="siteSplitR">
          <figure className="spSplitRFigure">
            {' '}
            <Image
              className="spSplitRImage"
              src="/images/placeholder-boxer.svg"
              alt="Основание статуэтки со следами производства"
            />{' '}
          </figure>
          <div className="siteGap"></div>
          <div className="spSplitRGroup2">
            <h2 className="spSplitRHeading">
              Как создавались
              <br className="spSplitRLineBreak" />
              статуэтки
            </h2>
            <p className="spSplitRText">Особенности производства, которые можно увидеть на самих предметах.</p>
            <p className="spSplitRText2">
              Исторические даты, состав материала и сведения о предприятиях добавляются только по проверенным
              источникам.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
