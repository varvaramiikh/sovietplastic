import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type ProfilePasswordFieldsProps } from './profile-password-fields.logic';
import './profile-password-fields.module.css';

export default function ProfilePasswordFields({ model: $v }: ProfilePasswordFieldsProps) {
  return (
    <>
      <div className="siteSep">
        <p className="siteFlabel spFlabelLayout">Пароль</p>
        <div className="spSepGroup">
          <div className="formField">
            <label className="spFieldLabelCurrentPassword" htmlFor="p-current-password">
              Текущий пароль
            </label>
            <TextInput
              className="spFieldCurrentPassword"
              id="p-current-password"
              type="password"
              autoComplete="current-password"
              value={$v?.currentPassword}
              onChange={$v?.setCurrentPassword}
            />
          </div>
          <div className="formField">
            <label className="spFieldLabel2" htmlFor="p-pass">
              Новый пароль
            </label>
            <TextInput
              className="spFieldPPass"
              id="p-pass"
              type="password"
              autoComplete="new-password"
              value={$v?.pass}
              onChange={$v?.setPass}
              placeholder="Оставьте пустым, чтобы не менять"
            />
          </div>
          <div className="formField">
            <label className="spFieldLabel3" htmlFor="p-pass2">
              Повторите пароль
            </label>
            <TextInput
              className="spFieldPPass2"
              id="p-pass2"
              type="password"
              autoComplete="new-password"
              value={$v?.pass2}
              onChange={$v?.setPass2}
            />
          </div>
        </div>
      </div>{' '}
    </>
  );
}
