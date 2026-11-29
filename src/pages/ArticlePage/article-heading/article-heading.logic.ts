import type Logic from '../article.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ArticleHeadingProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'article' | 'date' | 'cover'>;
}
