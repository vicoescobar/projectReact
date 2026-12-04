import styles from './ProgressBar.module.scss'

export type ProgressVariant = 'default' | 'success' | 'danger'

export interface ProgressBarProps {
  value: number
  max?: number
  variant?: ProgressVariant
  thick?: boolean
  ariaLabel?: string
}

/** Barre de progression native accessible sans style en ligne. */
export default function ProgressBar({
  value,
  max = 100,
  variant = 'default',
  thick = false,
  ariaLabel,
}: ProgressBarProps) {
  const classes = [
    styles.progress,
    variant !== 'default' ? styles[variant] : '',
    thick ? styles.thick : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <progress className={classes} value={value} max={max} aria-label={ariaLabel} />
}
