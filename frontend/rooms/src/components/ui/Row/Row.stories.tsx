import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import Row from './Row'

const meta = {
  title: 'UI/Row',
  component: Row,
  tags: ['autodocs'],
} satisfies Meta<typeof Row>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <>
        <Button variant="primary">Enregistrer</Button>
        <Button variant="ghost">Annuler</Button>
      </>
    ),
  },
}

export const Between: Story = {
  args: {
    justify: 'between',
    children: (
      <>
        <span>Titre</span>
        <Button size="sm">Action</Button>
      </>
    ),
  },
}

export const End: Story = {
  args: {
    justify: 'end',
    children: (
      <>
        <Button variant="ghost">Annuler</Button>
        <Button variant="primary">Confirmer</Button>
      </>
    ),
  },
}
