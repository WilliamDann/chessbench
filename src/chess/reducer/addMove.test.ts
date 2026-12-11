import { parseUci } from 'chessops'
import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import addMove from './addMove'

const TEST_PGN = `
[Event "First"]

1. e4 e5 (1... c5 2. Nc3) *

[Event "Second"]

1. d4 d5 *
`

function makeTestState(cursor: number[], pgn = TEST_PGN): ChessState {
  return { pgn: parsePgn(pgn), cursor }
}

test('adds a legal move as SAN and advances the cursor', () => {
  const state = makeTestState([0], '[Event "Test"]\n\n*')
  const next = addMove(state, { action: 'addMove', move: parseUci('e2e4')! })

  expect(next.cursor).toEqual([0, 0])
  expect(next.pgn[0].moves.children.map(child => child.data.san)).toEqual(['e4'])
  expect(state.cursor).toEqual([0])
  expect(state.pgn[0].moves.children).toHaveLength(0)
})

test('adds a move under the currently selected position without mutating the input', () => {
  const state = makeTestState([0, 0], '[Event "Test"]\n\n1. e4 *')
  const next = addMove(state, { action: 'addMove', move: parseUci('e7e5')! })

  expect(next.cursor).toEqual([0, 0, 0])
  expect(next.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5'])
  expect(state.pgn[0].moves.children[0].children).toHaveLength(0)
})

test('adds a legal move from a custom FEN starting position', () => {
  const state = makeTestState([0], `
[Event "Custom start"]
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]

*
`)
  const next = addMove(state, { action: 'addMove', move: parseUci('g8f6')! })

  expect(next.cursor).toEqual([0, 0])
  expect(next.pgn[0].moves.children.map(child => child.data.san)).toEqual(['Nf6'])
  expect(state.pgn[0].moves.children).toHaveLength(0)
})

test('selects an existing variation instead of adding a duplicate', () => {
  const state = makeTestState([0, 0])
  const next = addMove(state, { action: 'addMove', move: parseUci('c7c5')! })
  const children = next.pgn[0].moves.children[0].children

  expect(next.cursor).toEqual([0, 0, 1])
  expect(children.map(child => child.data.san)).toEqual(['e5', 'c5'])
})

test('throws for an illegal move without mutating the input', () => {
  const state = makeTestState([0], '[Event "Test"]\n\n*')

  expect(() => addMove(state, { action: 'addMove', move: parseUci('e2e5')! }))
    .toThrow('illegal move')
  expect(state.cursor).toEqual([0])
  expect(state.pgn[0].moves.children).toHaveLength(0)
})

test('adds the move to the game selected by the cursor', () => {
  const state = makeTestState([1])
  const next = addMove(state, { action: 'addMove', move: parseUci('e2e4')! })

  expect(next.cursor).toEqual([1, 1])
  expect(next.pgn[0].moves.children[0].data.san).toBe('e4')
  expect(next.pgn[1].moves.children.map(child => child.data.san)).toEqual(['d4', 'e4'])
  expect(state.pgn[1].moves.children.map(child => child.data.san)).toEqual(['d4'])
})
