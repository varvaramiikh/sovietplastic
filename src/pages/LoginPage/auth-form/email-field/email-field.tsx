import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type EmailFieldProps } from './email-field.logic';

export default function EmailField({ model: $v }: EmailFieldProps) {
  return (
    <>
      {$v?.showEmail && (
        <div className="formField">
          <label className="spFieldLabel2" htmlFor="f-email">
            Электронная почта
          </label>
          <TextInput
            className="spFieldFEmail"
            id="f-email"
            type="email"
            autoComplete="email"
            value={$v?.email}
            onChange={$v?.setEmail}
            placeholder="name@example.ru"
          />
        </div>
      )}
    </>
  );
}
