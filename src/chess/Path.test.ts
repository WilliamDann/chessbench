import { getSelectedGame, getSelectedPosition } from './Path'
import { parsePgn } from 'chessops/pgn'
import { makeFen } from 'chessops/fen'
import { expect, test } from 'vitest'
import type { ChessState } from './State'

const TEST_PGN = `
[Event "First"]

1. e4 e5 (1... c5 2. Nc3) 2. Nf3 Nc6 *

[Event "Second"]

1. d4 d5 *

[Event "Custom start"]
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]

*
`

function makeTestState(cursor: number[], pgn = TEST_PGN): ChessState {
  return { pgn: parsePgn(pgn), cursor }
}

test.each([
  { description: '[0] is the first game start', cursor: [0], gameIndex: 0, san: null },
  { description: '[0, 0] is after 1. e4', cursor: [0, 0], gameIndex: 0, san: 'e4' },
  { description: '[0, 0, 0] is after 1. e4 e5', cursor: [0, 0, 0], gameIndex: 0, san: 'e5' },
  { description: '[0, 0, 1] is after 1. e4 c5', cursor: [0, 0, 1], gameIndex: 0, san: 'c5' },
  { description: '[0, 0, 1, 0] is after 1. e4 c5 2. Nc3', cursor: [0, 0, 1, 0], gameIndex: 0, san: 'Nc3' },
  { description: '[1] is the second game start', cursor: [1], gameIndex: 1, san: null },
  { description: '[1, 0] is after 1. d4', cursor: [1, 0], gameIndex: 1, san: 'd4' },
  { description: '[1, 0, 0] is after 1. d4 d5', cursor: [1, 0, 0], gameIndex: 1, san: 'd5' },
])('$description', ({ cursor, gameIndex, san }) => {
  const state = makeTestState(cursor)
  const { game, position } = getSelectedGame(state)
  const selected = getSelectedPosition(position, game.moves, state.cursor.slice(1))

  expect(game).toBe(state.pgn[gameIndex])

  if (san === null) {
    expect(selected.node).toBe(game.moves)
  } else {
    expect(selected.node).toHaveProperty('data.san', san)
  }
})

test('throws when the cursor selects a nonexistent game', () => {
  expect(() => getSelectedGame(makeTestState([3]))).toThrow()
})

test('throws when the cursor selects a nonexistent move', () => {
  const state = makeTestState([0, 99])
  const { game, position } = getSelectedGame(state)

  expect(() => getSelectedPosition(position, game.moves, state.cursor.slice(1)))
    .toThrow(/move 99 does not exist/)
})

test('throws when a selected PGN move is illegal', () => {
  const invalidPgn = '[Event "Invalid move"]\n\n1. e4 e5 2. e5 *'
  const state = makeTestState([0, 0, 0, 0], invalidPgn)
  const { game, position } = getSelectedGame(state)

  expect(() => getSelectedPosition(position, game.moves, state.cursor.slice(1)))
    .toThrow(/e5/)
})

test('uses a game FEN header as its starting position', () => {
  const { position } = getSelectedGame(makeTestState([2]))

  expect(makeFen(position.toSetup())).toBe('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')
})
