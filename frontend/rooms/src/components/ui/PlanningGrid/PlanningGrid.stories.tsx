import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import PlanningGrid, { type PlanningSlotBooking } from './PlanningGrid'

const meta = {
  title: 'Domain/PlanningGrid',
  component: PlanningGrid,
  tags: ['autodocs'],
  args: { onSelectSlot: fn() },
} satisfies Meta<typeof PlanningGrid>

export default meta
type Story = StoryObj<typeof meta>

const SLOTS = Array.from({ length: 12 }, (_, i) => 8 * 60 + i * 30)

const sampleTaken = new Map<number, PlanningSlotBooking>([
  [9 * 60, { title: "Point d'équipe", userName: 'Alice Martin', mine: true }],
  [9 * 60 + 30, { title: "Point d'équipe", userName: 'Alice Martin', mine: true }],
  [11 * 60, { title: 'Entretien candidat', userName: 'Bob Durand', mine: false }],
])

export const Default: Story = {
  args: {
    slots: SLOTS,
    taken: sampleTaken,
    selectedStart: null,
    duration: 60,
    roomActive: true,
  },
}

export const WithSelection: Story = {
  args: {
    slots: SLOTS,
    taken: sampleTaken,
    selectedStart: 12 * 60,
    duration: 60,
    roomActive: true,
  },
}

export const InactiveRoom: Story = {
  args: {
    slots: SLOTS,
    taken: new Map(),
    selectedStart: null,
    duration: 60,
    roomActive: false,
  },
}
