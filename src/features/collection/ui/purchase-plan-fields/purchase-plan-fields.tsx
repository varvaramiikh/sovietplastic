import TextInput from '@/shared/ui/text-input/text-input.tsx';
import type { PurchasePlanFieldsProps } from './purchase-plan-fields.logic';
import styles from './purchase-plan-fields.module.css';
export default function PurchasePlanFields({ item }: PurchasePlanFieldsProps) {
  return (
    <div className={'purchasePlan ' + styles.root}>
      <label className="sitePlanF">
        <span className="sitePlanL">Где планирую купить</span>
        <TextInput className="spPlanFInput" type="text" maxLength={5000} value={item.note} onChange={item.setNote} placeholder="Магазин, сайт, барахолка" />
      </label>
      <label className="sitePlanF sitePlanPrice">
        <span className="sitePlanL">Примерная цена</span>
        <span className="sitePlanIn">
          <TextInput className="spPlanInInput" type="text" inputMode="numeric" value={item.price} onChange={item.setPrice} placeholder="0" />

        </span>
      </label>
    </div>
  );
}
