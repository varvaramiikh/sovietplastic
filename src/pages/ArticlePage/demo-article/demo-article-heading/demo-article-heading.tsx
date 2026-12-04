import Link from '@/shared/ui/link/link.tsx';
import './demo-article-heading.module.css';

export default function DemoArticleHeading() {
  return (
    <>
      <header className="pageContainer spWrapLayout2">
        <nav className="spWrapNavigation2" aria-label="Навигационная цепочка">
          <Link className="spWrapLink" href="/">
            Главная
          </Link>
          <span className="spWrapLabel" aria-hidden="true">
            /
          </span>
          <Link className="spWrapLink2" href="/articles">
            Материалы
          </Link>
          <span className="spWrapLabel2" aria-hidden="true">
            /
          </span>
          <span className="spWrapLabel3">Название материала, которое может занимать две строки</span>
        </nav>
        <div className="siteText spTextLayout2">
          <h1 className="spTextTitle2">Название материала, которое может занимать две строки</h1>
          <p className="spTextText6">
            Вступление объясняет, о чём материал и зачем его читать. Один короткий абзац, который не повторяет заголовок
            другими словами.
          </p>
          <p className="spTextText7">00 месяц 0000</p>
        </div>
      </header>
    </>
  );
}
