import { useId } from 'react';
import styles from './TextInput.module.css';

export default function TextInput({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  name,
  autoComplete,
  disabled,
  multiline = false,
  rows = 3,
}) {
  const generatedId = useId();
  const inputId = name ? `${name}-input` : generatedId;
  const errorId = `${inputId}-error`;

  const fieldProps = {
    id: inputId,
    name,
    placeholder,
    value,
    onChange,
    disabled,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    className: `${styles.input} ${error ? styles.inputError : ''}`,
  };

  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      {multiline ? (
        <textarea {...fieldProps} rows={rows} className={`${styles.input} ${styles.textarea} ${error ? styles.inputError : ''}`} />
      ) : (
        <input {...fieldProps} type={type} autoComplete={autoComplete} />
      )}

      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
