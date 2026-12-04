import type { BookingDto, BookingRequest } from '../types'
import { apiRequest } from './client'

export const bookingsApi = {
  dayBookings: (roomId: string, date?: string) =>
    apiRequest<BookingDto[]>(`/api/rooms/${roomId}/bookings`, {
      query: { date },
    }),

  book: (roomId: string, req: BookingRequest) =>
    apiRequest<BookingDto>(`/api/rooms/${roomId}/bookings`, {
      method: 'POST',
      body: req,
    }),

  updateBooking: (bookingId: string, req: BookingRequest) =>
    apiRequest<BookingDto>(`/api/rooms/bookings/${bookingId}`, {
      method: 'PUT',
      body: req,
    }),

  cancelBooking: (bookingId: string) =>
    apiRequest<void>(`/api/rooms/bookings/${bookingId}`, {
      method: 'DELETE',
    }),

  myBookings: () => apiRequest<BookingDto[]>('/api/rooms/me/bookings'),
}
