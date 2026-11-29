import type Logic from '../../figurine.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface ThumbnailStripProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'views'>;
  thumbnails: any;
  thumbScroll: any;
  updateThumbScroll: any;
  scrollThumbnails: any;
}
