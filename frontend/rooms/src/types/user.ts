import type { Role } from './auth'

export interface CreateUserRequest {
  email: string
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}
