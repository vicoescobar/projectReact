import type { ReactNode } from 'react'
import styles from './Toolbar.module.scss'

export interface ToolbarProps {
  children: ReactNode
}

/** Barre de filtres et d'actions alignés en bas. */
export default function Toolbar({ children }: ToolbarProps) {
  return <div className={styles.toolbar}>{children}</div>
}
