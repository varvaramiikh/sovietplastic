import Link from '@/shared/ui/link/link.tsx';
import './footer-navigation.module.css';

export default function FooterNavigation() {
  return (
    <>
      <nav className="siteFooterNavigation" aria-label="Меню в подвале">
        {' '}
        <Link href="/catalog" className="navLink siteFooterNavLink">
          Каталог
        </Link>{' '}
        <Link href="/articles" className="navLink siteFooterNavLink">
          Материалы
        </Link>{' '}
      </nav>
    </>
  );
}
