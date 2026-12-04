import type { Meta, StoryObj } from '@storybook/react-vite'
import Alert from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  tags: ['autodocs'],
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Error: Story = {
  args: { variant: 'error', children: 'Email ou mot de passe incorrect' },
}

export const Success: Story = {
  args: { variant: 'success', children: 'Salle Turing réservée de 10:00 à 11:00.' },
}

export const Info: Story = {
  args: { variant: 'info', children: 'Les créneaux sont de 30 minutes entre 8 h et 20 h.' },
}

export const Warning: Story = {
  args: { variant: 'warning', children: 'Désactiver une salle annule ses réservations futures.' },
}
