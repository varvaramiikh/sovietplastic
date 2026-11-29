import Image from '@/shared/ui/image/image.tsx';
import './carbolite-examples.module.css';

export default function CarboliteExamples() {
  return (
    <>
      <section className="pageContainer spWrapLayout5">
        <div className="spWrapGroup4">
          <h2 className="spWrapHeading">
            Особенности
            <br className="spWrapLineBreak" />
            предметов
          </h2>
          <p className="spWrapText">
            Характерные свойства, которые можно рассмотреть на фотографиях: цвет, блеск, вес, клейма и отметки. Текст
            будет подготовлен позже.
          </p>
        </div>
        <div className="sitePair spPairLayout">
          <figure className="spPairFigure">
            <div className="spPairGroup">
              <Image className="spPairImage" src="/images/placeholder-skater.svg" alt="Клеймо на основании" />
            </div>
            <figcaption className="spPairCaption">
              Клеймо или отметка на основании
              <span className="spPairLabel">Подпись: что изображено</span>
            </figcaption>
          </figure>
          <figure className="spPairFigure2">
            <div className="spPairGroup2">
              <Image className="spPairImage2" src="/images/placeholder-ballerina.svg" alt="" />
              <Image className="spPairImage3" src="/images/placeholder-ballerina.svg" alt="" />
            </div>
            <figcaption className="spPairCaption2">
              Сравнение цвета или фактуры двух предметов
              <span className="spPairLabel2">Подпись: что изображено</span>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
