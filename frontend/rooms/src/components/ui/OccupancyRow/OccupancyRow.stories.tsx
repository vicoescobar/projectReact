import type { Meta, StoryObj } from '@storybook/react-vite'
import OccupancyRow from './OccupancyRow'

const meta = {
  title: 'Domain/OccupancyRow',
  component: OccupancyRow,
  tags: ['autodocs'],
} satisfies Meta<typeof OccupancyRow>

export default meta
type Story = StoryObj<typeof meta>

export const Low: Story = {
  args: { roomName: 'Turing', rate: 15, bookedHours: 36, availableHours: 240 },
}

export const High: Story = {
  args: { roomName: 'Curie', rate: 82, bookedHours: 196.5, availableHours: 240 },
}

export const Empty: Story = {
  args: { roomName: 'Babbage', rate: 0, bookedHours: 0, availableHours: 240 },
}
