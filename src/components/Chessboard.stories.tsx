import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'

import { ChessContext } from '../chess/Context'
import { DefaultConfig } from '../Configs'
import Chessboard from './Chessboard'

type ChessboardStoryArgs = { pgn?: string; allowSyntheticInput?: boolean }

const meta = {
  title: 'Chess/Chessboard',
  component: Chessboard,
  render: ({ pgn, allowSyntheticInput }) => {
    // Chessground ignores synthetic events by default. Enable them only in the
    // interaction-test stories so normal stories retain the app's defaults.
    DefaultConfig.trustAllEvents = allowSyntheticInput ?? false

    return (
      <ChessContext pgn={pgn}>
        <div style={{ width: 'min(600px, 90vw)', aspectRatio: '1' }}>
          <Chessboard />
        </div>
      </ChessContext>
    )
  },
  argTypes: {
    allowSyntheticInput: { control: false },
  },
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<ChessboardStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

function pieceAt(board: Element, square: string) {
  return Array.from(board.querySelectorAll('piece')).find(
    piece => (piece as HTMLElement & { cgKey?: string }).cgKey === square,
  )
}

function clickSquare(board: Element, square: string) {
  const bounds = board.getBoundingClientRect()
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0)
  const rank = Number(square[1])
  const clientX = bounds.left + ((file + 0.5) * bounds.width) / 8
  const clientY = bounds.top + ((8 - rank + 0.5) * bounds.height) / 8

  fireEvent.mouseDown(board, { button: 0, buttons: 1, clientX, clientY })
  fireEvent.mouseUp(document, { button: 0, clientX, clientY })
}

export const StartingPosition: Story = {
  args: { pgn: undefined },
  play: async ({ canvasElement }) => {
    const board = canvasElement.querySelector('cg-board')
    if (!board) throw new Error('Chessground board did not render')

    await expect(board.querySelectorAll('piece')).toHaveLength(32)
    await expect(pieceAt(board, 'e2')).toHaveClass('white pawn')
    await expect(pieceAt(board, 'e7')).toHaveClass('black pawn')
  },
}

export const SicilianDefense: Story = {
  args: {
    pgn: `[Event "Sicilian Defense"]
[SetUp "1"]
[FEN "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2"]

*`,
  },
  play: async ({ canvasElement }) => {
    const board = canvasElement.querySelector('cg-board')
    if (!board) throw new Error('Chessground board did not render')

    await expect(board.querySelectorAll('piece')).toHaveLength(32)
    await expect(pieceAt(board, 'c5')).toHaveClass('black pawn')
    await expect(pieceAt(board, 'e4')).toHaveClass('white pawn')
    await expect(pieceAt(board, 'e2')).toBeUndefined()
  },
}

export const LegalMove: Story = {
  args: { pgn: undefined, allowSyntheticInput: true },
  play: async ({ canvasElement }) => {
    const board = canvasElement.querySelector('cg-board')
    if (!board) throw new Error('Chessground board did not render')

    clickSquare(board, 'e2')
    clickSquare(board, 'e4')

    await expect(pieceAt(board, 'e2')).toBeUndefined()
    await expect(pieceAt(board, 'e4')).toHaveClass('white pawn')
  },
}

export const IllegalMove: Story = {
  args: { pgn: undefined, allowSyntheticInput: true },
  play: async ({ canvasElement }) => {
    const board = canvasElement.querySelector('cg-board')
    if (!board) throw new Error('Chessground board did not render')

    clickSquare(board, 'e2')
    clickSquare(board, 'e5')

    await expect(pieceAt(board, 'e2')).toHaveClass('white pawn')
    await expect(pieceAt(board, 'e5')).toBeUndefined()
  },
}
