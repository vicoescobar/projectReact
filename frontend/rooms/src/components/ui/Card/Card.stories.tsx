import type { Meta, StoryObj } from '@storybook/react-vite'
import Card from './Card'

const meta = {
  title: 'UI/Card',
  component: Card,
  tags: ['autodocs'],
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Turing',
    meta: '2e étage · 6 places',
    children: <p>Contenu libre dans la carte.</p>,
  },
}

export const InteractiveLink: Story = {
  args: {
    to: '/rooms/r-turing',
    title: 'Turing',
    meta: '2e étage · 6 places',
  },
}

export const ArticleCard: Story = {
  args: {
    as: 'article',
    title: "Point d'équipe",
    meta: 'jeu. 5 déc., 09:00 – 10:00 · 5 participant(s)',
  },
}
