import { createContext, useContext, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Layout, type NavItem } from './components/layout'
import { mockApi, type UserDto } from './mocks/api'
import FindRoomPage from './pages/FindRoomPage'
import LoginPage from './pages/LoginPage'
import MyBookingsPage from './pages/MyBookingsPage'
import RoomAdminPage from './pages/RoomAdminPage'
import RoomListPage from './pages/RoomListPage'
import RoomPlanningPage from './pages/RoomPlanningPage'

// Utilisateur connecté : gardé en mémoire (état React), jamais dans localStorage.
interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const [user, setUser] = useState<UserDto | null>(null)
  const logout = () => {
    mockApi.logout()
    setUser(null)
  }

  const navItems: NavItem[] = [
    { to: '/', label: 'Salles', end: true },
    { to: '/find', label: 'Trouver une salle' },
    { to: '/me', label: 'Mes réservations' },
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Administration' }] : []),
  ]

  return (
    <AuthContext.Provider value={{ user, login: setUser, logout }}>
      <BrowserRouter>
        <Layout user={user} navItems={navItems} onLogout={logout}>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={<RequireAuth><RoomListPage /></RequireAuth>} />
            <Route path="/rooms/:id" element={<RequireAuth><RoomPlanningPage /></RequireAuth>} />
            <Route path="/find" element={<RequireAuth><FindRoomPage /></RequireAuth>} />
            <Route path="/me" element={<RequireAuth><MyBookingsPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth admin><RoomAdminPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
