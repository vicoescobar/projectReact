import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type BookingDto } from '../mocks/api'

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
    mockApi.myBookings().then(setBookings).catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function save(b: BookingDto) {
    setError(null)
    try {
      await mockApi.updateBooking(b.id, { start: b.start, end: b.end, title, attendees })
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
      await mockApi.cancelBooking(b.id)
      setReload((n) => n + 1)
    } catch (e) {
      setError((e as ApiError).message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mes réservations</h1>
          <p>Vos réservations à venir.</p>
        </div>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!bookings ? (
        <div className="loading">Chargement…</div>
      ) : bookings.length === 0 ? (
        <div className="empty">Aucune réservation à venir. <Link to="/find">Trouver une salle</Link></div>
      ) : (
        <div className="stack">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              {editing === b.id ? (
                <div className="row">
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
                  <input className="booking-attendees" type="number" min={1} value={attendees} onChange={(e) => setAttendees(Number(e.target.value))} />
                  <button className="btn btn--primary btn--small" onClick={() => save(b)}>Enregistrer</button>
                  <button className="btn btn--ghost btn--small" onClick={() => setEditing(null)}>Annuler</button>
                </div>
              ) : (
                <div className="row row--between">
                  <div>
                    <div className="card__title">{b.title}</div>
                    <div className="card__meta">
                      <Link to={`/rooms/${b.roomId}`}>{b.roomName}</Link> · {when(b)} · {b.attendees} participant(s)
                    </div>
                  </div>
                  <div className="row">
                    <button className="btn btn--small" onClick={() => { setEditing(b.id); setTitle(b.title); setAttendees(b.attendees) }}>Modifier</button>
                    <button className="btn btn--danger btn--small" onClick={() => cancel(b)}>Annuler</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
