import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../ui/Button'
import PageHeader from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Mes réservations',
    description: 'Vos réservations à venir.',
  },
}

export const WithAction: Story = {
  args: {
    title: 'Salles de réunion',
    description: 'Choisissez une salle pour voir son planning et réserver un créneau.',
    actions: (
      <Button to="/find" variant="primary">
        Trouver une salle libre
      </Button>
    ),
  },
}
