import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, userEvent } from 'storybook/test'

import { ChessContext } from '../Context'
import { useChessState } from '../hooks/useChessState'
import MoveTree from './MoveTree'

type MoveTreeStoryArgs = { pgn?: string }

const mainlinePgn = `[Event "Italian Game"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *`

const gameCommentPgn = `[Event "Annotated Game"]
[Result "*"]

{ An overview before the first move. } 1. e4 e5 2. Nf3 Nc6 *`

const variationsPgn = `[Event "Lines and Variations"]
[Result "*"]

1. e4 e5 (1... c5 2. Nf3 d6) 2. Nf3 Nc6 (2... Nf6 3. Nxe5 d6) 3. Bb5 a6 *`

const blackToMovePgn = `[Event "Black to move"]
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]
[Result "*"]

1... e5 2. Nf3 *`

function MoveTreeExample() {
  const { cursor } = useChessState()

  return (
    <div style={{ maxWidth: 'min(48rem, 90vw)' }}>
      <MoveTree />
      <div
        aria-live="polite"
        style={{ borderTop: '1px solid color-mix(in srgb, CanvasText 18%, transparent)', padding: '0.75rem 1rem' }}
      >
        Selected path: {cursor.join(' → ')}
      </div>
    </div>
  )
}

const meta = {
  title: 'Chess/Move Tree',
  component: MoveTree,
  tags: ['autodocs'],
  render: ({ pgn }) => (
    <ChessContext pgn={pgn}>
      <MoveTreeExample />
    </ChessContext>
  ),
  argTypes: {
    pgn: {
      control: 'text',
      description: 'PGN loaded into the surrounding ChessContext for this example.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Renders the selected game's moves as a clickable tree. The component reads the current game and cursor from ChessContext; render it inside a ChessContext provider.

MoveTree establishes the initial move number and side to move, Line recursively lays out the main line and branches, and Move renders a numbered SAN move and handles selection.

The tree follows the PGN's main line and displays alternate moves as indented variations. Move numbers account for the game's starting position, including PGNs that begin with Black to move. Clicking a move dispatches its path as the current selection, so other context-connected chess components can follow along.

 The story's pgn control is provided by its wrapper; it is not a prop on MoveTree itself. The tree currently displays the first game in the context.
        `,
      },
    },
  },
} satisfies Meta<MoveTreeStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const StartingPosition: Story = {
  args: { pgn: undefined },
  parameters: {
    docs: { description: { story: 'An empty game has no moves to display.' } },
  },
}

export const Mainline: Story = {
  args: { pgn: mainlinePgn },
  parameters: {
    docs: { description: { story: 'A straightforward game renders its main line in move order.' } },
  },
}

export const WithVariations: Story = {
  args: { pgn: variationsPgn },
  parameters: {
    docs: {
      description: {
        story: 'Alternate moves are indented beneath the position where they branch. Click a move to see its selected path update below the tree.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const moves = Array.from(canvasElement.querySelectorAll('.move'))
    const e5 = moves.find(move =>
      move.textContent?.trim().endsWith('e5'),
    )
    const c5 = moves.find(move =>
      move.textContent?.includes('c5'),
    )
    const c5Line = c5?.closest('.variation')
    if (!e5 || !c5 || !c5Line)
      throw new Error('Expected the mainline e5 move and Sicilian variation')

    await expect(c5Line).toHaveTextContent('Nf3')
    await expect(c5Line).toHaveTextContent('d6')
    expect(c5Line.parentElement).toBe(e5.parentElement)
    expect(e5.compareDocumentPosition(c5Line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(c5)

    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 0 → 0 → 1')
  },
}

export const BlackToMove: Story = {
  args: { pgn: blackToMovePgn },
  parameters: {
    docs: { description: { story: 'Move numbering follows the PGN FEN when the game starts with Black to move.' } },
  },
}

export const WithGameComment: Story = {
  args: { pgn: gameCommentPgn },
  parameters: {
    docs: { description: { story: 'A PGN comment at the start of a game renders before the first move and can be clicked to edit.' } },
  },
  play: async ({ canvasElement }) => {
    const comment = canvasElement.querySelector('.comment')
    const firstMove = canvasElement.querySelector('.move')
    if (!comment || !firstMove)
      throw new Error('Expected the starting comment and first move to render')

    await expect(comment).toHaveTextContent('An overview before the first move.')
    expect(comment.compareDocumentPosition(firstMove) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(comment)

    const editor = canvasElement.querySelector('.comment-editor .ProseMirror')
    if (!editor) throw new Error('Expected the ProseMirror comment editor to open')
    await expect(editor).toHaveTextContent('An overview before the first move.')
  },
}

export const AddGameComment: Story = {
  args: { pgn: mainlinePgn },
  parameters: {
    docs: { description: { story: 'Clicking the comment cursor at the start of a game opens a comment editor and inserts the saved comment before the first move.' } },
  },
  play: async ({ canvasElement }) => {
    const cursor = canvasElement.querySelector('[aria-label="Add comment at start of game"]')
    if (!cursor) throw new Error('Expected the start-of-game comment cursor to render')

    fireEvent.click(cursor)

    const editor = canvasElement.querySelector('.comment-editor .ProseMirror')
    const saveButton = Array.from(canvasElement.querySelectorAll('.comment-editor__button'))
      .find(button => button.textContent === 'Save')
    if (!editor || !saveButton)
      throw new Error('Expected the ProseMirror comment editor and Save button to render')

    await userEvent.type(editor, 'Opening notes')
    fireEvent.click(saveButton)

    const comment = canvasElement.querySelector('.comment')
    const firstMove = canvasElement.querySelector('.move')
    if (!comment || !firstMove)
      throw new Error('Expected the saved comment and first move to render')

    await expect(comment).toHaveTextContent('Opening notes')
    expect(comment.compareDocumentPosition(firstMove) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  },
}
