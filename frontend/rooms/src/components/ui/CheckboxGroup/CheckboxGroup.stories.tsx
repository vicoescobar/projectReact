import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import CheckboxGroup from './CheckboxGroup'

const meta = {
  title: 'UI/CheckboxGroup',
  component: CheckboxGroup,
  tags: ['autodocs'],
  args: { onChange: fn() },
} satisfies Meta<typeof CheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

const equipmentOptions = [
  { value: 'SCREEN', label: 'Écran' },
  { value: 'VISIO', label: 'Visio' },
  { value: 'WHITEBOARD', label: 'Tableau blanc' },
]

export const EmptySelection: Story = {
  args: {
    legend: 'Équipements nécessaires',
    options: equipmentOptions,
    selected: [],
  },
}

export const WithSelection: Story = {
  args: {
    legend: 'Équipements nécessaires',
    options: equipmentOptions,
    selected: ['SCREEN', 'WHITEBOARD'],
  },
}

export const Disabled: Story = {
  args: {
    legend: 'Équipements nécessaires',
    options: equipmentOptions,
    selected: ['VISIO'],
    disabled: true,
  },
}
