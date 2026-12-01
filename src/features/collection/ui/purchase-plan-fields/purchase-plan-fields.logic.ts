import type { FigureCardItem } from '@/entities/figurine/ui/figure-card/figure-card.logic';
export interface PurchasePlanFieldsProps {
  item: Pick<FigureCardItem, 'note' | 'price' | 'cur' | 'setNote' | 'setPrice'>;
  readOnly?: boolean;
}
