import { ProgressBar } from '../ProgressBar'
import { Text } from '../Text'
import styles from './OccupancyRow.module.scss'

export interface OccupancyRowProps {
  roomName: string
  rate: number
  bookedHours: number
  availableHours: number
}

/** Ligne de taux d'occupation d'une salle avec barre de progression. */
export default function OccupancyRow({
  roomName,
  rate,
  bookedHours,
  availableHours,
}: OccupancyRowProps) {
  return (
    <div className={styles.occupancyRow} role="group" aria-label={`Occupation ${roomName}`}>
      <span>{roomName}</span>
      <ProgressBar value={rate} max={100} ariaLabel={`Taux d'occupation ${roomName}`} />
      <Text numeric>
        {rate} % · {bookedHours.toFixed(1)} h / {availableHours} h
      </Text>
    </div>
  )
}
