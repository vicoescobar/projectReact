import { Navigate, Route, Routes } from 'react-router'
import { Layout, ProtectedRoute, type NavItem } from './components/layout'
import { LoadingState } from './components/ui'
import { useAuth } from './context/AuthContext'
import FindRoomPage from './pages/FindRoomPage'
import LoginPage from './pages/LoginPage'
import MyBookingsPage from './pages/MyBookingsPage'
import RoomAdminPage from './pages/RoomAdminPage'
import RoomListPage from './pages/RoomListPage'
import RoomPlanningPage from './pages/RoomPlanningPage'
import UsersAdminPage from './pages/UsersAdminPage'

export default function App() {
  const { user, loading, logout } = useAuth()

  if (loading) {
    return <LoadingState label="Chargement de la session…" />
  }

  const navItems: NavItem[] = [
    { to: '/', label: 'Salles', end: true },
    { to: '/find', label: 'Trouver une salle' },
    { to: '/me', label: 'Mes réservations' },
    ...(user?.role === 'ADMIN'
      ? [
          { to: '/admin', label: 'Administration' },
          { to: '/users', label: 'Utilisateurs' },
        ]
      : []),
  ]

  return (
    <Layout user={user} navItems={navItems} onLogout={logout}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/" element={<ProtectedRoute><RoomListPage /></ProtectedRoute>} />
        <Route path="/rooms/:id" element={<ProtectedRoute><RoomPlanningPage /></ProtectedRoute>} />
        <Route path="/find" element={<ProtectedRoute><FindRoomPage /></ProtectedRoute>} />
        <Route path="/me" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><RoomAdminPage /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute adminOnly><UsersAdminPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}
