import TextInput from '@/shared/ui/text-input/text-input.tsx';
import type { PurchasePlanFieldsProps } from './purchase-plan-fields.logic';
import styles from './purchase-plan-fields.module.css';
export default function PurchasePlanFields({ item, readOnly = false }: PurchasePlanFieldsProps) {
  if (readOnly) {
    return (
      <dl className={`purchasePlan ${styles.root} ${styles.details}`}>
        {item.note && (
          <div>
            <dt className="sitePlanL">Где планирую купить</dt>
            <dd>{item.note}</dd>
          </div>
        )}
        {item.price && (
          <div>
            <dt className="sitePlanL">Примерная цена</dt>
            <dd>{item.price}</dd>
          </div>
        )}
      </dl>
    );
  }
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
