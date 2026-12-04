import type { FormEventHandler, ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Card.module.scss'

export interface CardProps {
  as?: 'div' | 'article' | 'section' | 'form'
  to?: string
  stack?: boolean
  topSpacing?: boolean
  sticky?: boolean
  title?: string
  meta?: ReactNode
  onSubmit?: FormEventHandler<HTMLFormElement>
  children?: ReactNode
}

/** Titre de carte stylisé. */
export function CardTitle({ children }: { children: ReactNode }) {
  return <div className={styles.title}>{children}</div>
}

/** Métadonnées secondaires de carte. */
export function CardMeta({ children }: { children: ReactNode }) {
  return <div className={styles.meta}>{children}</div>
}

/** Conteneur carte générique, optionnellement cliquable, formulaire ou sticky. */
export default function Card({
  as = 'div',
  to,
  stack = false,
  topSpacing = false,
  sticky = false,
  title,
  meta,
  onSubmit,
  children,
}: CardProps) {
  const classes = [
    styles.card,
    to ? styles.link : '',
    stack ? styles.stack : '',
    topSpacing ? styles.sectionSpacing : '',
    sticky ? styles.sticky : '',
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {title && <CardTitle>{title}</CardTitle>}
      {meta && <CardMeta>{meta}</CardMeta>}
      {children}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    )
  }

  if (as === 'form') {
    return (
      <form className={classes} onSubmit={onSubmit}>
        {content}
      </form>
    )
  }

  const Tag = as
  return <Tag className={classes}>{content}</Tag>
}
