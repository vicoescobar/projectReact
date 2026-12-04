import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import styles from './Layout.module.scss'

export interface NavItem {
  to: string
  label: string
  end?: boolean
}

export interface LayoutUser {
  displayName: string
  role: 'ADMIN' | 'USER'
}

export interface LayoutProps {
  brand?: string
  user: LayoutUser | null
  navItems: NavItem[]
  onLogout: () => void
  children: ReactNode
}

/** Gabarit principal avec barre de navigation sticky et zone de contenu centrée. */
export default function Layout({
  brand = 'Réservation de salles',
  user,
  navItems,
  onLogout,
  children,
}: LayoutProps) {
  if (!user) return <>{children}</>

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>{brand}</div>
        <nav className={styles.nav} aria-label="Navigation principale">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? styles.active : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.user}>
          <span className={styles.userName}>{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
          <Button variant="ghost" size="sm" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
