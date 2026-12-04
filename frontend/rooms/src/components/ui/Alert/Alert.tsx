import type { ReactNode } from 'react'
import styles from './Alert.module.scss'

export type AlertVariant = 'error' | 'success' | 'info' | 'warning'

export interface AlertProps {
  variant?: AlertVariant
  topSpacing?: boolean
  children: ReactNode
}

/** Bannière de message d'état ou d'erreur accessible. */
export default function Alert({ variant = 'info', topSpacing = false, children }: AlertProps) {
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status'
  const classes = [styles.alert, styles[variant], topSpacing ? styles.sectionSpacing : ''].filter(Boolean).join(' ')
  return (
    <div className={classes} role={role}>
      {children}
    </div>
  )
}
