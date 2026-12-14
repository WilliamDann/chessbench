import type { Meta, StoryObj } from '@storybook/react-vite'

import { samplePgn } from '../samplePgn'
import ChessGame from './ChessGame'

const meta = {
  title: 'Chess/Chess Game',
  component: ChessGame,
  tags: ['autodocs'],
  args: { pgn: samplePgn },
  argTypes: {
    pgn: {
      control: 'text',
      description: 'PGN loaded into the board and move tree.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Combines a chessboard and synchronized move tree in a responsive two-column layout. Selecting a move in the tree updates the board.',
      },
    },
  },
} satisfies Meta<typeof ChessGame>

export default meta
type Story = StoryObj<typeof meta>

export const OregonOpen2026: Story = {}
