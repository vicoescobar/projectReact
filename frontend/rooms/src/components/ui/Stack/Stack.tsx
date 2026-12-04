import type { FormEventHandler, ReactNode } from 'react'
import styles from './Stack.module.scss'

export interface StackProps {
  as?: 'div' | 'form'
  gap?: 'md' | 'sm'
  topSpacing?: boolean
  onSubmit?: FormEventHandler<HTMLFormElement>
  children: ReactNode
}

/** Empilement vertical avec espacement homogène. */
export default function Stack({
  as = 'div',
  gap = 'md',
  topSpacing = false,
  onSubmit,
  children,
}: StackProps) {
  const classes = [
    styles.stack,
    gap === 'sm' ? styles.small : '',
    topSpacing ? styles.sectionSpacing : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (as === 'form') {
    return (
      <form className={classes} onSubmit={onSubmit}>
        {children}
      </form>
    )
  }

  return <div className={classes}>{children}</div>
}
