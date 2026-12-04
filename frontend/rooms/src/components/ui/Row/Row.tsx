import type { ReactNode } from 'react'
import styles from './Row.module.scss'

export type RowJustify = 'start' | 'between' | 'end'

export interface RowProps {
  justify?: RowJustify
  children: ReactNode
}

/** Disposition horizontale flexible avec retour à la ligne. */
export default function Row({ justify = 'start', children }: RowProps) {
  const classes = [styles.row, justify !== 'start' ? styles[justify] : ''].filter(Boolean).join(' ')
  return <div className={classes}>{children}</div>
}
