import Image from '@/shared/ui/image/image.tsx';
import { type ArticleHeadingProps } from './article-heading.logic';
import './article-heading.module.css';

export default function ArticleHeading({ model: $v }: ArticleHeadingProps) {
  return (
    <>
      <h1 className="articleTitle">{$v.article?.name || 'Материал не найден'}</h1>
      <p className="spTextText">{$v.date}</p>
      {$v.cover ? (
        <figure className="articleCover">
          <Image className="spArticleCoverImage" src={$v.cover.url} alt={$v.cover.fileName} />
        </figure>
      ) : null}
    </>
  );
}
