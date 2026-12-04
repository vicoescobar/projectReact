import type { Meta, StoryObj } from '@storybook/react-vite'
import Select from './Select'

const meta = {
  title: 'UI/Select',
  component: Select,
  tags: ['autodocs'],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const equipmentOptions = [
  { value: '', label: 'Tous' },
  { value: 'SCREEN', label: 'Écran' },
  { value: 'VISIO', label: 'Visio' },
  { value: 'WHITEBOARD', label: 'Tableau blanc' },
]

export const Default: Story = {
  args: { label: 'Équipement', options: equipmentOptions, defaultValue: '' },
}

export const WithError: Story = {
  args: { label: 'À', options: [{ value: '09:00', label: '09:00' }], error: 'Doit être postérieur au début' },
}

export const Disabled: Story = {
  args: { label: 'Durée', options: [{ value: 60, label: '1 h' }], disabled: true },
}
