import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type Equipment, type RoomDto } from '../mocks/api'

const EQUIPMENT_LABELS: Record<Equipment, string> = { SCREEN: 'Écran', VISIO: 'Visio', WHITEBOARD: 'Tableau blanc' }

export default function RoomListPage() {
  const [equipment, setEquipment] = useState<Equipment | ''>('')
  const [minCapacity, setMinCapacity] = useState('')
  const [rooms, setRooms] = useState<RoomDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setRooms(null)
    mockApi
      .listRooms(equipment || undefined, minCapacity ? Number(minCapacity) : undefined)
      .then(setRooms)
      .catch((e: ApiError) => setError(e.message))
  }, [equipment, minCapacity])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Salles de réunion</h1>
          <p>Choisissez une salle pour voir son planning et réserver un créneau.</p>
        </div>
        <Link to="/find" className="btn btn--primary">Trouver une salle libre</Link>
      </div>

      <div className="toolbar">
        <label className="field">
          <span>Équipement</span>
          <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment | '')}>
            <option value="">Tous</option>
            {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((k) => (
              <option key={k} value={k}>{EQUIPMENT_LABELS[k]}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Places minimum</span>
          <input type="number" min={1} value={minCapacity} onChange={(e) => setMinCapacity(e.target.value)} />
        </label>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {!rooms ? (
        <div className="loading">Chargement…</div>
      ) : rooms.length === 0 ? (
        <div className="empty">Aucune salle ne correspond à ces critères.</div>
      ) : (
        <div className="grid">
          {rooms.map((r) => (
            <Link key={r.id} to={`/rooms/${r.id}`} className="card card--link room-card">
              <div className="card__title">{r.name}</div>
              <div className="card__meta">{r.floor} · {r.capacity} places</div>
              <div className="row room-card__equipment">
                {r.equipment.length === 0 && <span className="muted small">Aucun équipement</span>}
                {r.equipment.map((e) => (
                  <span key={e} className="badge badge--info">{EQUIPMENT_LABELS[e]}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
