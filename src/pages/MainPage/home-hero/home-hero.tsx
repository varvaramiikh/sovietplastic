import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './home-hero.module.css';

export default function HomeHero() {
  return (
    <>
      <div className="homeHero">
        <div aria-hidden="true" className="homeHeroArt">
          <Image className="kHeroArtImage" src="/images/logo-accent.svg" alt="" />
        </div>
        <div className="kHeroGroup2" aria-hidden="true"></div>
        <h1 className="kHeroTitle">
          {' '}
          <span className="kHeroLabel">Мир</span> <span className="kHeroLabel2">Карболитовых</span>{' '}
          <span className="kHeroLabel3">Статуэток</span>{' '}
        </h1>{' '}
        <Link href="/catalog" className="homeHeroBtn">
          Смотреть каталог
          <Icon name="arrowRight7" aria-hidden="true" className="kHeroBtnIcon iconSize14By12" />
        </Link>{' '}
      </div>
    </>
  );
}
