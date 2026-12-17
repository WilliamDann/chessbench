import { makeFen } from 'chessops/fen'
import { ChildNode, parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import { getSelected } from '../Path'
import trim from './trim'
import update from './update'

const TEST_PGN = `
[Event "First"]

1. e4 e5 (1... c5 2. Nc3) 2. Nf3 Nc6 *

[Event "Second"]

1. d4 d5 *
`

function makeTestState(cursor: number[], pgn = TEST_PGN): ChessState {
  return { pgn: parsePgn(pgn), cursor }
}

test('trims the selected move and moves the cursor to its parent', () => {
  const state = makeTestState([0, 0, 1])
  const next = trim(state, { action: 'trim' })

  expect(next.cursor).toEqual([0, 0])
  expect(next.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5'])
  expect(state.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5', 'c5'])
})

test('trimming at the game root is a no-op', () => {
  const state = makeTestState([0])

  expect(trim(state, { action: 'trim' })).toBe(state)
})

test('trims before the selected position and records it as the new start', () => {
  const state = makeTestState([0, 0])
  const selectedFen = makeFen(getSelected(state).position.toSetup())
  const next = trim(state, { action: 'trim', to: 'start' })
  const game = next.pgn[0]

  expect(next.cursor).toEqual([0])
  expect(game.headers.get('FEN')).toBe(selectedFen)
  expect(game.headers.get('SetUp')).toBe('1')
  expect(game.moves.children.map(child => child.data.san)).toEqual(['e5', 'c5'])
  expect(state.pgn[0].headers.has('FEN')).toBe(false)
  expect(state.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5', 'c5'])
})

test('trimming before the normal starting position removes setup headers', () => {
  const state = makeTestState([0])
  const next = trim(state, { action: 'trim', to: 'start' })

  expect(next.pgn[0].headers.has('FEN')).toBe(false)
  expect(next.pgn[0].headers.has('SetUp')).toBe(false)
  expect(next.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5', 'c5'])
})

test('trims after the selected position without changing other games or the input', () => {
  const state = makeTestState([0, 0])
  const next = trim(state, { action: 'trim', to: 'end' })

  expect(next.cursor).toEqual([0, 0])
  expect(next.pgn[0].moves.children[0].children).toEqual([])
  expect(next.pgn[1].moves.children.map(child => child.data.san)).toEqual(['d4'])
  expect(state.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5', 'c5'])
  expect(state.pgn[1].moves.children.map(child => child.data.san)).toEqual(['d4'])
})

test('trims before the selected position into a root node that accepts game comments', () => {
  const state = makeTestState([0, 0])
  const trimmed = trim(state, { action: 'trim', to: 'start' })

  expect(trimmed.pgn[0].moves).not.toBeInstanceOf(ChildNode)

  const updated = update(trimmed, {
    action: 'update',
    path: [0],
    data: { comments: ['New starting position'] },
  })
  expect(updated.pgn[0].comments).toEqual(['New starting position'])
})

test('trims only the game selected by the cursor', () => {
  const state = makeTestState([1, 0])
  const next = trim(state, { action: 'trim', to: 'end' })

  expect(next.pgn[0].moves.children[0].children.map(child => child.data.san)).toEqual(['e5', 'c5'])
  expect(next.pgn[1].moves.children[0].children).toEqual([])
  expect(state.pgn[1].moves.children[0].children.map(child => child.data.san)).toEqual(['d5'])
})
