import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import removeGame from './removeGame'

const TEST_PGN = `
[Event "First"]

1. e4 *

[Event "Second"]

1. d4 *

[Event "Third"]

1. c4 *
`

function makeTestState(cursor: number[]): ChessState {
  return { pgn: parsePgn(TEST_PGN), cursor }
}

test('removes the requested game, resets the cursor, and does not mutate the input', () => {
  const state = makeTestState([2, 0])
  const next = removeGame(state, { action: 'removeGame', gameIndex: 0 })

  expect(next.pgn.map(game => game.headers.get('Event'))).toEqual(['Second', 'Third'])
  expect(next.cursor).toEqual([0])
  expect(state.pgn.map(game => game.headers.get('Event'))).toEqual(['First', 'Second', 'Third'])
  expect(state.cursor).toEqual([2, 0])
})

test('resets the cursor to game zero when the selected game is removed', () => {
  const state = makeTestState([1, 0])
  const next = removeGame(state, { action: 'removeGame', gameIndex: 1 })

  expect(next.pgn.map(game => game.headers.get('Event'))).toEqual(['First', 'Third'])
  expect(next.cursor).toEqual([0])
})

test('resets the cursor to game zero when removing the last game', () => {
  const state = makeTestState([2, 0])
  const next = removeGame(state, { action: 'removeGame', gameIndex: 2 })

  expect(next.pgn.map(game => game.headers.get('Event'))).toEqual(['First', 'Second'])
  expect(next.cursor).toEqual([0])
})

test('keeps one default game when removing the only game', () => {
  const state: ChessState = { pgn: parsePgn('[Event "Only"]\n\n*'), cursor: [0] }
  const next = removeGame(state, { action: 'removeGame', gameIndex: 0 })

  expect(next.pgn).toHaveLength(1)
  expect(next.cursor).toEqual([0])
  expect(next.pgn[0]?.moves.children).toEqual([])
})

test('returns the original state for an invalid game index', () => {
  const state = makeTestState([0])

  expect(removeGame(state, { action: 'removeGame', gameIndex: -1 })).toBe(state)
  expect(removeGame(state, { action: 'removeGame', gameIndex: 3 })).toBe(state)
})
