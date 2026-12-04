import { useEffect, useState, type FormEvent } from 'react'
import { mockApi, type ApiError, type Equipment, type OccupancyDto, type RoomDto, type RoomRequest } from '../mocks/api'

const EQUIPMENT_LABELS: Record<Equipment, string> = { SCREEN: 'Écran', VISIO: 'Visio', WHITEBOARD: 'Tableau blanc' }
const EMPTY: RoomRequest = { name: '', floor: '', capacity: 6, equipment: [], active: true }
const pad = (n: number) => String(n).padStart(2, '0')
const firstOfMonth = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01` }
const lastOfMonth = () => { const d = new Date(); const l = new Date(d.getFullYear(), d.getMonth() + 1, 0); return `${l.getFullYear()}-${pad(l.getMonth() + 1)}-${pad(l.getDate())}` }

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
    mockApi.listRooms(undefined, undefined, true).then(setRooms).catch((e: ApiError) => setError(e))
  }, [reload])

  useEffect(() => {
    mockApi.occupancy(from, to).then(setOccupancy).catch((e: ApiError) => setError(e))
  }, [from, to, reload])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      if (editingId) await mockApi.updateRoom(editingId, form)
      else await mockApi.createRoom(form)
      setForm(EMPTY)
      setEditingId(null)
      setReload((n) => n + 1)
    } catch (e) {
      setError(e as ApiError)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Administration des salles</h1>
          <p>Désactiver une salle annule ses réservations futures.</p>
        </div>
      </div>
      {error && <div className="alert alert--error">{error.fields ? Object.values(error.fields).join(' · ') : error.message}</div>}

      <div className="grid grid--2">
        <form className="card stack" onSubmit={onSubmit}>
          <h2>{editingId ? 'Modifier la salle' : 'Nouvelle salle'}</h2>
          <div className="form-grid">
            <label className="field">
              <span>Nom</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} />
            </label>
            <label className="field">
              <span>Étage</span>
              <input value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} required maxLength={30} />
            </label>
            <label className="field">
              <span>Capacité</span>
              <input type="number" min={1} max={200} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
            </label>
            <label className="field field--inline">
              <input type="checkbox" checked={form.active ?? true} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active
            </label>
          </div>
          <div className="row">
            {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((k) => (
              <label key={k} className="field field--inline">
                <input type="checkbox" checked={form.equipment.includes(k)} onChange={(e) => setForm({ ...form, equipment: e.target.checked ? [...form.equipment, k] : form.equipment.filter((x) => x !== k) })} />
                {EQUIPMENT_LABELS[k]}
              </label>
            ))}
          </div>
          <div className="row">
            <button className="btn btn--primary">{editingId ? 'Enregistrer' : 'Créer'}</button>
            {editingId && <button type="button" className="btn btn--ghost" onClick={() => { setEditingId(null); setForm(EMPTY) }}>Annuler</button>}
          </div>
        </form>

        <div className="card">
          <h2>Salles</h2>
          {!rooms ? (
            <div className="loading">Chargement…</div>
          ) : (
            <table className="table table--compact">
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name} {!r.active && <span className="badge badge--warning">désactivée</span>}</td>
                    <td>{r.capacity} places</td>
                    <td>
                      <button className="btn btn--ghost btn--small" onClick={() => { setEditingId(r.id); setForm({ name: r.name, floor: r.floor, capacity: r.capacity, equipment: [...r.equipment], active: r.active }) }}>
                        Modifier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card section">
        <div className="row row--between">
          <h2>Taux d'occupation</h2>
          <div className="row">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        {!occupancy ? (
          <div className="loading">Chargement…</div>
        ) : (
          <div className="stack stack--small section">
            {occupancy.map((o) => (
              <div key={o.roomId} className="occupancy-row">
                <span>{o.roomName}</span>
                <progress className="progress" value={o.rate} max={100} />
                <span className="num">{o.rate} % · {o.bookedHours.toFixed(1)} h / {o.availableHours} h</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
