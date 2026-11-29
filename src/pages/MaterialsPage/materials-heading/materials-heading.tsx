import Link from '@/shared/ui/link/link.tsx';
import './materials-heading.module.css';

export default function MaterialsHeading() {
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
          <span className="spWrapLabel2">Материалы</span>
        </nav>
        <div className="spWrapGroup">
          <h1 className="spWrapTitle">Материалы</h1>
        </div>
      </section>
    </>
  );
}
