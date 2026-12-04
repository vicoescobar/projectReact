import { useId, type InputHTMLAttributes } from 'react'
import styles from './Checkbox.module.scss'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  label: string
}

/** Case à cocher alignée en ligne avec son libellé accessible. */
export default function Checkbox({ label, id: providedId, ...rest }: CheckboxProps) {
  const generatedId = useId()
  const id = providedId ?? generatedId

  return (
    <label htmlFor={id} className={styles.inline}>
      <input id={id} type="checkbox" {...rest} />
      {label}
    </label>
  )
}
