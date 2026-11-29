import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './footer-brand.module.css';

export default function FooterBrand() {
  return (
    <>
      <Link className="siteFooterLink" href="/">
        {' '}
        <Image className="siteFooterImage" src="/images/logo-white.svg" alt="" />{' '}
        <span className="siteFooterLabel">
          {'Советский '}
          <span className="siteFooterLabel2">пластик</span>
        </span>{' '}
      </Link>{' '}
    </>
  );
}
