import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Layout from './Layout'

const meta = {
  title: 'Layout/Layout',
  component: Layout,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    onLogout: fn(),
  },
} satisfies Meta<typeof Layout>

export default meta
type Story = StoryObj<typeof meta>

const baseNav = [
  { to: '/', label: 'Salles', end: true },
  { to: '/find', label: 'Trouver une salle' },
  { to: '/me', label: 'Mes réservations' },
]

export const StandardUser: Story = {
  args: {
    user: { displayName: 'Alice Martin', role: 'USER' },
    navItems: baseNav,
    children: <p>Contenu principal de la page</p>,
  },
}

export const AdminUser: Story = {
  args: {
    user: { displayName: 'Admin Démo', role: 'ADMIN' },
    navItems: [...baseNav, { to: '/admin', label: 'Administration' }],
    children: <p>Contenu administration</p>,
  },
}

export const Unauthenticated: Story = {
  args: {
    user: null,
    navItems: [],
    children: <p>Rendu direct sans barre de navigation</p>,
  },
}
