import type { ReactNode } from 'react'
import styles from './Section.module.scss'

export interface SectionProps {
  title?: string
  narrow?: boolean
  topSpacing?: boolean
  children: ReactNode
}

/** Conteneur de section avec espacement vertical ou largeur centrée. */
export default function Section({
  title,
  narrow = false,
  topSpacing = true,
  children,
}: SectionProps) {
  const classes = [topSpacing ? styles.section : '', narrow ? styles.narrow : ''].filter(Boolean).join(' ')
  return (
    <section className={classes || undefined}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  )
}
