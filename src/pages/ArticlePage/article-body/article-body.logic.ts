import type Logic from '../article.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ArticleBodyProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'paragraphs'>;
}
