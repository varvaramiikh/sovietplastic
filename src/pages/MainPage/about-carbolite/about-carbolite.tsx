import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './about-carbolite.module.css';

export default function AboutCarbolite() {
  return (
    <>
      <section id="about" className="homeContainer kWrapLayout3">
        <div className="homeHead kHeadLayout">
          <h2 className="kHeadHeading2">Что такое карболит?</h2>
        </div>
        <div className="homeWhat kWhatLayout">
          <div className="kWhatGroup">
            <p className="kWhatText">
              Короткое объяснение материала: что это такое и почему из него делали статуэтки. Текст будет подготовлен
              позже по надёжным источникам.
            </p>{' '}
            <Link className="kWhatLink" href="/carbolite">
              Подробнее о карболите
              <Icon name="arrowRight7" aria-hidden="true" className="kWhatIcon iconSize14By12" />
            </Link>{' '}
          </div>
          <div className="homeSp"></div>
          <figure className="kWhatFigure">
            {' '}
            <Image className="kWhatImage" src="/images/placeholder-ballerina.svg" alt="" />{' '}
          </figure>
        </div>
      </section>
    </>
  );
}
