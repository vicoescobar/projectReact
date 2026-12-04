import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type Equipment, type RoomDto } from '../mocks/api'

const EQUIPMENT_LABELS: Record<Equipment, string> = { SCREEN: 'Écran', VISIO: 'Visio', WHITEBOARD: 'Tableau blanc' }
const pad = (n: number) => String(n).padStart(2, '0')

function tomorrow(): string {
  const d = new Date(Date.now() + 86_400_000)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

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
      setRooms(await mockApi.availableRooms(start(), end(), attendees, equipment))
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
      await mockApi.book(room.id, { start: start(), end: end(), title, attendees })
      setBooked(room.name)
      setRooms((rooms ?? []).filter((r) => r.id !== room.id))
    } catch (e) {
      setError(e as ApiError)
    }
  }

  const times = Array.from({ length: 25 }, (_, i) => `${pad(8 + Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`)

  return (
    <div className="narrow-page">
      <div className="page-header">
        <div>
          <h1>Trouver une salle libre</h1>
          <p>Indiquez le créneau et vos besoins : seules les salles disponibles s'affichent.</p>
        </div>
      </div>

      <form className="card stack" onSubmit={search}>
        <div className="form-grid">
          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span>Participants</span>
            <input type="number" min={1} value={attendees} onChange={(e) => setAttendees(Number(e.target.value))} />
          </label>
          <label className="field">
            <span>De</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {times.slice(0, -1).map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">
            <span>À</span>
            <select value={to} onChange={(e) => setTo(e.target.value)}>
              {times.slice(1).map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="row find-equipment">
          <legend>Équipements nécessaires</legend>
          {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((k) => (
            <label key={k} className="field field--inline">
              <input
                type="checkbox"
                checked={equipment.includes(k)}
                onChange={(e) => setEquipment(e.target.checked ? [...equipment, k] : equipment.filter((x) => x !== k))}
              />
              {EQUIPMENT_LABELS[k]}
            </label>
          ))}
        </fieldset>
        <label className="field">
          <span>Objet de la réunion</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
        </label>
        <button className="btn btn--primary" disabled={loading}>{loading ? 'Recherche…' : 'Rechercher'}</button>
      </form>

      {error && <div className="alert alert--error section">{error.fields ? Object.values(error.fields).join(' · ') : error.message}</div>}
      {booked && <div className="alert alert--success section">Salle {booked} réservée. <Link to="/me">Voir mes réservations</Link></div>}

      {rooms && (
        <div className="section">
          <h2>{rooms.length} salle(s) libre(s)</h2>
          {rooms.length === 0 ? (
            <div className="empty">Aucune salle libre sur ce créneau : essayez un autre horaire.</div>
          ) : (
            <div className="stack">
              {rooms.map((r) => (
                <div key={r.id} className="card row row--between">
                  <div>
                    <div className="card__title">{r.name}</div>
                    <div className="card__meta">{r.floor} · {r.capacity} places · {r.equipment.map((e) => EQUIPMENT_LABELS[e]).join(', ') || 'sans équipement'}</div>
                  </div>
                  <button className="btn btn--primary btn--small" onClick={() => bookRoom(r)}>Réserver</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
