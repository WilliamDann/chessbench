import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, waitFor } from 'storybook/test'

import { ChessContext } from '../Context'
import { useChessState } from '../hooks/useChessState'
import Chessboard from './Chessboard'
import GameSelector from './GameSelector'
import MoveTree from './MoveTree'

type GameSelectorStoryArgs = { pgn?: string }

const singleGamePgn = `[Event "Oregon Open 2026: Round 1"]
[Date "2026.09.13"]
[White "William Dann"]
[Black "Victor Diego"]
[Result "1/2-1/2"]
[ECO "C54"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1/2-1/2`

const multipleGamesPgn = `[Event "Oregon Open 2026: Round 1"]
[Date "2026.09.13"]
[White "William Dann"]
[Black "Victor Diego"]
[Result "1/2-1/2"]
[ECO "C54"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1/2-1/2

[Event "Norway Chess"]
[Round "3"]
[Date "2026.06.02"]
[White "Magnus Carlsen"]
[Black "Hikaru Nakamura"]
[Result "1-0"]
[ECO "C65"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 1-0

[StudyName "Sicilian Repertoire"]
[ChapterName "Najdorf 6. Bg5"]
[ECO "B90"]
[Result "*"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 *

1. d4 d5 2. c4 e6 *`

const studyChaptersPgn = `[StudyName "Italian Game"]
[ChapterName "Giuoco Piano"]
[ECO "C50"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *

[StudyName "Italian Game"]
[ChapterName "Two Knights Defense"]
[ECO "C55"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 *

[StudyName "Italian Game"]
[ChapterName "Evans Gambit"]
[ECO "C51"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 *`

const untitledGamesPgn = `1. e4 e5 2. Nf3 Nc6 *

1. d4 d5 2. c4 c6 *

[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]

1... c5 2. Nf3 d6 *`

const boardSwitchPgn = `[Event "Starting Position Game"]
[White "Alice"]
[Black "Bob"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 *

[Event "Sicilian Position"]
[White "Carol"]
[Black "Dave"]
[SetUp "1"]
[FEN "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2"]
[Result "*"]

2. Nf3 d6 3. d4 cxd4 *`

function GameSelectorExample() {
  const { cursor } = useChessState()

  return (
    <div style={{ maxWidth: 'min(26rem, 90vw)' }}>
      <GameSelector />
      <div
        aria-live="polite"
        style={{
          borderTop: '1px solid color-mix(in srgb, CanvasText 18%, transparent)',
          padding: '0.75rem 0.6rem',
          fontSize: '0.875rem',
        }}
      >
        Selected path: {cursor.join(' → ')}
      </div>
    </div>
  )
}

const meta = {
  title: 'Chess/Game Selector',
  component: GameSelector,
  tags: ['autodocs'],
  render: ({ pgn }) => (
    <ChessContext pgn={pgn}>
      <GameSelectorExample />
    </ChessContext>
  ),
  argTypes: {
    pgn: {
      control: 'text',
      description: 'Multi-game PGN loaded into the surrounding ChessContext for this example.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Lists the games loaded in ChessContext and selects which game is active. Clicking a game dispatches a selection to the game's starting position so synchronized components like Chessboard and MoveTree switch to that game.
        `,
      },
    },
  },
} satisfies Meta<GameSelectorStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const MultipleGames: Story = {
  args: { pgn: multipleGamesPgn },
  parameters: {
    docs: {
      description: {
        story: 'Displays multiple games with player headers, study chapters, and untitled fallbacks. Click a game to make it active.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const items = Array.from(canvasElement.querySelectorAll<HTMLButtonElement>('.game-selector__item'))
    if (items.length !== 4)
      throw new Error('Expected 4 game items')

    await expect(items[0]).toHaveAttribute('aria-current', 'true')
    await expect(items[0]).toHaveTextContent('William Dann – Victor Diego')
    await expect(items[0]).toHaveTextContent('½–½')
    await expect(items[1]).toHaveTextContent('Magnus Carlsen – Hikaru Nakamura')
    await expect(items[2]).toHaveTextContent('Najdorf 6. Bg5')
    await expect(items[3]).toHaveTextContent('Game 4')
    await expect(items[3]).toHaveTextContent('1. d4 d5 2. c4 e6')

    fireEvent.click(items[1]!)
    await expect(items[1]).toHaveAttribute('aria-current', 'true')
    await expect(items[0]).not.toHaveAttribute('aria-current')
    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 1')

    fireEvent.click(items[3]!)
    await expect(items[3]).toHaveAttribute('aria-current', 'true')
    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 3')
  },
}

export const SingleGame: Story = {
  args: { pgn: singleGamePgn },
  parameters: {
    docs: {
      description: {
        story: 'A single tournament game renders its players, event metadata, and result.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('.game-selector__item')
    expect(items).toHaveLength(1)
    await expect(items[0]).toHaveAttribute('aria-current', 'true')
    await expect(items[0]).toHaveTextContent('William Dann – Victor Diego')
    await expect(items[0]).toHaveTextContent('Oregon Open 2026: Round 1 · 2026.09.13 · C54')
    await expect(items[0]).toHaveTextContent('½–½')
  },
}

export const StudyChapters: Story = {
  args: { pgn: studyChaptersPgn },
  parameters: {
    docs: {
      description: {
        story: 'When player headers are omitted, study chapters use ChapterName as the title and StudyName as metadata.',
      },
    },
  },
}

export const UntitledGames: Story = {
  args: { pgn: untitledGamesPgn },
  parameters: {
    docs: {
      description: {
        story: 'Headerless games fall back to numbered labels with a preview of the opening moves.',
      },
    },
  },
}

export const EmptyDefaultGame: Story = {
  args: { pgn: undefined },
  parameters: {
    docs: {
      description: {
        story: 'An empty ChessContext displays its default single game.',
      },
    },
  },
}

export const WithBoardAndMoveTree: Story = {
  args: { pgn: boardSwitchPgn },
  render: ({ pgn }) => (
    <ChessContext pgn={pgn}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(14rem, 18rem) minmax(16rem, 22rem) minmax(14rem, 1fr)',
          gap: '1rem',
          alignItems: 'start',
        }}
      >
        <GameSelector />
        <div style={{ width: '100%', aspectRatio: '1' }}>
          <Chessboard />
        </div>
        <MoveTree />
      </div>
    </ChessContext>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Selecting a game updates Chessboard and MoveTree in the same ChessContext. Clicking the already-active game preserves the selected move.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const items = Array.from(canvasElement.querySelectorAll<HTMLButtonElement>('.game-selector__item'))
    if (items.length !== 2) throw new Error('Expected 2 games')

    const findMove = (san: string) =>
      Array.from(canvasElement.querySelectorAll('.move')).find(move =>
        move.textContent?.includes(san),
      )

    const pieceAt = (square: string) =>
      Array.from(canvasElement.querySelectorAll('cg-board piece')).find(
        piece => (piece as HTMLElement & { cgKey?: string }).cgKey === square,
      )

    // Select a move in game 1 and verify clicking active game preserves it
    const e4 = findMove('e4')
    if (!e4) throw new Error('Expected 1. e4 in first game')
    fireEvent.click(e4)
    await waitFor(() => expect(pieceAt('e4')).toHaveClass('white pawn'))

    fireEvent.click(items[0]!)
    await waitFor(() => expect(pieceAt('e4')).toHaveClass('white pawn'))

    // Switch to game 2 (Sicilian FEN starting position)
    fireEvent.click(items[1]!)
    await expect(items[1]).toHaveAttribute('aria-current', 'true')
    await waitFor(() => expect(pieceAt('c5')).toHaveClass('black pawn'))
    await expect(findMove('cxd4')).toBeDefined()
    expect(findMove('e5')).toBeUndefined()
  },
}
