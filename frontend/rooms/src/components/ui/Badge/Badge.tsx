import type { ReactNode } from 'react'
import styles from './Badge.module.scss'

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
}

/** Étiquette compacte de statut, rôle ou équipement. */
export default function Badge({ variant = 'neutral', children }: BadgeProps) {
  const classes = [styles.badge, variant !== 'neutral' ? styles[variant] : ''].filter(Boolean).join(' ')
  return <span className={classes}>{children}</span>
}
