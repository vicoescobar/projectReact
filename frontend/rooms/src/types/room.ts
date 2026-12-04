export type Equipment = 'SCREEN' | 'VISIO' | 'WHITEBOARD'

export interface RoomDto {
  id: string
  name: string
  floor: string
  capacity: number
  equipment: Equipment[]
  active: boolean
}

export interface RoomRequest {
  name: string
  floor: string
  capacity: number
  equipment: Equipment[]
  active?: boolean
}

export interface OccupancyDto {
  roomId: string
  roomName: string
  bookedHours: number
  availableHours: number
  rate: number
}
