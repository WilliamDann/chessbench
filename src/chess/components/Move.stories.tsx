import type { Meta, StoryObj } from '@storybook/react-vite'
import { parsePgn } from 'chessops/pgn'
import { expect, fireEvent } from 'storybook/test'

import { ChessContext } from '../Context'
import { useChessState } from '../hooks/useChessState'
import { MemoMove } from './Move'
import type { MoveProps } from './Move'

const pgn = `[Event "Move component examples"]
[Result "*"]

1. e4 e5 (1... c5) *`

const annotatedPgn = `[Event "Move annotation example"]
[Result "*"]

1. e4! *`

const commentedPgn = `[Event "Move comment example"]
[Result "*"]

1. e4 {King's pawn opening} *`

const game = parsePgn(pgn)[0]
if (!game) throw new Error('Expected the Move story PGN to parse')

const e4 = game.moves.children[0]
if (!e4) throw new Error('Expected e4 in the Move story PGN')

const e5 = e4.children[0]
const c5 = e4.children[1]
if (!e5 || !c5) throw new Error('Expected e5 and c5 in the Move story PGN')

const annotatedGame = parsePgn(annotatedPgn)[0]
if (!annotatedGame) throw new Error('Expected the annotated Move story PGN to parse')

const annotatedE4 = annotatedGame.moves.children[0]
if (!annotatedE4) throw new Error('Expected e4 in the annotated Move story PGN')

const commentedGame = parsePgn(commentedPgn)[0]
if (!commentedGame) throw new Error('Expected the commented Move story PGN to parse')

const commentedE4 = commentedGame.moves.children[0]
if (!commentedE4) throw new Error('Expected e4 in the commented Move story PGN')

const moveExamples = {
  e4: { node: e4, path: [0, 0], moveNumber: 1, turn: 'white' as const, showMoveNumber: true },
  e5: { node: e5, path: [0, 0, 0], moveNumber: 1, turn: 'black' as const, showMoveNumber: true },
  c5: { node: c5, path: [0, 0, 1], moveNumber: 1, turn: 'black' as const, showMoveNumber: true },
  annotated: { node: annotatedE4, path: [0, 0], moveNumber: 1, turn: 'white' as const, showMoveNumber: true },
  commented: { node: commentedE4, path: [0, 0], moveNumber: 1, turn: 'white' as const, showMoveNumber: true },
}

type MoveExample = keyof typeof moveExamples
type MoveStoryArgs = MoveProps & { example: MoveExample }

function SelectedPath() {
  const { cursor } = useChessState()

  return (
    <div aria-live="polite" style={{ padding: '0.75rem 1rem' }}>
      Selected path: {cursor.join(' → ')}
    </div>
  )
}

const meta = {
  title: 'Chess/Move',
  component: MemoMove,
  tags: ['autodocs'],
  args: { ...moveExamples.e4, example: 'e4' },
  render: ({ example }) => {
    const storyPgn = example === 'annotated'
      ? annotatedPgn
      : example === 'commented'
        ? commentedPgn
        : pgn

    return (
      <ChessContext pgn={storyPgn}>
        <div style={{ display: 'inline-block', border: '1px solid color-mix(in srgb, CanvasText 18%, transparent)', borderRadius: '0.5rem' }}>
          <div style={{ padding: '1rem' }}>
            <MemoMove {...moveExamples[example]} />
          </div>
          <SelectedPath />
        </div>
      </ChessContext>
    )
  },
  argTypes: {
    node: { control: false, description: 'The parsed PGN node rendered by this move, including any NAG annotations.' },
    path: { control: false, description: 'The ChessPath dispatched when this move is clicked.' },
    moveNumber: { control: false, description: 'The full move number displayed alongside SAN.' },
    turn: { control: false, description: 'The side that played this move.' },
    showMoveNumber: { control: false, description: 'Whether to show the move number label.' },
    example: {
      control: 'select',
      options: ['e4', 'e5', 'c5', 'annotated', 'commented'],
      description: 'Select a move from the sample PGN.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Renders one numbered SAN move as a clickable control. Move requires a ChessContext provider because clicking it dispatches the supplied path as the current selection.

Its required data is the PGN node, its ChessPath, the move number, and whose turn it is. NAG annotations in node.data.nags are rendered after the SAN as symbols such as !, ?, !!, ??, !?, and ?!; hovering a symbol shows its description.

PGN comments in node.data.comments render beside, but outside, the move button.

MoveTree supplies these values when it recursively renders a complete game; use that component for a full move list. The story wrapper supplies a context and sample move data so each case can be explored on its own.
        `,
      },
    },
  },
} satisfies Meta<MoveStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const WhiteMove: Story = {
  args: { example: 'e4' },
  parameters: {
    docs: { description: { story: 'A White move displays the move number followed by SAN.' } },
  },
}

export const BlackMove: Story = {
  args: { example: 'e5' },
  parameters: {
    docs: { description: { story: 'A Black move uses the ellipsis form of the move number.' } },
  },
}

export const VariationMove: Story = {
  args: { example: 'c5' },
  parameters: {
    docs: { description: { story: 'Clicking a variation move dispatches its distinct path.' } },
  },
  play: async ({ canvasElement }) => {
    const move = canvasElement.querySelector('.move')
    if (!move) throw new Error('Expected the move control to render')

    fireEvent.click(move)

    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 0 → 0 → 1')
  },
}

export const AnnotatedMove: Story = {
  args: { example: 'annotated' },
  parameters: {
    docs: { description: { story: 'A PGN NAG annotation is displayed after the move; hover over it for its description.' } },
  },
}

export const CommentedMove: Story = {
  args: { example: 'commented' },
  parameters: {
    docs: { description: { story: 'A PGN comment is displayed beside the move, outside the clickable button.' } },
  },
  play: async ({ canvasElement }) => {
    const move = canvasElement.querySelector('button.move')
    const comment = canvasElement.querySelector('.comment')
    if (!move || !comment) throw new Error('Expected the move button and comment to render')

    await expect(comment).toHaveTextContent("King's pawn opening")
    await expect(move.contains(comment)).toBe(false)
  },
}

export const AddComment: Story = {
  args: { example: 'e4' },
  parameters: {
    docs: { description: { story: 'Hovering the end of a move reveals a comment cursor; clicking it opens a blank comment editor.' } },
  },
  play: async ({ canvasElement }) => {
    const cursor = canvasElement.querySelector('.move-comment-cursor')
    if (!cursor) throw new Error('Expected the comment cursor control to render')

    fireEvent.click(cursor)

    const editor = canvasElement.querySelector('.comment-editor .ProseMirror')
    if (!editor) throw new Error('Expected a blank ProseMirror comment editor to open')
    await expect(editor).toHaveTextContent('')
  },
}
