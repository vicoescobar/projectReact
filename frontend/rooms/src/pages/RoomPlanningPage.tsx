import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { mockApi, type ApiError, type BookingDto, type RoomDto } from '../mocks/api'

const pad = (n: number) => String(n).padStart(2, '0')
const toDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

/** Créneaux de 30 minutes de 8 h à 20 h, sous forme de minutes depuis minuit. */
const SLOTS = Array.from({ length: 24 }, (_, i) => 8 * 60 + i * 30)
const label = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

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
    mockApi.listRooms(undefined, undefined, true).then((all) => setRoom(all.find((r) => r.id === id) ?? null)).catch((e: ApiError) => setError(e.message))
  }, [id])

  useEffect(() => {
    setBookings(null)
    mockApi.dayBookings(id, date).then(setBookings).catch((e: ApiError) => setError(e.message))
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
      const b = await mockApi.book(id, { start: isoAt(date, start), end: isoAt(date, start + duration), title, attendees })
      setSuccess(`Salle réservée de ${hhmm(b.start)} à ${hhmm(b.end)}.`)
      setStart(null)
      setTitle('')
      setReload((n) => n + 1)
    } catch (e) {
      setFormError(e as ApiError)
    }
  }

  if (error) return <div className="alert alert--error">{error}</div>
  if (!room) return <div className="loading">Chargement…</div>

  return (
    <div>
      <Link to="/" className="back-link">← Salles</Link>
      <div className="page-header">
        <div>
          <h1>{room.name}</h1>
          <p>{room.floor} · {room.capacity} places {!room.active && '· salle désactivée'}</p>
        </div>
        <div className="row">
          <button className="btn btn--small" onClick={() => shift(-1)}>← Veille</button>
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setStart(null) }} />
          <button className="btn btn--small" onClick={() => shift(1)}>Lendemain →</button>
        </div>
      </div>

      {success && <div className="alert alert--success">{success}</div>}

      <div className="planning-layout">
        <div className="card">
          <h2>Planning du {new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          {!bookings ? (
            <div className="loading">Chargement…</div>
          ) : (
            <ol className="slots">
              {SLOTS.map((m) => {
                const b = taken.get(m)
                const selected = start !== null && m >= start && m < start + duration
                return (
                  <li key={m} className={`slot${b ? ' slot--taken' : ''}${selected ? ' slot--selected' : ''}`}>
                    <span className="slot__time">{label(m)}</span>
                    {b ? (
                      <span className="slot__booking">
                        {b.title} <span className="muted small">— {b.userName}{b.mine ? ' (vous)' : ''}</span>
                      </span>
                    ) : (
                      <button type="button" className="slot__free" disabled={!room.active} onClick={() => { setStart(m); setSuccess(null) }}>
                        Libre
                      </button>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        <form className="card stack planning-form" onSubmit={onSubmit}>
          <h2>Réserver</h2>
          {start === null ? (
            <p className="muted">Cliquez sur un créneau libre pour commencer.</p>
          ) : (
            <>
              <p>Début : <strong>{label(start)}</strong> — fin : <strong>{label(start + duration)}</strong></p>
              {formError && (
                <div className="alert alert--error">
                  {formError.fields ? Object.values(formError.fields).join(' · ') : formError.message}
                </div>
              )}
              <label className="field">
                <span>Durée</span>
                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                  {[30, 60, 90, 120, 180, 240].map((d) => (
                    <option key={d} value={d}>{d >= 60 ? `${d / 60} h` : `${d} min`}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Objet</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
              </label>
              <label className="field">
                <span>Participants (max {room.capacity})</span>
                <input type="number" min={1} value={attendees} onChange={(e) => setAttendees(Number(e.target.value))} />
              </label>
              <div className="row">
                <button className="btn btn--primary">Réserver</button>
                <button type="button" className="btn btn--ghost" onClick={() => setStart(null)}>Annuler</button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  )
}
