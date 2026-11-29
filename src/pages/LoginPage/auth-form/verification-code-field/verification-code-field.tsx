import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type VerificationCodeFieldProps } from './verification-code-field.logic';

export default function VerificationCodeField({ model: $v }: VerificationCodeFieldProps) {
  return (
    <>
      {$v?.codeStep && (
        <div className="formField">
          <label className="spFieldLabel5" htmlFor="f-code">
            Код из письма
          </label>
          <TextInput
            className="spFieldFCode"
            id="f-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={$v?.code}
            onChange={$v?.setCode}
          />
        </div>
      )}
    </>
  );
}
