import type Logic from '../main.logic';
import type { PageBlockModel } from '@/shared/lib/page-block-model';
export interface HomeBannerCarouselProps {
  model: PageBlockModel<ReturnType<Logic['renderVals']>, 'showNews' | 'slideIndex' | 'news' | 'prevNews' | 'nextNews'>;
}
