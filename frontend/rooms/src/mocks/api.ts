// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

// ---------- types communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return { accessToken: `mock-access-${u.id}`, refreshToken: `mock-refresh-${u.id}`, expiresIn: 900, user: toUserDto(u) }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

const authApi = { login, me, logout, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound; void forbidden; void conflict; void invalid; void paginate; void nowIso; void todayIso
void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { bookings, rooms, type BookingRecord, type Equipment, type RoomRecord } from './data'

export type { Equipment } from './data'

export interface RoomRequest {
  name: string
  floor: string
  capacity: number
  equipment: Equipment[]
  active?: boolean
}

export type RoomDto = RoomRecord

export interface BookingRequest {
  start: string
  end: string
  title: string
  attendees: number
}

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

export interface OccupancyDto {
  roomId: string
  roomName: string
  bookedHours: number
  availableHours: number
  rate: number
}

const OPENING = 8
const CLOSING = 20
const MAX_MINUTES = 240
const MAX_DAYS_AHEAD = 30

// ---------- règles (identiques au RoomService du backend) ----------

function findRoom(id: string): RoomRecord {
  return rooms.find((r) => r.id === id) ?? notFound('Salle')
}

function findBooking(id: string): BookingRecord {
  return bookings.find((b) => b.id === id) ?? notFound('Réservation')
}

const overlaps = (b: BookingRecord, start: string, end: string) => b.start < end && b.end > start

function checkSlot(start: string, end: string) {
  const s = new Date(start)
  const e = new Date(end)
  const fields: Record<string, string> = {}
  const aligned = (d: Date) => d.getSeconds() === 0 && d.getMilliseconds() === 0 && d.getMinutes() % 30 === 0
  if (Number.isNaN(s.getTime())) fields.start = 'est obligatoire'
  if (Number.isNaN(e.getTime())) fields.end = 'est obligatoire'
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
  if (!aligned(s)) fields.start = 'doit être aligné sur 30 minutes'
  if (!aligned(e)) fields.end = 'doit être aligné sur 30 minutes'
  if (e <= s) fields.end = 'doit être postérieur au début'
  else if (s.toDateString() !== e.toDateString()) fields.end = 'doit être le même jour que le début'
  else if ((e.getTime() - s.getTime()) / 60000 > MAX_MINUTES) fields.end = '4 heures maximum'
  const endHour = e.getHours() + e.getMinutes() / 60
  if (s.getHours() < OPENING || endHour > CLOSING) fields.start = 'le créneau doit être compris entre 8 h et 20 h'
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
}

function applyBooking(room: RoomRecord, b: BookingRecord, req: BookingRequest, excludedId: string | null) {
  if (!req.title.trim()) invalid('title', 'ne doit pas être vide')
  if (!(req.attendees >= 1)) invalid('attendees', 'doit être supérieur ou égal à 1')
  if (!room.active) conflict('ROOM_INACTIVE', "Cette salle n'est plus réservable")
  checkSlot(req.start, req.end)
  const now = Date.now()
  const start = new Date(req.start).getTime()
  if (start <= now || start > now + MAX_DAYS_AHEAD * 86_400_000)
    conflict('BOOKING_OUT_OF_RANGE', `Une réservation commence dans le futur et au plus ${MAX_DAYS_AHEAD} jours à l'avance`)
  if (req.attendees > room.capacity) conflict('CAPACITY_EXCEEDED', `La salle n'a que ${room.capacity} places`)
  const startIso = new Date(req.start).toISOString()
  const endIso = new Date(req.end).toISOString()
  if (bookings.some((o) => o.roomId === room.id && o.id !== excludedId && overlaps(o, startIso, endIso)))
    conflict('ROOM_ALREADY_BOOKED', 'La salle est déjà réservée sur ce créneau')
  Object.assign(b, { start: startIso, end: endIso, title: req.title.trim(), attendees: req.attendees })
}

function toDto(b: BookingRecord): BookingDto {
  const me = currentUser()
  return { ...b, roomName: findRoom(b.roomId).name, userName: nameOf(b.userId), mine: b.userId === me.id, canEdit: isAdmin(me) || b.userId === me.id }
}

function validateRoom(req: RoomRequest) {
  const fields: Record<string, string> = {}
  if (!req.name.trim()) fields.name = 'ne doit pas être vide'
  if (!req.floor.trim()) fields.floor = 'ne doit pas être vide'
  if (!(req.capacity >= 1 && req.capacity <= 200)) fields.capacity = 'doit être compris entre 1 et 200'
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
}

// ---------- endpoints ----------

/** GET /api/rooms?equipment=&minCapacity=&includeInactive= */
function listRooms(equipment?: Equipment, minCapacity?: number, includeInactive = false): Promise<RoomDto[]> {
  return call('/api/rooms', () => {
    currentUser()
    return rooms
      .filter((r) => includeInactive || r.active)
      .filter((r) => !equipment || r.equipment.includes(equipment))
      .filter((r) => !minCapacity || r.capacity >= minCapacity)
      .sort((a, b) => a.name.localeCompare(b.name))
  })
}

/** POST /api/rooms — ADMIN, nom unique */
function createRoom(req: RoomRequest): Promise<RoomDto> {
  return call('/api/rooms', () => {
    requireAdmin()
    validateRoom(req)
    if (rooms.some((r) => r.name.toLowerCase() === req.name.trim().toLowerCase())) conflict('ROOM_NAME_EXISTS', 'Une salle porte déjà ce nom')
    const room: RoomRecord = { id: uuid(), name: req.name.trim(), floor: req.floor.trim(), capacity: req.capacity, equipment: [...req.equipment], active: req.active ?? true }
    rooms.push(room)
    return room
  })
}

/** PUT /api/rooms/{id} — ADMIN ; désactiver annule les réservations futures */
function updateRoom(id: string, req: RoomRequest): Promise<RoomDto> {
  return call(`/api/rooms/${id}`, () => {
    requireAdmin()
    validateRoom(req)
    const room = findRoom(id)
    if (rooms.some((r) => r.id !== id && r.name.toLowerCase() === req.name.trim().toLowerCase())) conflict('ROOM_NAME_EXISTS', 'Une salle porte déjà ce nom')
    const wasActive = room.active
    Object.assign(room, { name: req.name.trim(), floor: req.floor.trim(), capacity: req.capacity, equipment: [...req.equipment], active: req.active ?? true })
    if (wasActive && !room.active) {
      const now = nowIso()
      for (let i = bookings.length - 1; i >= 0; i--) if (bookings[i].roomId === id && bookings[i].start > now) bookings.splice(i, 1)
    }
    return room
  })
}

/** GET /api/rooms/{id}/bookings?date= */
function dayBookings(roomId: string, date: string): Promise<BookingDto[]> {
  return call(`/api/rooms/${roomId}/bookings`, () => {
    currentUser()
    findRoom(roomId)
    const start = new Date(`${date}T00:00:00`).toISOString()
    const end = new Date(`${addDays(date, 1)}T00:00:00`).toISOString()
    return bookings.filter((b) => b.roomId === roomId && overlaps(b, start, end)).sort((a, b) => a.start.localeCompare(b.start)).map(toDto)
  })
}

/** GET /api/rooms/available?start=&end=&attendees=&equipment= */
function availableRooms(start: string, end: string, attendees?: number, equipment: Equipment[] = []): Promise<RoomDto[]> {
  return call('/api/rooms/available', () => {
    currentUser()
    checkSlot(start, end)
    const s = new Date(start).toISOString()
    const e = new Date(end).toISOString()
    return rooms
      .filter((r) => r.active)
      .filter((r) => !attendees || r.capacity >= attendees)
      .filter((r) => equipment.every((x) => r.equipment.includes(x)))
      .filter((r) => !bookings.some((b) => b.roomId === r.id && overlaps(b, s, e)))
      .sort((a, b) => a.name.localeCompare(b.name))
  })
}

/** POST /api/rooms/{id}/bookings — pas de chevauchement (409 ROOM_ALREADY_BOOKED) */
function book(roomId: string, req: BookingRequest): Promise<BookingDto> {
  return call(`/api/rooms/${roomId}/bookings`, () => {
    const me = currentUser()
    const room = findRoom(roomId)
    const b: BookingRecord = { id: uuid(), roomId, userId: me.id, title: '', attendees: 0, start: '', end: '' }
    applyBooking(room, b, req, null)
    bookings.push(b)
    return toDto(b)
  })
}

/** PUT /api/rooms/bookings/{bookingId} — auteur ou ADMIN */
function updateBooking(id: string, req: BookingRequest): Promise<BookingDto> {
  return call(`/api/rooms/bookings/${id}`, () => {
    const me = currentUser()
    const b = findBooking(id)
    if (!isAdmin(me) && b.userId !== me.id) forbidden('Action réservée au propriétaire ou à un administrateur')
    const copy = { ...b }
    applyBooking(findRoom(b.roomId), copy, req, b.id)
    Object.assign(b, copy)
    return toDto(b)
  })
}

/** DELETE /api/rooms/bookings/{bookingId} — auteur ou ADMIN */
function cancelBooking(id: string): Promise<void> {
  return call(`/api/rooms/bookings/${id}`, () => {
    const me = currentUser()
    const b = findBooking(id)
    if (!isAdmin(me) && b.userId !== me.id) forbidden('Action réservée au propriétaire ou à un administrateur')
    bookings.splice(bookings.indexOf(b), 1)
  })
}

/** GET /api/rooms/me/bookings */
function myBookings(): Promise<BookingDto[]> {
  return call('/api/rooms/me/bookings', () => {
    const me = currentUser()
    const now = nowIso()
    return bookings.filter((b) => b.userId === me.id && b.end > now).sort((a, b) => a.start.localeCompare(b.start)).map(toDto)
  })
}

/** GET /api/rooms/admin/occupancy?from=&to= — ADMIN, 12 h d'ouverture par jour ouvré */
function occupancy(from: string, to: string): Promise<OccupancyDto[]> {
  return call('/api/rooms/admin/occupancy', () => {
    requireAdmin()
    if (to < from) invalid('to', 'doit être postérieur ou égal à from')
    let workingDays = 0
    for (let d = from; d <= to; d = addDays(d, 1)) {
      const day = new Date(`${d}T12:00:00`).getDay()
      if (day !== 0 && day !== 6) workingDays++
    }
    const available = workingDays * (CLOSING - OPENING)
    const start = new Date(`${from}T00:00:00`).toISOString()
    const end = new Date(`${addDays(to, 1)}T00:00:00`).toISOString()
    return [...rooms].sort((a, b) => a.name.localeCompare(b.name)).map((r) => {
      const hours = bookings.filter((b) => b.roomId === r.id && overlaps(b, start, end)).reduce((s, b) => s + (new Date(b.end).getTime() - new Date(b.start).getTime()) / 3_600_000, 0)
      return { roomId: r.id, roomName: r.name, bookedHours: hours, availableHours: available, rate: available === 0 ? 0 : Math.round((hours * 100) / available) }
    })
  })
}

export const mockApi = { ...authApi, listRooms, createRoom, updateRoom, dayBookings, availableRooms, book, updateBooking, cancelBooking, myBookings, occupancy }
