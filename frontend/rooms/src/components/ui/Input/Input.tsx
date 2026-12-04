import { useId, type InputHTMLAttributes } from 'react'
import styles from './Input.module.scss'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label?: string
  error?: string
  hint?: string
  compactWidth?: boolean
}

/** Champ de saisie accessible avec libellé, aide et message d'erreur. */
export default function Input({
  label,
  error,
  hint,
  compactWidth = false,
  id: providedId,
  ...rest
}: InputProps) {
  const generatedId = useId()
  const id = providedId ?? generatedId
  const messageId = error || hint ? `${id}-msg` : undefined

  if (!label) {
    return (
      <input
        id={id}
        className={compactWidth ? styles.compactWidth : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...rest}
      />
    )
  }

  return (
    <label htmlFor={id} className={styles.field}>
      <span>{label}</span>
      <input
        id={id}
        className={compactWidth ? styles.compactWidth : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...rest}
      />
      {error && (
        <span id={messageId} className={styles.error}>
          {error}
        </span>
      )}
      {!error && hint && (
        <span id={messageId} className={styles.hint}>
          {hint}
        </span>
      )}
    </label>
  )
}
