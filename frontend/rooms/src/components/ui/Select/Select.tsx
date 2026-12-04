import { useId, type ReactNode, type SelectHTMLAttributes } from 'react'
import styles from './Select.module.scss'

export interface SelectOption {
  value: string | number
  label: string
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  label: string
  options?: SelectOption[]
  error?: string
  hint?: string
  children?: ReactNode
}

/** Liste déroulante accessible avec libellé et gestion d'erreur. */
export default function Select({
  label,
  options,
  error,
  hint,
  id: providedId,
  children,
  ...rest
}: SelectProps) {
  const generatedId = useId()
  const id = providedId ?? generatedId
  const messageId = error || hint ? `${id}-msg` : undefined

  return (
    <label htmlFor={id} className={styles.field}>
      <span>{label}</span>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...rest}
      >
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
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
