import { Checkbox } from '../Checkbox'
import styles from './CheckboxGroup.module.scss'

export interface CheckboxOption<T extends string = string> {
  value: T
  label: string
}

export interface CheckboxGroupProps<T extends string = string> {
  legend: string
  options: CheckboxOption<T>[]
  selected: T[]
  onChange: (next: T[]) => void
  disabled?: boolean
}

/** Groupe de cases à cocher encadré par un fieldset/legend accessible. */
export default function CheckboxGroup<T extends string = string>({
  legend,
  options,
  selected,
  onChange,
  disabled = false,
}: CheckboxGroupProps<T>) {
  function toggle(value: T, checked: boolean) {
    if (checked) onChange([...selected, value])
    else onChange(selected.filter((item) => item !== value))
  }

  return (
    <fieldset className={styles.fieldset}>
      <legend>{legend}</legend>
      {options.map((opt) => (
        <Checkbox
          key={opt.value}
          label={opt.label}
          checked={selected.includes(opt.value)}
          disabled={disabled}
          onChange={(e) => toggle(opt.value, e.target.checked)}
        />
      ))}
    </fieldset>
  )
}
