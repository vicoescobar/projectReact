import type { ReactNode } from 'react'
import styles from './EmptyState.module.scss'

export interface EmptyStateProps {
  children: ReactNode
}

/** Encart centré pour indiquer une absence de résultats. */
export default function EmptyState({ children }: EmptyStateProps) {
  return <div className={styles.empty}>{children}</div>
}
