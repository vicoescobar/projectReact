import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout'
import {
  Alert,
  Button,
  Card,
  CardMeta,
  CardTitle,
  EmptyState,
  Input,
  LoadingState,
  Row,
  Stack,
} from '../components/ui'
import { bookingsApi } from '../api'
import type { ApiError, BookingDto } from '../types'

const when = (b: BookingDto) =>
  `${new Date(b.start).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}, ` +
  `${new Date(b.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} – ` +
  new Date(b.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [attendees, setAttendees] = useState(1)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    bookingsApi
      .myBookings()
      .then(setBookings)
      .catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function save(b: BookingDto) {
    setError(null)
    try {
      await bookingsApi.updateBooking(b.id, { start: b.start, end: b.end, title, attendees })
      setEditing(null)
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  async function cancel(b: BookingDto) {
    if (!window.confirm(`Annuler la réservation « ${b.title} » ?`)) return
    try {
      await bookingsApi.cancelBooking(b.id)
      setReload((n) => n + 1)
    } catch (e) {
      setError((e as ApiError).message)
    }
  }

  return (
    <div>
      <PageHeader title="Mes réservations" description="Vos réservations à venir." />
      {error && <Alert variant="error">{error}</Alert>}
      {!bookings ? (
        <LoadingState />
      ) : bookings.length === 0 ? (
        <EmptyState>
          Aucune réservation à venir. <Link to="/find">Trouver une salle</Link>
        </EmptyState>
      ) : (
        <Stack>
          {bookings.map((b) => (
            <Card key={b.id} as="article">
              {editing === b.id ? (
                <Row>
                  <Input
                    aria-label="Objet de la réservation"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={120}
                  />
                  <Input
                    aria-label="Nombre de participants"
                    compactWidth
                    type="number"
                    min={1}
                    value={attendees}
                    onChange={(e) => setAttendees(Number(e.target.value))}
                  />
                  <Button variant="primary" size="sm" onClick={() => save(b)}>
                    Enregistrer
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>
                    Annuler
                  </Button>
                </Row>
              ) : (
                <Row justify="between">
                  <div>
                    <CardTitle>{b.title}</CardTitle>
                    <CardMeta>
                      <Link to={`/rooms/${b.roomId}`}>{b.roomName}</Link> · {when(b)} · {b.attendees} participant(s)
                    </CardMeta>
                  </div>
                  <Row>
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditing(b.id)
                        setTitle(b.title)
                        setAttendees(b.attendees)
                      }}
                    >
                      Modifier
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => cancel(b)}>
                      Annuler
                    </Button>
                  </Row>
                </Row>
              )}
            </Card>
          ))}
        </Stack>
      )}
    </div>
  )
}
