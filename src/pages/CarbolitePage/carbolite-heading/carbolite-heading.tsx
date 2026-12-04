import Link from '@/shared/ui/link/link.tsx';
import './carbolite-heading.module.css';

export default function CarboliteHeading() {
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
          <span className="spWrapLabel2">О карболите</span>
        </nav>
        <div className="spWrapGroup">
          <h1 className="spWrapTitle">О карболите</h1>
        </div>
      </section>
    </>
  );
}
