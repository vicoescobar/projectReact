import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Button from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    onClick: fn(),
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { children: 'Modifier', variant: 'default' },
}

export const Primary: Story = {
  args: { children: 'Se connecter', variant: 'primary' },
}

export const Danger: Story = {
  args: { children: 'Annuler', variant: 'danger' },
}

export const Ghost: Story = {
  args: { children: 'Déconnexion', variant: 'ghost' },
}

export const Small: Story = {
  args: { children: 'Utiliser', variant: 'ghost', size: 'sm' },
}

export const Disabled: Story = {
  args: { children: 'Connexion…', variant: 'primary', disabled: true },
}

export const AsLink: Story = {
  args: { children: 'Trouver une salle libre', variant: 'primary', to: '/find' },
}
