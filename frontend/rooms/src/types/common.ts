/** Format d'erreur unique renvoyé par l'API Spring Boot (ErrorResponse). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

/** Réponse paginée générique (PageResponse*). */
export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
