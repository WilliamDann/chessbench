import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import reorder from './reorder'

const TEST_PGN = `
[Event "Test"]

1. e4 e5 (1... c5 2. Nc3) (1... d5) 2. Nf3 Nc6 *
`

function makeTestState(cursor: number[]): ChessState {
  return { pgn: parsePgn(TEST_PGN), cursor }
}

test('promotes a selected subvariation to the mainline', () => {
  const state = makeTestState([0, 0, 1])
  const next = reorder(state, { action: 'reorder', toIndex: 0 })
  const children = next.pgn[0].moves.children[0].children

  expect(children.map(child => child.data.san)).toEqual(['c5', 'e5', 'd5'])
  expect(children[0].children.map(child => child.data.san)).toEqual(['Nc3'])
  expect(next.cursor).toEqual([0, 0, 0])
  expect(state.pgn[0].moves.children[0].children.map(child => child.data.san))
    .toEqual(['e5', 'c5', 'd5'])
})

test('moves a subvariation to another variation index', () => {
  const state = makeTestState([0, 0, 2])
  const next = reorder(state, { action: 'reorder', toIndex: 1 })
  const children = next.pgn[0].moves.children[0].children

  expect(children.map(child => child.data.san)).toEqual(['e5', 'd5', 'c5'])
  expect(next.cursor).toEqual([0, 0, 1])
  expect(state.pgn[0].moves.children[0].children.map(child => child.data.san))
    .toEqual(['e5', 'c5', 'd5'])
})

test('returns the original state when reordering the mainline', () => {
  const state = makeTestState([0, 0, 0])

  expect(reorder(state, { action: 'reorder', toIndex: 1 })).toBe(state)
})
