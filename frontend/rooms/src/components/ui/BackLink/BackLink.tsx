import { Link } from 'react-router'
import styles from './BackLink.module.scss'

export interface BackLinkProps {
  to: string
  label: string
}

/** Lien de retour vers une page parente. */
export default function BackLink({ to, label }: BackLinkProps) {
  return (
    <Link to={to} className={styles.backLink}>
      {label}
    </Link>
  )
}
