import Link from '@/shared/ui/link/link.tsx';
import './catalog-heading.module.css';

export default function CatalogHeading() {
  return (
    <>
      <section className="pageContainer spWrapLayout">
        <nav className="spWrapNavigation" aria-label="Навигационная цепочка">
          <Link className="spWrapLink" href="/">
            Главная
          </Link>
          <span className="spWrapLabel" aria-hidden="true">
            /
          </span>
          <span className="spWrapLabel2">Каталог</span>
        </nav>
        <div className="spWrapGroup">
          <h1 className="spWrapTitle">Каталог</h1>
        </div>
        <div className="spWrapGroup2"></div>
      </section>
    </>
  );
}
