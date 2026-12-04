import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { PageHeader } from '../components/layout'
import {
  Alert,
  BackLink,
  Button,
  Card,
  Grid,
  Input,
  LoadingState,
  PlanningGrid,
  Row,
  Select,
  Text,
} from '../components/ui'
import { bookingsApi, roomsApi } from '../api'
import type { ApiError, BookingDto, RoomDto } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')
const toDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

/** Créneaux de 30 minutes de 8 h à 20 h, sous forme de minutes depuis minuit. */
const SLOTS = Array.from({ length: 24 }, (_, i) => 8 * 60 + i * 30)
const label = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

const DURATION_OPTIONS = [30, 60, 90, 120, 180, 240].map((d) => ({
  value: d,
  label: d >= 60 ? `${d / 60} h` : `${d} min`,
}))

function isoAt(date: string, minutes: number): string {
  const d = new Date(`${date}T00:00:00`)
  d.setMinutes(minutes)
  return d.toISOString()
}

export default function RoomPlanningPage() {
  const { id = '' } = useParams()
  const [date, setDate] = useState(() => toDate(new Date()))
  const [room, setRoom] = useState<RoomDto | null>(null)
  const [bookings, setBookings] = useState<BookingDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [start, setStart] = useState<number | null>(null)
  const [duration, setDuration] = useState(60)
  const [title, setTitle] = useState('')
  const [attendees, setAttendees] = useState(2)
  const [formError, setFormError] = useState<ApiError | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    roomsApi
      .listRooms(undefined, undefined, true)
      .then((all) => setRoom(all.find((r) => r.id === id) ?? null))
      .catch((e: ApiError) => setError(e.message))
  }, [id])

  useEffect(() => {
    setBookings(null)
    bookingsApi
      .dayBookings(id, date)
      .then(setBookings)
      .catch((e: ApiError) => setError(e.message))
  }, [id, date, reload])

  // occupation de chaque créneau de 30 minutes
  const taken = useMemo(() => {
    const map = new Map<number, BookingDto>()
    for (const b of bookings ?? []) {
      for (const m of SLOTS) {
        const slotStart = isoAt(date, m)
        const slotEnd = isoAt(date, m + 30)
        if (b.start < slotEnd && b.end > slotStart) map.set(m, b)
      }
    }
    return map
  }, [bookings, date])

  function shift(days: number) {
    const d = new Date(`${date}T12:00:00`)
    d.setDate(d.getDate() + days)
    setDate(toDate(d))
    setStart(null)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (start === null) return
    setFormError(null)
    try {
      const b = await bookingsApi.book(id, {
        start: isoAt(date, start),
        end: isoAt(date, start + duration),
        title,
        attendees,
      })
      setSuccess(`Salle réservée de ${hhmm(b.start)} à ${hhmm(b.end)}.`)
      setStart(null)
      setTitle('')
      setReload((n) => n + 1)
    } catch (e) {
      setFormError(e as ApiError)
    }
  }

  if (error) return <Alert variant="error">{error}</Alert>
  if (!room) return <LoadingState />

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div>
      <BackLink to="/" label="← Salles" />
      <PageHeader
        title={room.name}
        description={`${room.floor} · ${room.capacity} places${!room.active ? ' · salle désactivée' : ''}`}
        actions={
          <Row>
            <Button size="sm" onClick={() => shift(-1)}>
              ← Veille
            </Button>
            <Input
              type="date"
              aria-label="Date du planning"
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setStart(null)
              }}
            />
            <Button size="sm" onClick={() => shift(1)}>
              Lendemain →
            </Button>
          </Row>
        }
      />

      {success && <Alert variant="success">{success}</Alert>}

      <Grid variant="planning">
        <Card>
          <h2>Planning du {formattedDate}</h2>
          {!bookings ? (
            <LoadingState />
          ) : (
            <PlanningGrid
              slots={SLOTS}
              taken={taken}
              selectedStart={start}
              duration={duration}
              roomActive={room.active}
              onSelectSlot={(m) => {
                setStart(m)
                setSuccess(null)
              }}
            />
          )}
        </Card>

        <Card as="form" stack sticky onSubmit={onSubmit}>
          <h2>Réserver</h2>
          {start === null ? (
            <Text as="p" tone="muted">
              Cliquez sur un créneau libre pour commencer.
            </Text>
          ) : (
            <>
              <p>
                Début : <strong>{label(start)}</strong> — fin : <strong>{label(start + duration)}</strong>
              </p>
              {formError && (
                <Alert variant="error">
                  {formError.fields ? Object.values(formError.fields).join(' · ') : formError.message}
                </Alert>
              )}
              <Select
                label="Durée"
                value={duration}
                options={DURATION_OPTIONS}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
              <Input
                label="Objet"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={120}
              />
              <Input
                label={`Participants (max ${room.capacity})`}
                type="number"
                min={1}
                value={attendees}
                onChange={(e) => setAttendees(Number(e.target.value))}
              />
              <Row>
                <Button variant="primary" type="submit">
                  Réserver
                </Button>
                <Button variant="ghost" onClick={() => setStart(null)}>
                  Annuler
                </Button>
              </Row>
            </>
          )}
        </Card>
      </Grid>
    </div>
  )
}
