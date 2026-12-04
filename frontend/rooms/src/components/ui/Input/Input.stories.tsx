import type { Meta, StoryObj } from '@storybook/react-vite'
import Input from './Input'

const meta = {
  title: 'UI/Input',
  component: Input,
  tags: ['autodocs'],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { label: 'Email', type: 'email', placeholder: 'alice@example.com' },
}

export const WithHint: Story = {
  args: { label: 'Objet', hint: '120 caractères maximum', maxLength: 120 },
}

export const WithError: Story = {
  args: { label: 'Capacité', type: 'number', value: '0', error: 'Doit être compris entre 1 et 200' },
}

export const Disabled: Story = {
  args: { label: 'Nom', value: 'Turing', disabled: true },
}
