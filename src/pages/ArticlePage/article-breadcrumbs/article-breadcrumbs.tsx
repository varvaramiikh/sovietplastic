import Link from '@/shared/ui/link/link.tsx';
import { type ArticleBreadcrumbsProps } from './article-breadcrumbs.logic';
import './article-breadcrumbs.module.css';

export default function ArticleBreadcrumbs({ model: $v }: ArticleBreadcrumbsProps) {
  return (
    <>
      <nav aria-label="Навигационная цепочка" className="articleBreadcrumbs">
        <Link className="spArticleBreadcrumbsLink" href="/">
          Главная
        </Link>
        <span className="spArticleBreadcrumbsLabel" aria-hidden="true">
          /
        </span>
        <Link className="spArticleBreadcrumbsLink2" href={$v.materialsHref}>
          Материалы
        </Link>
        <span className="spArticleBreadcrumbsLabel2" aria-hidden="true">
          /
        </span>
        <span className="spArticleBreadcrumbsLabel3" aria-current="page">
          {$v.article?.name || 'Материал не найден'}
        </span>
      </nav>
    </>
  );
}
