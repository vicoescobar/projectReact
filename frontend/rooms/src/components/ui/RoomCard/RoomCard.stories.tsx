import type { Meta, StoryObj } from '@storybook/react-vite'
import RoomCard from './RoomCard'

const meta = {
  title: 'Domain/RoomCard',
  component: RoomCard,
  tags: ['autodocs'],
} satisfies Meta<typeof RoomCard>

export default meta
type Story = StoryObj<typeof meta>

export const WithEquipment: Story = {
  args: {
    id: 'r-turing',
    name: 'Turing',
    floor: '2e étage',
    capacity: 6,
    equipment: ['SCREEN', 'WHITEBOARD'],
  },
}

export const FullEquipment: Story = {
  args: {
    id: 'r-curie',
    name: 'Curie',
    floor: 'Rez-de-chaussée',
    capacity: 20,
    equipment: ['SCREEN', 'VISIO', 'WHITEBOARD'],
  },
}

export const NoEquipment: Story = {
  args: {
    id: 'r-babbage',
    name: 'Babbage',
    floor: 'Sous-sol',
    capacity: 8,
    equipment: [],
  },
}
