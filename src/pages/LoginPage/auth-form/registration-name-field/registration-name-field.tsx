import TextInput from '@/shared/ui/text-input/text-input.tsx';
import { type RegistrationNameFieldProps } from './registration-name-field.logic';
import styles from './registration-name-field.module.css';

export default function RegistrationNameField({ model: $v }: RegistrationNameFieldProps) {
  return (
    <>
      {$v?.isReg ? (
        <>
          <div className={styles.field}>
            <label className="spFieldLabel" htmlFor="f-name">
              Имя
            </label>
            <TextInput
              className="spFieldFName"
              id="f-name"
              type="text"
              autoComplete="name"
              value={$v?.name}
              onChange={$v?.setName}
              placeholder="Как к вам обращаться"
            />
          </div>
        </>
      ) : null}{' '}
    </>
  );
}
