import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './header-brand.module.css';

export default function HeaderBrand() {
  return (
    <>
      <Link className="siteHeaderLink" href="/">
        {' '}
        <Image className="siteHeaderImage" src="/images/logo-accent.svg" alt="" />{' '}
        <span className="siteHeaderLabel">Советский пластик</span>{' '}
      </Link>{' '}
    </>
  );
}
