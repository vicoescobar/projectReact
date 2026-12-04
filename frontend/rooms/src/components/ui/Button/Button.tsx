import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.scss'

export type ButtonVariant = 'default' | 'primary' | 'danger' | 'ghost'
export type ButtonSize = 'md' | 'sm'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant
  size?: ButtonSize
  to?: string
  children: ReactNode
}

/** Bouton d'action ou lien stylisé en bouton (React Router). */
export default function Button({
  variant = 'default',
  size = 'md',
  to,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    styles.btn,
    variant !== 'default' ? styles[variant] : '',
    size === 'sm' ? styles.small : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}
