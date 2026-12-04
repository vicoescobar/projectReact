import type { Equipment, OccupancyDto, RoomDto, RoomRequest } from '../types'
import { apiRequest } from './client'

export const roomsApi = {
  listRooms: (equipment?: Equipment, minCapacity?: number, includeInactive = false) =>
    apiRequest<RoomDto[]>('/api/rooms', {
      query: {
        equipment,
        minCapacity,
        includeInactive,
      },
    }),

  createRoom: (req: RoomRequest) =>
    apiRequest<RoomDto>('/api/rooms', {
      method: 'POST',
      body: req,
    }),

  updateRoom: (id: string, req: RoomRequest) =>
    apiRequest<RoomDto>(`/api/rooms/${id}`, {
      method: 'PUT',
      body: req,
    }),

  availableRooms: (start: string, end: string, attendees?: number, equipment: Equipment[] = []) =>
    apiRequest<RoomDto[]>('/api/rooms/available', {
      query: {
        start,
        end,
        attendees,
        equipment,
      },
    }),

  occupancy: (from?: string, to?: string) =>
    apiRequest<OccupancyDto[]>('/api/rooms/admin/occupancy', {
      query: { from, to },
    }),
}
