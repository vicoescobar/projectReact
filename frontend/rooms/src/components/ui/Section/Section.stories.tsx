import type { Meta, StoryObj } from '@storybook/react-vite'
import Section from './Section'

const meta = {
  title: 'UI/Section',
  component: Section,
  tags: ['autodocs'],
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: '2 salle(s) libre(s)',
    children: <p>Contenu de la section</p>,
  },
}

export const NarrowContainer: Story = {
  args: {
    narrow: true,
    topSpacing: false,
    children: <p>Contenu centré à 720px max.</p>,
  },
}
