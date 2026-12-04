import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout'
import {
  Alert,
  Button,
  Card,
  CardMeta,
  CardTitle,
  CheckboxGroup,
  EmptyState,
  Grid,
  Input,
  Row,
  Section,
  Select,
  Stack,
} from '../components/ui'
import { bookingsApi, roomsApi } from '../api'
import { EQUIPMENT_LABELS, EQUIPMENT_LIST } from '../constants/equipment'
import type { ApiError, Equipment, RoomDto } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')

function tomorrow(): string {
  const d = new Date(Date.now() + 86_400_000)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const equipmentOptions = EQUIPMENT_LIST.map((value) => ({
  value,
  label: EQUIPMENT_LABELS[value],
}))

export default function FindRoomPage() {
  const [date, setDate] = useState(tomorrow)
  const [from, setFrom] = useState('10:00')
  const [to, setTo] = useState('11:00')
  const [attendees, setAttendees] = useState(4)
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [rooms, setRooms] = useState<RoomDto[] | null>(null)
  const [title, setTitle] = useState('Réunion')
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(false)
  const [booked, setBooked] = useState<string | null>(null)

  const start = () => new Date(`${date}T${from}:00`).toISOString()
  const end = () => new Date(`${date}T${to}:00`).toISOString()

  async function search(event?: FormEvent) {
    event?.preventDefault()
    setLoading(true)
    setError(null)
    setBooked(null)
    try {
      setRooms(await roomsApi.availableRooms(start(), end(), attendees, equipment))
    } catch (e) {
      setError(e as ApiError)
      setRooms(null)
    } finally {
      setLoading(false)
    }
  }

  async function bookRoom(room: RoomDto) {
    setError(null)
    try {
      await bookingsApi.book(room.id, { start: start(), end: end(), title, attendees })
      setBooked(room.name)
      setRooms((rooms ?? []).filter((r) => r.id !== room.id))
    } catch (e) {
      setError(e as ApiError)
    }
  }

  const times = Array.from({ length: 25 }, (_, i) => `${pad(8 + Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`)

  return (
    <Section narrow topSpacing={false}>
      <PageHeader
        title="Trouver une salle libre"
        description="Indiquez le créneau et vos besoins : seules les salles disponibles s'affichent."
      />

      <Card as="form" stack onSubmit={search}>
        <Grid variant="twoColumns">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <Input
            label="Participants"
            type="number"
            min={1}
            value={attendees}
            onChange={(e) => setAttendees(Number(e.target.value))}
          />
          <Select
            label="De"
            value={from}
            options={times.slice(0, -1).map((t) => ({ value: t, label: t }))}
            onChange={(e) => setFrom(e.target.value)}
          />
          <Select
            label="À"
            value={to}
            options={times.slice(1).map((t) => ({ value: t, label: t }))}
            onChange={(e) => setTo(e.target.value)}
          />
        </Grid>

        <CheckboxGroup
          legend="Équipements nécessaires"
          options={equipmentOptions}
          selected={equipment}
          onChange={setEquipment}
        />

        <Input
          label="Objet de la réunion"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
        />
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Recherche…' : 'Rechercher'}
        </Button>
      </Card>

      {error && (
        <Alert variant="error" topSpacing>
          {error.fields ? Object.values(error.fields).join(' · ') : error.message}
        </Alert>
      )}
      {booked && (
        <Alert variant="success" topSpacing>
          Salle {booked} réservée. <Link to="/me">Voir mes réservations</Link>
        </Alert>
      )}

      {rooms && (
        <Section title={`${rooms.length} salle(s) libre(s)`}>
          {rooms.length === 0 ? (
            <EmptyState>Aucune salle libre sur ce créneau : essayez un autre horaire.</EmptyState>
          ) : (
            <Stack>
              {rooms.map((r) => (
                <Card key={r.id} as="article">
                  <Row justify="between">
                    <div>
                      <CardTitle>{r.name}</CardTitle>
                      <CardMeta>
                        {r.floor} · {r.capacity} places ·{' '}
                        {r.equipment.map((e) => EQUIPMENT_LABELS[e]).join(', ') || 'sans équipement'}
                      </CardMeta>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => bookRoom(r)}>
                      Réserver
                    </Button>
                  </Row>
                </Card>
              ))}
            </Stack>
          )}
        </Section>
      )}
    </Section>
  )
}
