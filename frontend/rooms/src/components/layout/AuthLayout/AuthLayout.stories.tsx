import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../ui/Button'
import AuthLayout from './AuthLayout'

const meta = {
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Réservation de salles',
    subtitle: 'Réservez une salle de réunion par créneaux de 30 minutes',
    children: <Button variant="primary">Se connecter</Button>,
    footerTitle: 'Comptes de démonstration',
    footerContent: <p>Tableau de démonstration ici</p>,
    footerNote: 'Données en mémoire.',
  },
}
