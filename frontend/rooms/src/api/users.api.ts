import type { CreateUserRequest, PageResponse, UpdateUserRequest, UserDto } from '../types'
import { apiRequest } from './client'

export interface ListUsersParams {
  page?: number
  size?: number
  search?: string
}

export const usersApi = {
  listUsers: (params: ListUsersParams = {}) =>
    apiRequest<PageResponse<UserDto>>('/api/users', {
      query: {
        page: params.page,
        size: params.size,
        search: params.search,
      },
    }),

  getUser: (id: string) => apiRequest<UserDto>(`/api/users/${id}`),

  createUser: (req: CreateUserRequest) =>
    apiRequest<UserDto>('/api/users', {
      method: 'POST',
      body: req,
    }),

  updateUser: (id: string, req: UpdateUserRequest) =>
    apiRequest<UserDto>(`/api/users/${id}`, {
      method: 'PUT',
      body: req,
    }),

  deleteUser: (id: string) =>
    apiRequest<void>(`/api/users/${id}`, {
      method: 'DELETE',
    }),
}
