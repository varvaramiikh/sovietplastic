import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type PasswordFieldsProps } from './password-fields.logic';

export default function PasswordFields({ model: $v }: PasswordFieldsProps) {
  return (
    <>
      {$v?.showPassword ? (
        <>
          <div className="formField">
            <label className="spFieldLabel3" htmlFor="f-pass">
              Пароль
            </label>
            <TextInput
              className="spFieldFPass"
              id="f-pass"
              type="password"
              autoComplete={$v?.passAuto}
              value={$v?.pass}
              onChange={$v?.setPass}
              placeholder={$v?.passHint}
            />
          </div>{' '}
        </>
      ) : null}
      {$v?.confirmPassword ? (
        <>
          <div className="formField">
            <label className="spFieldLabel4" htmlFor="f-pass2">
              Повторите пароль
            </label>
            <TextInput
              className="spFieldFPass2"
              id="f-pass2"
              type="password"
              autoComplete="new-password"
              value={$v?.pass2}
              onChange={$v?.setPass2}
            />
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
