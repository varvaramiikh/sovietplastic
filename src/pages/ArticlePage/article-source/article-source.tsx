import Link from '@/shared/ui/link/link.tsx';
import { type ArticleSourceProps } from './article-source.logic';
import './article-source.module.css';

export default function ArticleSource({ model: $v }: ArticleSourceProps) {
  return (
    <>
      {$v.article?.sourceText ? <p className="spTextText4">Источник: {$v.article.sourceText}</p> : null}
      {/^https?:\/\//i.test($v.article?.sourceUrl || '') ? (
        <Link className="spTextLink2" href={$v.article.sourceUrl} target="_blank" rel="noopener noreferrer">
          Открыть источник
        </Link>
      ) : null}
      <p className="spTextText5">
        <Link className="spTextLink3" href={$v.materialsHref}>
          {$v.materialsHref === '/articles' ? 'Все материалы' : 'Вернуться к материалам'}
        </Link>
      </p>
    </>
  );
}
