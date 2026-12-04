import type { ChangePasswordRequest, LoginRequest, TokenResponse, UserDto } from '../types'
import { apiRequest } from './client'

export const authApi = {
  login: (req: LoginRequest) =>
    apiRequest<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: req,
      skipAuth: true,
    }),

  refresh: (refreshToken: string) =>
    apiRequest<TokenResponse>('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      skipAuth: true,
    }),

  me: () => apiRequest<UserDto>('/api/auth/me'),

  changePassword: (req: ChangePasswordRequest) =>
    apiRequest<void>('/api/auth/me/password', {
      method: 'PUT',
      body: req,
    }),
}
