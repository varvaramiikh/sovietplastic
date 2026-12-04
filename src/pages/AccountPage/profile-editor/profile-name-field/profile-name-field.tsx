import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type ProfileNameFieldProps } from './profile-name-field.logic';
import './profile-name-field.module.css';

export default function ProfileNameField({ model: $v }: ProfileNameFieldProps) {
  return (
    <>
      <div className="spDrawerGroup3">
        <div className="formField">
          <label className="spFieldLabel" htmlFor="p-name">
            Как к вам обращаться?
          </label>
          <TextInput
            className="spFieldPName"
            id="p-name"
            maxLength={100}
            type="text"
            autoComplete="name"
            value={$v?.draft?.name}
            onChange={$v?.setName}
          />
        </div>
      </div>
    </>
  );
}
