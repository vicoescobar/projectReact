import type { ReactNode } from 'react'
import styles from './Grid.module.scss'

export type GridVariant = 'auto' | 'twoColumns' | 'planning'

export interface GridProps {
  variant?: GridVariant
  children: ReactNode
}

/** Grille responsive pour cartes, formulaires à 2 colonnes ou planning. */
export default function Grid({ variant = 'auto', children }: GridProps) {
  const className = variant === 'auto' ? styles.grid : styles[variant]
  return <div className={className}>{children}</div>
}
