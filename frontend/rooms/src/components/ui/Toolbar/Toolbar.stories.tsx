import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import Toolbar from './Toolbar'

const meta = {
  title: 'UI/Toolbar',
  component: Toolbar,
  tags: ['autodocs'],
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <>
        <Button>Filtre 1</Button>
        <Button>Filtre 2</Button>
      </>
    ),
  },
}
