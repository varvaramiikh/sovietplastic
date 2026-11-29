import Link from '@/shared/ui/link/link.tsx';
import { type FigurineBreadcrumbsProps } from './figurine-breadcrumbs.logic';
import './figurine-breadcrumbs.module.css';

export default function FigurineBreadcrumbs({ model: $v }: FigurineBreadcrumbsProps) {
  return (
    <>
      <nav className="spWrapNavigation" aria-label="Навигационная цепочка">
        <Link className="spWrapLink2" href="/">
          Главная
        </Link>
        <span className="spWrapLabel" aria-hidden="true">
          /
        </span>
        <Link className="spWrapLink3" href="/catalog">
          Каталог
        </Link>
        <span className="spWrapLabel2" aria-hidden="true">
          /
        </span>
        <span className="spWrapLabel3">{$v?.item?.title}</span>
      </nav>
    </>
  );
}
