import type { ReactNode } from 'react'
import styles from './AuthLayout.module.scss'

export interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  footerTitle?: string
  footerContent?: ReactNode
  footerNote?: string
}

/** Gabarit centré pour la page d'authentification et son bloc de comptes de démonstration. */
export default function AuthLayout({
  title,
  subtitle,
  children,
  footerTitle,
  footerContent,
  footerNote,
}: AuthLayoutProps) {
  return (
    <main className={styles.login}>
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
        {footerContent && (
          <div className={styles.demo}>
            {footerTitle && <h2>{footerTitle}</h2>}
            <div className={styles.demoBody}>{footerContent}</div>
            {footerNote && <p className={styles.demoNote}>{footerNote}</p>}
          </div>
        )}
      </section>
    </main>
  )
}
