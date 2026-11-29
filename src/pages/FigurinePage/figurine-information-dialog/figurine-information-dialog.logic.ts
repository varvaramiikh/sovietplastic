import type Logic from '../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface FigurineInformationDialogProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'tagsOpen' | 'closeTags' | 'item' | 'tags' | 'specs'>;
}
