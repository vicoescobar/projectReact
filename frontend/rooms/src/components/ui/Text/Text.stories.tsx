import type { Meta, StoryObj } from '@storybook/react-vite'
import Text from './Text'

const meta = {
  title: 'UI/Text',
  component: Text,
  tags: ['autodocs'],
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { children: 'Texte standard' } }
export const MutedSmall: Story = { args: { tone: 'muted', size: 'sm', children: 'a 2 réservations' } }
export const Danger: Story = { args: { tone: 'danger', children: 'Action irréversible' } }
export const Success: Story = { args: { tone: 'success', strong: true, children: 'Disponible' } }
export const Numeric: Story = { args: { numeric: true, children: '75 % · 18.0 h / 24 h' } }
