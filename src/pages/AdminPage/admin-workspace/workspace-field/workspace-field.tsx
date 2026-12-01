import type { WorkspaceFieldProps } from './workspace-field.logic';
import styles from './workspace-field.module.css';

export default function Field({ title, children }: WorkspaceFieldProps) {
  return (
    <label className={styles.field}>
      <span className="awFieldLabel">{title}</span>
      {children}
    </label>
  );
}
