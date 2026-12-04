import { EQUIPMENT_LABELS } from '../../../constants/equipment'
import type { Equipment } from '../../../mocks/api'
import { Badge } from '../Badge'
import { Card } from '../Card'
import { Row } from '../Row'
import { Text } from '../Text'
import styles from './RoomCard.module.scss'

export interface RoomCardProps {
  id: string
  name: string
  floor: string
  capacity: number
  equipment: Equipment[]
}

/** Carte cliquable résumant une salle de réunion et ses équipements. */
export default function RoomCard({ id, name, floor, capacity, equipment }: RoomCardProps) {
  return (
    <Card to={`/rooms/${id}`} title={name} meta={`${floor} · ${capacity} places`}>
      <div className={styles.equipment}>
        <Row>
          {equipment.length === 0 && (
            <Text tone="muted" size="sm">
              Aucun équipement
            </Text>
          )}
          {equipment.map((eq) => (
            <Badge key={eq} variant="info">
              {EQUIPMENT_LABELS[eq]}
            </Badge>
          ))}
        </Row>
      </div>
    </Card>
  )
}
