import type { ApiError, TokenResponse } from '../types'

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

const ACCESS_TOKEN_KEY = 'rooms.accessToken'
const REFRESH_TOKEN_KEY = 'rooms.refreshToken'

export const tokenStore = {
  getAccessToken: (): string | null => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (accessToken: string, refreshToken: string): void => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  },
  clear: (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}

type AuthListeners = {
  onTokensRefreshed?: (tokens: TokenResponse) => void
  onSessionExpired?: () => void
}

let authListeners: AuthListeners = {}

export function configureAuthListeners(listeners: AuthListeners): () => void {
  authListeners = listeners
  return () => {
    authListeners = {}
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: unknown
  query?: Record<string, string | number | boolean | string[] | undefined | null>
  skipAuth?: boolean
  _retried?: boolean
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const base = `${API_BASE_URL}${path}`
  if (!query) return base
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, item)
    } else {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

function fallbackError(status: number, path: string, message: string): ApiError {
  return {
    timestamp: new Date().toISOString(),
    status,
    code: status === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR',
    message,
    path,
  }
}

async function parseError(response: Response, path: string): Promise<ApiError> {
  try {
    const data = (await response.json()) as Partial<ApiError>
    if (data && typeof data.message === 'string') {
      return {
        timestamp: data.timestamp ?? new Date().toISOString(),
        status: data.status ?? response.status,
        code: data.code ?? 'HTTP_ERROR',
        message: data.message,
        path: data.path ?? path,
        ...(data.fields ? { fields: data.fields } : {}),
      }
    }
  } catch {
    // réponse non JSON
  }
  return fallbackError(response.status, path, response.statusText || 'Erreur HTTP')
}

type PendingWaiter = {
  resolve: (accessToken: string) => void
  reject: (error: ApiError) => void
}

let isRefreshing = false
let waitQueue: PendingWaiter[] = []

function flushQueue(error: ApiError | null, accessToken: string | null) {
  const pending = waitQueue
  waitQueue = []
  for (const waiter of pending) {
    if (error || !accessToken) waiter.reject(error ?? fallbackError(401, '/api/auth/refresh', 'Session expirée'))
    else waiter.resolve(accessToken)
  }
}

async function refreshSession(): Promise<string> {
  const refreshToken = tokenStore.getRefreshToken()
  if (!refreshToken) {
    const err = fallbackError(401, '/api/auth/refresh', 'Authentification requise')
    tokenStore.clear()
    authListeners.onSessionExpired?.()
    throw err
  }

  let response: Response
  try {
    response = await fetch(buildUrl('/api/auth/refresh'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    const err = fallbackError(0, '/api/auth/refresh', 'Impossible de joindre le serveur')
    tokenStore.clear()
    authListeners.onSessionExpired?.()
    throw err
  }

  if (!response.ok) {
    const err = await parseError(response, '/api/auth/refresh')
    tokenStore.clear()
    authListeners.onSessionExpired?.()
    throw err
  }

  const tokens = (await response.json()) as TokenResponse
  tokenStore.setTokens(tokens.accessToken, tokens.refreshToken)
  authListeners.onTokensRefreshed?.(tokens)
  return tokens.accessToken
}

/** Client HTTP centralisé avec ajout du JWT et intercepteur 401 (refresh + file d'attente). */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, skipAuth = false, _retried = false } = options
  const headers: Record<string, string> = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (!skipAuth) {
    const token = tokenStore.getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw fallbackError(0, path, 'Impossible de joindre le serveur')
  }

  if (response.status === 401 && !skipAuth && !_retried) {
    if (isRefreshing) {
      await new Promise<string>((resolve, reject) => {
        waitQueue.push({ resolve, reject })
      })
      return apiRequest<T>(path, { ...options, _retried: true })
    }

    isRefreshing = true
    try {
      const nextToken = await refreshSession()
      flushQueue(null, nextToken)
    } catch (err) {
      const apiErr = err as ApiError
      flushQueue(apiErr, null)
      throw apiErr
    } finally {
      isRefreshing = false
    }

    return apiRequest<T>(path, { ...options, _retried: true })
  }

  if (!response.ok) {
    throw await parseError(response, path)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}
