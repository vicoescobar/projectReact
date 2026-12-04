import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from 'react-router'
import EmptyState from './EmptyState'

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: 'Aucune salle ne correspond à ces critères.',
  },
}

export const WithLink: Story = {
  args: {
    children: (
      <>
        Aucune réservation à venir. <Link to="/find">Trouver une salle</Link>
      </>
    ),
  },
}
