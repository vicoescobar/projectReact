import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router'
import { authApi, configureAuthListeners, tokenStore } from '../api'
import type { UserDto } from '../types'

interface AuthContextValue {
  user: UserDto | null
  loading: boolean
  login: (email: string, password: string) => Promise<UserDto>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error('AuthProvider manquant')
  },
  logout: () => undefined,
})

/** Fournisseur d'authentification gérant session JWT, restauration et expiration. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<UserDto | null>(null)
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(tokenStore.getAccessToken() || tokenStore.getRefreshToken()),
  )

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    navigate('/login', { replace: true })
  }, [navigate])

  useEffect(() => {
    return configureAuthListeners({
      onTokensRefreshed: (tokens) => setUser(tokens.user),
      onSessionExpired: () => {
        setUser(null)
        navigate('/login', { replace: true })
      },
    })
  }, [navigate])

  useEffect(() => {
    if (!tokenStore.getAccessToken() && !tokenStore.getRefreshToken()) {
      setLoading(false)
      return
    }
    let cancelled = false
    authApi
      .me()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch(() => {
        if (!cancelled) {
          tokenStore.clear()
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<UserDto> => {
    const tokens = await authApi.login({ email, password })
    tokenStore.setTokens(tokens.accessToken, tokens.refreshToken)
    setUser(tokens.user)
    return tokens.user
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
