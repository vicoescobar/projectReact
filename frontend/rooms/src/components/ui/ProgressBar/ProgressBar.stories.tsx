import type { Meta, StoryObj } from '@storybook/react-vite'
import ProgressBar from './ProgressBar'

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  tags: ['autodocs'],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { value: 45, max: 100, ariaLabel: 'Occupation' } }
export const Success: Story = { args: { value: 80, max: 100, variant: 'success', ariaLabel: 'Disponibilité' } }
export const DangerThick: Story = { args: { value: 95, max: 100, variant: 'danger', thick: true, ariaLabel: 'Saturation' } }
export const Empty: Story = { args: { value: 0, max: 100, ariaLabel: 'Vide' } }
