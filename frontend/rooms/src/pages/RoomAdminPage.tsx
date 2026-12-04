import { useEffect, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/layout'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Grid,
  Input,
  LoadingState,
  OccupancyRow,
  Row,
  Stack,
  Table,
} from '../components/ui'
import { roomsApi } from '../api'
import { EQUIPMENT_LABELS, EQUIPMENT_LIST } from '../constants/equipment'
import type { ApiError, OccupancyDto, RoomDto, RoomRequest } from '../types'

const EMPTY: RoomRequest = { name: '', floor: '', capacity: 6, equipment: [], active: true }
const pad = (n: number) => String(n).padStart(2, '0')
const firstOfMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`
}
const lastOfMonth = () => {
  const d = new Date()
  const l = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  return `${l.getFullYear()}-${pad(l.getMonth() + 1)}-${pad(l.getDate())}`
}

export default function RoomAdminPage() {
  const [rooms, setRooms] = useState<RoomDto[] | null>(null)
  const [occupancy, setOccupancy] = useState<OccupancyDto[] | null>(null)
  const [from, setFrom] = useState(firstOfMonth)
  const [to, setTo] = useState(lastOfMonth)
  const [form, setForm] = useState<RoomRequest>(EMPTY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    roomsApi
      .listRooms(undefined, undefined, true)
      .then(setRooms)
      .catch((e: ApiError) => setError(e))
  }, [reload])

  useEffect(() => {
    roomsApi
      .occupancy(from, to)
      .then(setOccupancy)
      .catch((e: ApiError) => setError(e))
  }, [from, to, reload])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      if (editingId) await roomsApi.updateRoom(editingId, form)
      else await roomsApi.createRoom(form)
      setForm(EMPTY)
      setEditingId(null)
      setReload((n) => n + 1)
    } catch (e) {
      setError(e as ApiError)
    }
  }

  return (
    <div>
      <PageHeader
        title="Administration des salles"
        description="Désactiver une salle annule ses réservations futures."
      />
      {error && (
        <Alert variant="error">
          {error.fields ? Object.values(error.fields).join(' · ') : error.message}
        </Alert>
      )}

      <Grid variant="twoColumns">
        <Card as="form" stack onSubmit={onSubmit}>
          <h2>{editingId ? 'Modifier la salle' : 'Nouvelle salle'}</h2>
          <Grid variant="twoColumns">
            <Input
              label="Nom"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              maxLength={80}
            />
            <Input
              label="Étage"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
              required
              maxLength={30}
            />
            <Input
              label="Capacité"
              type="number"
              min={1}
              max={200}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
            />
            <Checkbox
              label="Active"
              checked={form.active ?? true}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
          </Grid>
          <Row>
            {EQUIPMENT_LIST.map((k) => (
              <Checkbox
                key={k}
                label={EQUIPMENT_LABELS[k]}
                checked={form.equipment.includes(k)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    equipment: e.target.checked
                      ? [...form.equipment, k]
                      : form.equipment.filter((x) => x !== k),
                  })
                }
              />
            ))}
          </Row>
          <Row>
            <Button variant="primary" type="submit">
              {editingId ? 'Enregistrer' : 'Créer'}
            </Button>
            {editingId && (
              <Button
                variant="ghost"
                onClick={() => {
                  setEditingId(null)
                  setForm(EMPTY)
                }}
              >
                Annuler
              </Button>
            )}
          </Row>
        </Card>

        <Card>
          <h2>Salles</h2>
          {!rooms ? (
            <LoadingState />
          ) : (
            <Table compact ariaLabel="Salles">
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {r.name} {!r.active && <Badge variant="warning">désactivée</Badge>}
                    </td>
                    <td>{r.capacity} places</td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(r.id)
                          setForm({
                            name: r.name,
                            floor: r.floor,
                            capacity: r.capacity,
                            equipment: [...r.equipment],
                            active: r.active,
                          })
                        }}
                      >
                        Modifier
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </Grid>

      <Card topSpacing>
        <Row justify="between">
          <h2>Taux d'occupation</h2>
          <Row>
            <Input
              type="date"
              aria-label="Date de début"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <Input
              type="date"
              aria-label="Date de fin"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Row>
        </Row>
        {!occupancy ? (
          <LoadingState />
        ) : (
          <Stack gap="sm" topSpacing>
            {occupancy.map((o) => (
              <OccupancyRow
                key={o.roomId}
                roomName={o.roomName}
                rate={o.rate}
                bookedHours={o.bookedHours}
                availableHours={o.availableHours}
              />
            ))}
          </Stack>
        )}
      </Card>
    </div>
  )
}
