import { Text } from '../Text'
import styles from './PlanningGrid.module.scss'

export interface PlanningSlotBooking {
  title: string
  userName: string
  mine: boolean
}

export interface PlanningGridProps {
  slots: number[]
  taken: Map<number, PlanningSlotBooking>
  selectedStart: number | null
  duration: number
  roomActive: boolean
  onSelectSlot: (minutes: number) => void
}

const pad = (n: number) => String(n).padStart(2, '0')
const formatSlotTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

/** Grille des créneaux de 30 minutes d'une salle sur une journée. */
export default function PlanningGrid({
  slots,
  taken,
  selectedStart,
  duration,
  roomActive,
  onSelectSlot,
}: PlanningGridProps) {
  return (
    <ol className={styles.slots}>
      {slots.map((minutes) => {
        const booking = taken.get(minutes)
        const selected = selectedStart !== null && minutes >= selectedStart && minutes < selectedStart + duration
        const slotClasses = [
          styles.slot,
          booking ? styles.taken : '',
          selected ? styles.selected : '',
        ]
          .filter(Boolean)
          .join(' ')
        const timeText = formatSlotTime(minutes)

        return (
          <li key={minutes} className={slotClasses}>
            <span className={styles.time}>{timeText}</span>
            {booking ? (
              <span className={styles.booking}>
                {booking.title}{' '}
                <Text tone="muted" size="sm">
                  — {booking.userName}
                  {booking.mine ? ' (vous)' : ''}
                </Text>
              </span>
            ) : (
              <button
                type="button"
                className={styles.free}
                disabled={!roomActive}
                aria-pressed={selected}
                aria-label={`Libre à ${timeText}`}
                onClick={() => onSelectSlot(minutes)}
              >
                Libre
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
