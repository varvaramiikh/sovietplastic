import Icon from '@/shared/ui/icon/icon';
import Modal from '@/shared/ui/modal/modal.tsx';
import TextInput from '@/shared/ui/text-input/text-input.tsx';
import Button from '@/shared/ui/button/button.tsx';
import type { PurchasePlanModalProps } from './purchase-plan-modal.logic';
import './purchase-plan-modal.module.css';
export default function PurchasePlanModal({ plan, compact }: PurchasePlanModalProps) {
  return (
    <Modal titleId="plan-title" compact={compact} onClose={plan?.skip}>
      {' '}
      <p className="purchasePlanModalText"
      >
        <Icon name="accountIcon5" aria-hidden="true" className="purchasePlanModalIcon iconSize16By16" />
        Добавлено в «Хочу купить»
      </p>
      <h2 className="purchasePlanModalPlanTitle"
        id="plan-title"
      >
        {plan?.title}
      </h2>
      <div className="purchasePlanModalGroup">
        <div className="siteMf">
          <label className="spMfLabel" htmlFor="plan-note">Где планирую купить</label>
          <TextInput className="spMfPlanNote"
            id="plan-note"
            maxLength={5000}
            disabled={plan?.saving}
            type="text"
            value={plan?.note}
            onChange={plan?.setNote}
            placeholder="Магазин, сайт, барахолка"
          />
        </div>
        <div className="siteMf">
          <label className="spMfLabel2" htmlFor="plan-price">Примерная цена</label>
          <div className="siteMfCur">
            <TextInput className="spMfCurPlanPrice"
              id="plan-price"
              disabled={plan?.saving}
              type="text"
              inputMode="numeric"
              value={plan?.price}
              onChange={plan?.setPrice}
              placeholder="0"
            />

          </div>
        </div>
      </div>
      {plan?.error && (
        <p className="purchasePlanModalText2" role="alert">
          {plan.error}
        </p>
      )}
      <div className="purchasePlanModalGroup4">
        {' '}
        <Button type="button" className="modalAction" disabled={plan?.saving} onClick={plan?.save}>
          {plan?.saving ? 'Сохранение…' : 'Сохранить'}
        </Button>{' '}
        <Button type="button" className="modalTextButton" disabled={plan?.saving} onClick={plan?.skip}>
          Заполню позже
        </Button>{' '}
      </div>
    </Modal>
  );
}
