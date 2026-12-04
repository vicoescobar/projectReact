import type { ReactNode } from 'react'
import styles from './Text.module.scss'

export type TextTone = 'default' | 'muted' | 'danger' | 'success'
export type TextSize = 'md' | 'sm'

export interface TextProps {
  as?: 'p' | 'span' | 'div'
  tone?: TextTone
  size?: TextSize
  strong?: boolean
  nowrap?: boolean
  numeric?: boolean
  children: ReactNode
}

/** Composant typographique utilitaire (ton, taille, alignement numérique). */
export default function Text({
  as: Component = 'span',
  tone = 'default',
  size = 'md',
  strong = false,
  nowrap = false,
  numeric = false,
  children,
}: TextProps) {
  const classes = [
    tone !== 'default' ? styles[tone] : '',
    size === 'sm' ? styles.small : '',
    strong ? styles.strong : '',
    nowrap ? styles.nowrap : '',
    numeric ? styles.num : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <Component className={classes || undefined}>{children}</Component>
}
