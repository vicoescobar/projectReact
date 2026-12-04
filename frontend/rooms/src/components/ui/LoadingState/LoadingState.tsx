import styles from './LoadingState.module.scss'

export interface LoadingStateProps {
  label?: string
}

/** Indicateur de chargement accessible. */
export default function LoadingState({ label = 'Chargement…' }: LoadingStateProps) {
  return (
    <div className={styles.loading} role="status" aria-live="polite">
      {label}
    </div>
  )
}
