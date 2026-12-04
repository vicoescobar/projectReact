import type { Equipment } from '../mocks/api'

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  SCREEN: 'Écran',
  VISIO: 'Visio',
  WHITEBOARD: 'Tableau blanc',
}

export const EQUIPMENT_LIST = Object.keys(EQUIPMENT_LABELS) as Equipment[]
