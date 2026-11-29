import Image from '@/shared/ui/image/image.tsx';
import './carbolite-cover.module.css';

export default function CarboliteCover() {
  return (
    <>
      <section className="pageContainer spWrapLayout2">
        <figure className="spWrapFigure">
          {' '}
          <Image className="spWrapImage" src="/images/placeholder-skater.svg" alt="" />{' '}
          <Image className="spWrapImage2" src="/images/placeholder-ballerina.svg" alt="" />{' '}
          <Image className="spWrapImage3" src="/images/placeholder-boxer.svg" alt="" />{' '}
          <Image className="spWrapImage4" src="/images/placeholder-skater.svg" alt="" />{' '}
        </figure>
      </section>
    </>
  );
}
