import { useEffect, useState } from 'react'
import { PageHeader } from '../components/layout'
import {
  Alert,
  Button,
  EmptyState,
  Grid,
  Input,
  LoadingState,
  RoomCard,
  Select,
  Toolbar,
} from '../components/ui'
import { roomsApi } from '../api'
import { EQUIPMENT_LABELS, EQUIPMENT_LIST } from '../constants/equipment'
import type { ApiError, Equipment, RoomDto } from '../types'

const equipmentOptions = [
  { value: '', label: 'Tous' },
  ...EQUIPMENT_LIST.map((key) => ({ value: key, label: EQUIPMENT_LABELS[key] })),
]

export default function RoomListPage() {
  const [equipment, setEquipment] = useState<Equipment | ''>('')
  const [minCapacity, setMinCapacity] = useState('')
  const [rooms, setRooms] = useState<RoomDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setRooms(null)
    setError(null)
    roomsApi
      .listRooms(equipment || undefined, minCapacity ? Number(minCapacity) : undefined)
      .then(setRooms)
      .catch((e: ApiError) => setError(e.message))
  }, [equipment, minCapacity])

  return (
    <div>
      <PageHeader
        title="Salles de réunion"
        description="Choisissez une salle pour voir son planning et réserver un créneau."
        actions={
          <Button to="/find" variant="primary">
            Trouver une salle libre
          </Button>
        }
      />

      <Toolbar>
        <Select
          label="Équipement"
          value={equipment}
          options={equipmentOptions}
          onChange={(e) => setEquipment(e.target.value as Equipment | '')}
        />
        <Input
          label="Places minimum"
          type="number"
          min={1}
          value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)}
        />
      </Toolbar>

      {error && <Alert variant="error">{error}</Alert>}
      {!rooms ? (
        <LoadingState />
      ) : rooms.length === 0 ? (
        <EmptyState>Aucune salle ne correspond à ces critères.</EmptyState>
      ) : (
        <Grid>
          {rooms.map((r) => (
            <RoomCard
              key={r.id}
              id={r.id}
              name={r.name}
              floor={r.floor}
              capacity={r.capacity}
              equipment={r.equipment}
            />
          ))}
        </Grid>
      )}
    </div>
  )
}
