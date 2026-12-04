import type { Meta, StoryObj } from '@storybook/react-vite'
import Badge from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  tags: ['autodocs'],
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = { args: { children: 'Standard', variant: 'neutral' } }
export const Accent: Story = { args: { children: 'admin', variant: 'accent' } }
export const Info: Story = { args: { children: 'Visio', variant: 'info' } }
export const Success: Story = { args: { children: 'Active', variant: 'success' } }
export const Warning: Story = { args: { children: 'désactivée', variant: 'warning' } }
export const Danger: Story = { args: { children: 'Complet', variant: 'danger' } }
