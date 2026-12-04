import { definePreview } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import '../src/styles/main.scss'

export default definePreview({
  addons: [],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
})