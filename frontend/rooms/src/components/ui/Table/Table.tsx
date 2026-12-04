import type { ReactNode } from 'react'
import styles from './Table.module.scss'

export interface TableProps {
  compact?: boolean
  ariaLabel?: string
  children: ReactNode
}

/** Tableau responsive encapsulé dans un conteneur à défilement horizontal. */
export default function Table({ compact = false, ariaLabel, children }: TableProps) {
  const classes = [styles.table, compact ? styles.compact : ''].filter(Boolean).join(' ')
  return (
    <div className={styles.tableWrap}>
      <table className={classes} aria-label={ariaLabel}>
        {children}
      </table>
    </div>
  )
}
