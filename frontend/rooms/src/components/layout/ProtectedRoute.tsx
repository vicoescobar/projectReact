import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { LoadingState } from '../ui/LoadingState'

export interface ProtectedRouteProps {
  children: ReactNode
  adminOnly?: boolean
}

/** Garde de route vérifiant l'authentification et optionnellement le rôle ADMIN. */
export default function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) return <LoadingState label="Vérification de la session…" />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />

  return <>{children}</>
}
