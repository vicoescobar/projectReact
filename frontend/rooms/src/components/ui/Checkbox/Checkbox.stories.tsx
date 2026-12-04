import type { Meta, StoryObj } from '@storybook/react-vite'
import Checkbox from './Checkbox'

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = { args: { label: 'Visio', checked: false, onChange: () => undefined } }
export const Checked: Story = { args: { label: 'Active', checked: true, onChange: () => undefined } }
export const Disabled: Story = { args: { label: 'Écran', checked: true, disabled: true, onChange: () => undefined } }
