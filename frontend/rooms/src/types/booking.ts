export interface BookingDto {
  id: string
  roomId: string
  roomName: string
  userId: string
  userName: string
  title: string
  attendees: number
  start: string
  end: string
  mine: boolean
  canEdit: boolean
}

export interface BookingRequest {
  start: string
  end: string
  title: string
  attendees: number
}
