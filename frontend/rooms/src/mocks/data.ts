// Données de démonstration, chargées en mémoire au démarrage de l'application.
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  { id: 'u-admin', email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN', enabled: true },
  { id: 'u-alice', email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER', enabled: true, note: 'a 2 réservations' },
  { id: 'u-bob', email: 'bob@example.com', password: 'bob123', displayName: 'Bob Durand', role: 'USER', enabled: true },
  { id: 'u-chloe', email: 'chloe@example.com', password: 'chloe123', displayName: 'Chloé Petit', role: 'USER', enabled: true },
]

// ---------- Réservation de salles ----------

export type Equipment = 'SCREEN' | 'VISIO' | 'WHITEBOARD'

export interface RoomRecord {
  id: string
  name: string
  floor: string
  capacity: number
  equipment: Equipment[]
  active: boolean
}

export interface BookingRecord {
  id: string
  roomId: string
  userId: string
  title: string
  attendees: number
  start: string
  end: string
}

export const rooms: RoomRecord[] = [
  { id: 'r-turing', name: 'Turing', floor: '2e étage', capacity: 6, equipment: ['SCREEN', 'WHITEBOARD'], active: true },
  { id: 'r-lovelace', name: 'Lovelace', floor: '2e étage', capacity: 12, equipment: ['SCREEN', 'VISIO'], active: true },
  { id: 'r-hopper', name: 'Hopper', floor: '1er étage', capacity: 4, equipment: ['VISIO'], active: true },
  { id: 'r-curie', name: 'Curie', floor: 'Rez-de-chaussée', capacity: 20, equipment: ['SCREEN', 'VISIO', 'WHITEBOARD'], active: true },
  { id: 'r-babbage', name: 'Babbage', floor: 'Sous-sol', capacity: 8, equipment: [], active: false },
]

/** Date locale à J+offset, à l'heure indiquée (le navigateur est supposé à l'heure de Paris). */
function at(offset: number, hour: number, minute = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

export const bookings: BookingRecord[] = [
  { id: 'b-1', roomId: 'r-turing', userId: 'u-alice', title: 'Point d\'équipe', attendees: 5, start: at(1, 9), end: at(1, 10) },
  { id: 'b-2', roomId: 'r-turing', userId: 'u-bob', title: 'Entretien candidat', attendees: 3, start: at(1, 14), end: at(1, 15, 30) },
  { id: 'b-3', roomId: 'r-lovelace', userId: 'u-chloe', title: 'Démo client', attendees: 10, start: at(1, 10), end: at(1, 12) },
  { id: 'b-4', roomId: 'r-curie', userId: 'u-alice', title: 'Réunion mensuelle', attendees: 18, start: at(2, 16), end: at(2, 18) },
  { id: 'b-5', roomId: 'r-hopper', userId: 'u-bob', title: 'Visio partenaire', attendees: 2, start: at(0, 17), end: at(0, 18) },
]
