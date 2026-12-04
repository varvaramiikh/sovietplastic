import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import type { HeaderBrandProps } from './header-brand.logic';
import './header-brand.module.css';

export default function HeaderBrand({ inverted = false }: HeaderBrandProps) {
  return (
    <Link className="siteHeaderLink" href="/" data-inverted={inverted || undefined}>
      <Image className="siteHeaderImage" src={inverted ? '/images/logo-white.svg' : '/images/logo-accent.svg'} alt="" />
      <span className="siteHeaderLabel">
        {'Советский '}
        <span className="siteHeaderLabelAccent">пластик</span>
      </span>
    </Link>
  );
}
