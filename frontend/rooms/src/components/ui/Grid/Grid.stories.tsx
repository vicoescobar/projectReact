import type { Meta, StoryObj } from '@storybook/react-vite'
import Grid from './Grid'

const meta = {
  title: 'UI/Grid',
  component: Grid,
  tags: ['autodocs'],
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const Auto: Story = {
  args: {
    variant: 'auto',
    children: (
      <>
        <div>Carte 1</div>
        <div>Carte 2</div>
        <div>Carte 3</div>
      </>
    ),
  },
}

export const TwoColumns: Story = {
  args: {
    variant: 'twoColumns',
    children: (
      <>
        <div>Colonne 1</div>
        <div>Colonne 2</div>
      </>
    ),
  },
}

export const Planning: Story = {
  args: {
    variant: 'planning',
    children: (
      <>
        <div>Planning principal (2fr)</div>
        <div>Formulaire latéral (1fr)</div>
      </>
    ),
  },
}
