import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge'
import Table from './Table'

const meta = {
  title: 'UI/Table',
  component: Table,
  tags: ['autodocs'],
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    ariaLabel: 'Liste des salles',
    children: (
      <>
        <thead>
          <tr>
            <th>Salle</th>
            <th>Capacité</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Turing</td>
            <td>6 places</td>
            <td><Badge variant="success">Active</Badge></td>
          </tr>
          <tr>
            <td>Babbage</td>
            <td>8 places</td>
            <td><Badge variant="warning">désactivée</Badge></td>
          </tr>
        </tbody>
      </>
    ),
  },
}

export const Compact: Story = {
  args: {
    compact: true,
    ariaLabel: 'Comptes de démonstration',
    children: (
      <tbody>
        <tr>
          <td>Alice Martin</td>
          <td>alice@example.com</td>
          <td><code>alice123</code></td>
        </tr>
      </tbody>
    ),
  },
}
