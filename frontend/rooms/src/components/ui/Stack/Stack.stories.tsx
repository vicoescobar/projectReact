import type { Meta, StoryObj } from '@storybook/react-vite'
import Stack from './Stack'

const meta = {
  title: 'UI/Stack',
  component: Stack,
  tags: ['autodocs'],
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <>
        <div>Élément 1</div>
        <div>Élément 2</div>
        <div>Élément 3</div>
      </>
    ),
  },
}

export const SmallGap: Story = {
  args: {
    gap: 'sm',
    children: (
      <>
        <div>Ligne 1</div>
        <div>Ligne 2</div>
      </>
    ),
  },
}
